import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getRegions, getRegion, getCercles, getCercle, getRegionOfCercle,
  isRegionCode, isCercleCode, search, normalize, slugify,
  regionOptions, cercleOptions, DATA_VERSION,
  getCommunes, getCommune, isCommuneCode, communeOptions,
} from "../dist/index.js";

test("official totals: 19 regions + Bamako, 159 cercles", () => {
  assert.equal(getRegions().length, 20);
  assert.equal(getRegions({ includeBamako: false }).length, 19);
  assert.equal(getCercles().length, 159);
  assert.equal(DATA_VERSION, "2023-006");
});

test("codes are unique and consistent", () => {
  const regionCodes = getRegions().map((r) => r.code);
  assert.equal(new Set(regionCodes).size, regionCodes.length);
  const cercleCodes = getCercles().map((c) => c.code);
  assert.equal(new Set(cercleCodes).size, cercleCodes.length);
  for (const c of getCercles()) {
    assert.match(c.code, /^\d{4}$/);
    assert.equal(c.code.slice(0, 2), c.regionCode);
    assert.ok(isRegionCode(c.regionCode));
  }
});

test("cercle counts per region", () => {
  const expected = {
    "01": 10, "02": 8, "03": 8, "04": 11, "05": 8, "06": 13, "07": 16, "08": 9, "09": 6, "10": 6,
    "11": 6, "12": 6, "13": 6, "14": 6, "15": 10, "16": 8, "17": 7, "18": 6, "19": 9, "00": 0,
  };
  for (const [code, n] of Object.entries(expected)) assert.equal(getCercles(code).length, n, code);
});

test("getRegion by code, name, accents and alias", () => {
  assert.equal(getRegion("04")?.name, "Ségou");
  assert.equal(getRegion("segou")?.code, "04");
  assert.equal(getRegion("SÉGOU")?.code, "04");
  assert.equal(getRegion("Timbuktu")?.code, "06");
  assert.equal(getRegion("Taoudenni")?.code, "09");
  assert.equal(getRegion("dioila")?.code, "13");
  assert.equal(getRegion("nowhere"), undefined);
});

test("getCercle and getRegionOfCercle", () => {
  assert.equal(getCercle("0402")?.name, "Bla");
  assert.equal(getCercle("ntillit")?.code, "0711");
  assert.equal(getCercle("Fanfi")?.code, "1006");
  assert.equal(getCercle("Ségou", "Ségou")?.code, "0401");
  assert.equal(getRegionOfCercle("Yanfolila")?.name, "Bougouni");
  assert.equal(getRegionOfCercle("1902")?.name, "Bandiagara");
});

test("validation helpers", () => {
  assert.ok(isCercleCode("1909"));
  assert.ok(!isCercleCode("1910"));
  assert.ok(!isRegionCode("20"));
});

test("search is accent-insensitive and ranks exact matches first", () => {
  const r = search("kati");
  assert.equal(r[0].code, "0204");
  assert.equal(r[0].regionName, "Koulikoro");
  assert.equal(search("SEGOU")[0].kind, "region");
  assert.ok(search("bou").length > 1);
  assert.deepEqual(search("   "), []);
  assert.equal(search("a", { limit: 3 }).length, 3);
});

test("normalize and slugify", () => {
  assert.equal(normalize("Toguéré-Coumbé"), "toguere coumbe");
  assert.equal(slugify("Gourma-Rharous"), "gourma-rharous");
  assert.equal(slugify("M'Péssoba"), "mpessoba");
});

test("select options for cascading dropdowns", () => {
  const regions = regionOptions();
  assert.equal(regions.length, 20);
  assert.ok(regions.some((o) => o.label === "District de Bamako"));
  const cercles = cercleOptions("Kayes");
  assert.equal(cercles.length, 10);
  assert.equal(cercles[0].label, "Ambidédi");
});

test("data is immutable", () => {
  const r = getRegion("01");
  assert.throws(() => { r.name = "X"; });
});

test("communes of the District of Bamako", () => {
  const bamako = getCommunes("Bamako");
  assert.equal(bamako.length, 6);
  assert.deepEqual(bamako.map((c) => c.name), ["Commune I", "Commune II", "Commune III", "Commune IV", "Commune V", "Commune VI"]);
  for (const c of bamako) {
    assert.equal(c.regionCode, "00");
    assert.equal(c.cercleCode, null);
    assert.equal(c.type, "urbaine");
  }
  assert.equal(getCommunes("00").length, 6);
  assert.equal(getCommunes("District de Bamako").length, 6);
});

test("getCommune by code, name and alias", () => {
  assert.equal(getCommune("000003")?.name, "Commune III");
  assert.equal(getCommune("commune iv")?.code, "000004");
  assert.equal(getCommune("Commune 6")?.code, "000006");
  assert.equal(getCommune("Commune V", "Bamako")?.code, "000005");
  assert.equal(getCommune("Commune VII"), undefined);
  assert.ok(isCommuneCode("000001"));
  assert.ok(!isCommuneCode("000007"));
});

test("commune codes are unique and consistent", () => {
  const codes = getCommunes().map((c) => c.code);
  assert.equal(new Set(codes).size, codes.length);
  for (const c of getCommunes()) {
    assert.match(c.code, /^\d{6}$/);
    assert.equal(c.code.slice(0, 2), c.regionCode);
    assert.equal(c.code.slice(2, 4), c.cercleCode ? c.cercleCode.slice(2) : "00");
    if (c.cercleCode) assert.ok(isCercleCode(c.cercleCode));
  }
});

test("search and select options include communes", () => {
  const r = search("commune ii");
  assert.equal(r[0].kind, "commune");
  assert.equal(r[0].code, "000002");
  assert.equal(r[0].regionName, "Bamako");
  assert.equal(search("bamako")[0].kind, "region");
  const opts = communeOptions("Bamako");
  assert.equal(opts.length, 6);
  assert.deepEqual(opts[0], { value: "000001", label: "Commune I" });
  assert.equal(opts[5].label, "Commune VI");
  assert.deepEqual(communeOptions("Kayes"), []);
});

test("spellings from law No. 2023-006 (art. 3) are found as aliases", () => {
  const law = {
    "0303": "Dandérésso", "0608": "Bambara-Maoudé", "0712": "Haoussa-Foulane Gabéro",
    "0904": "Boû-Djebeha", "1101": "Nioro", "1103": "Diangounté Camara",
    "1506": "Kangaré-Sélingué", "1507": "Ouélessébougou", "1906": "Diallassagou",
  };
  for (const [code, name] of Object.entries(law)) {
    assert.equal(getCercle(name, code.slice(0, 2))?.code, code, name);
  }
});

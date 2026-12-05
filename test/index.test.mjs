import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getRegions, getRegion, getCercles, getCercle, getRegionOfCercle,
  isRegionCode, isCercleCode, search, normalize, slugify,
  regionOptions, cercleOptions, DATA_VERSION,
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

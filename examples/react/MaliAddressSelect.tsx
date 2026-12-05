// Menus déroulants en cascade région → cercle → commune avec mali-geo.
// Cascading region → cercle → commune dropdowns with mali-geo.
//
// Installation : npm install github:MomoOuologuem/mali-geo
import { useState } from "react";
import { regionOptions, cercleOptions, communeOptions } from "mali-geo";

export interface MaliAddress {
  regionCode: string;
  cercleCode: string;
  communeCode: string;
}

export function MaliAddressSelect({ onChange }: { onChange?: (address: MaliAddress) => void }) {
  const [regionCode, setRegionCode] = useState("");
  const [cercleCode, setCercleCode] = useState("");
  const [communeCode, setCommuneCode] = useState("");

  const regions = regionOptions();
  const cercles = regionCode ? cercleOptions(regionCode) : [];
  // Bamako n'a pas de cercle : ses communes dépendent directement du District.
  // Bamako has no cercles: its communes belong directly to the District.
  const communeScope = cercleCode || (regionCode && cercles.length === 0 ? regionCode : "");
  const communes = communeScope ? communeOptions(communeScope) : [];

  const update = (next: MaliAddress) => {
    setRegionCode(next.regionCode);
    setCercleCode(next.cercleCode);
    setCommuneCode(next.communeCode);
    onChange?.(next);
  };

  return (
    <fieldset>
      <legend>Adresse</legend>

      <label>
        Région
        <select
          value={regionCode}
          onChange={(e) => update({ regionCode: e.target.value, cercleCode: "", communeCode: "" })}
        >
          <option value="">Choisir une région</option>
          {regions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </label>

      {cercles.length > 0 && (
        <label>
          Cercle
          <select
            value={cercleCode}
            onChange={(e) => update({ regionCode, cercleCode: e.target.value, communeCode: "" })}
          >
            <option value="">Choisir un cercle</option>
            {cercles.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      )}

      {/* Les communes ne sont pas encore disponibles partout : le champ n'apparaît que s'il y en a. */}
      {/* Communes are not available everywhere yet: the field only shows when there are some. */}
      {communes.length > 0 && (
        <label>
          Commune
          <select
            value={communeCode}
            onChange={(e) => update({ regionCode, cercleCode, communeCode: e.target.value })}
          >
            <option value="">Choisir une commune</option>
            {communes.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      )}
    </fieldset>
  );
}

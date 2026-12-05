# mali-geo 🇲🇱

**Découpage administratif du Mali, à jour de la réforme de 2023, en données ouvertes et en TypeScript.**
*Mali's administrative divisions, up to date with the 2023 reform — open data + a tiny TypeScript library.* ([English below](#english))

- ✅ **19 régions + le District de Bamako**, **159 cercles**, avec leurs **codes officiels**
- ✅ Conforme à la **loi n°2023-006 du 13 mars 2023**
- ✅ Recherche **insensible aux accents** (`segou` → Ségou, `ntillit` → N'Tillit)
- ✅ Prêt pour les **menus déroulants en cascade** (région → cercle)
- ✅ **Zéro dépendance**, données JSON utilisables dans n'importe quel langage

> Pourquoi ? Beaucoup d'applications maliennes utilisent encore l'ancien découpage (8 ou 10 régions, 49 cercles). Ce projet offre une source unique, vérifiée et testée, que tout le monde peut réutiliser et corriger.

## Installation

```bash
npm install github:MomoOuologuem/mali-geo
```

## Utilisation

```ts
import { getRegions, getCercles, getRegion, getRegionOfCercle, search } from "mali-geo";

getRegions().length;              // 20 (19 régions + District de Bamako)
getRegion("segou");               // { code: "04", name: "Ségou", slug: "segou", ... }
getCercles("Bougouni").map(c => c.name);
// ["Bougouni", "Yanfolila", "Kolondiéba", "Garalo", ...]
getRegionOfCercle("Yanfolila")?.name; // "Bougouni"
search("kati");                   // [{ kind: "cercle", code: "0204", name: "Kati", regionName: "Koulikoro" }]
```

### Menus déroulants en cascade

```ts
import { regionOptions, cercleOptions } from "mali-geo";

const regions = regionOptions();       // [{ value: "19", label: "Bandiagara" }, { value: "15", label: "Bougouni" }, ...] triés en français
const cercles = cercleOptions("07");   // cercles de Gao, prêts pour un <select>
```

### Utiliser seulement les données

Le fichier [`data/mali-admin.json`](data/mali-admin.json) est la source unique. Vous pouvez l'utiliser en Python, PHP, Dart, etc.

```ts
import data from "mali-geo/data/mali-admin.json" with { type: "json" };
```

## API

| Fonction | Description |
|---|---|
| `getRegions({ includeBamako? })` | Les 19 régions (+ Bamako par défaut), dans l'ordre des codes |
| `getRegion(codeOuNom)` | Une région par code (`"04"`), nom (`"Ségou"`, `"segou"`) ou alias (`"Timbuktu"`) |
| `getCercles(region?)` | Tous les cercles, ou ceux d'une région |
| `getCercle(codeOuNom, region?)` | Un cercle par code (`"0402"`) ou par nom |
| `getRegionOfCercle(cercle)` | La région d'un cercle |
| `search(texte, { limit? })` | Recherche dans les régions et les cercles |
| `isRegionCode(code)`, `isCercleCode(code)` | Validation des codes |
| `regionOptions()`, `cercleOptions(region)` | Options prêtes pour des `<select>` |
| `normalize(texte)`, `slugify(texte)` | Utilitaires de texte sans accents |

**Codes :** une région a un code à 2 chiffres (`"00"` = Bamako, `"01"` = Kayes … `"19"` = Bandiagara). Un cercle a un code à 4 chiffres dont les 2 premiers sont ceux de sa région (`"0402"` = Bla, région de Ségou).

## Sources et fiabilité

- Loi n°2023-006 du 13 mars 2023 portant création des circonscriptions administratives en République du Mali.
- Totaux officiels confirmés par la Direction nationale de l'aménagement du territoire (DNAT) : 19 régions, 1 district, 159 cercles.
- Liste détaillée des cercles et codes recoupée avec Wikipédia (articles « Cercles du Mali » et pages de chaque région).

Les orthographes peuvent varier selon les documents (ex. *Taoudénit / Taoudenni*). Les variantes connues sont dans `aliases`. **Vous voyez une erreur ? Ouvrez une issue avec votre source, c'est la contribution la plus utile.**

## Feuille de route

- [ ] Arrondissements (474) et communes (815)
- [ ] Arrondissements du District de Bamako
- [ ] Noms en bambara et dans d'autres langues nationales
- [ ] Coordonnées des chefs-lieux
- [ ] Autres pays de l'UEMOA

## Contribuer

Les contributions sont les bienvenues, surtout pour les données. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

---

## English

`mali-geo` provides Mali's current administrative divisions — **19 regions, the District of Bamako and 159 cercles** with official codes, following **Law No. 2023-006 of 13 March 2023** — as an open JSON dataset and a zero-dependency TypeScript library with accent-insensitive search and helpers for cascading region → cercle dropdowns.

```bash
npm install github:MomoOuologuem/mali-geo
```

```ts
import { getRegion, getCercles, search } from "mali-geo";
getRegion("Timbuktu")?.code;       // "06"
getCercles("06").length;           // 13
search("bandia")[0].name;          // "Bandiagara"
```

Contributions (especially data corrections with sources, communes, and local-language names) are very welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT © Hamed Domo Ouologuem

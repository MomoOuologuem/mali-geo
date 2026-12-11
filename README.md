# mali-geo 🇲🇱

[![npm](https://img.shields.io/npm/v/mali-geo)](https://www.npmjs.com/package/mali-geo) [![CI](https://github.com/MomoOuologuem/mali-geo/actions/workflows/ci.yml/badge.svg)](https://github.com/MomoOuologuem/mali-geo/actions/workflows/ci.yml) [![Licence MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

**Découpage administratif du Mali, à jour de la réforme de 2023, en données ouvertes et en TypeScript.**
*Mali's administrative divisions, up to date with the 2023 reform — open data + a tiny TypeScript library.* ([English below](#english))

- ✅ **19 régions + le District de Bamako**, **159 cercles**, avec des **codes stables**
- ✅ Conforme à la **loi n°2023-006 du 13 mars 2023**
- 🆕 **Communes** : les 6 communes du District de Bamako (les autres régions suivent, voir la feuille de route)
- ✅ Recherche **insensible aux accents** (`segou` → Ségou, `ntillit` → N'Tillit)
- ✅ Prêt pour les **menus déroulants en cascade** (région → cercle → commune)
- ✅ **Zéro dépendance**, données JSON utilisables dans n'importe quel langage

> Pourquoi ? Beaucoup d'applications maliennes utilisent encore l'ancien découpage (8 ou 10 régions, 49 cercles). Ce projet offre une source unique, vérifiée et testée, que tout le monde peut réutiliser et corriger.

## Installation

```bash
npm install mali-geo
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
| `getCommunes(regionOuCercle?)` | Toutes les communes disponibles, ou celles d'une région ou d'un cercle |
| `getCommune(codeOuNom, regionOuCercle?)` | Une commune par code (`"000003"`) ou par nom (`"Commune III"`, `"commune 3"`) |
| `search(texte, { limit? })` | Recherche dans les régions, les cercles et les communes |
| `isRegionCode(code)`, `isCercleCode(code)`, `isCommuneCode(code)` | Validation des codes |
| `regionOptions()`, `cercleOptions(region)`, `communeOptions(regionOuCercle)` | Options prêtes pour des `<select>` |
| `normalize(texte)`, `slugify(texte)` | Utilitaires de texte sans accents |

**Codes :** une région a un code à 2 chiffres (`"00"` = Bamako, `"01"` = Kayes … `"19"` = Bandiagara). Un cercle a un code à 4 chiffres dont les 2 premiers sont ceux de sa région (`"0402"` = Bla, région de Ségou). Ces codes sont **officiels** : ils sont fixés par la loi n°2023-006 du 13 mars 2023, article 1 pour les régions et le District (« La codification a pour objet de faciliter l'identification des différentes Circonscriptions administratives ») et article 3 pour les cercles.

**Communes :** chaque commune a un code à 6 chiffres = code du cercle + 2 chiffres. Les communes du District de Bamako, qui n'a pas de cercle, utilisent `"00"` à la place du cercle (`"000003"` = Commune III). ⚠️ **Ces codes de communes sont propres à mali-geo** : ce ne sont pas des codes officiels. Si vous connaissez une nomenclature officielle (INSTAT, DNAT), ouvrez une issue.

```ts
import { getCommunes, getCommune, communeOptions } from "mali-geo";

getCommunes("Bamako").map(c => c.name); // ["Commune I", …, "Commune VI"]
getCommune("commune 4")?.code;          // "000004"
communeOptions("00");                   // [{ value: "000001", label: "Commune I" }, …]
```

## Exemples

Des exemples prêts à copier pour **React**, **HTML/JavaScript** et **Python** sont dans le dossier [`examples/`](examples/).

## Sources et fiabilité

- Loi n°2023-006 du 13 mars 2023 portant création des circonscriptions administratives en République du Mali.
- Totaux officiels confirmés par la Direction nationale de l'aménagement du territoire (DNAT) : 19 régions, 1 district, 159 cercles.
- Codes des régions et des cercles vérifiés un par un avec le texte de la loi n°2023-006 (articles 1 et 3). Quand la loi écrit un nom autrement, cette orthographe est dans `aliases` (ex. *Kangaré-Sélingué*, *Haoussa-Foulane Gabéro*).
- Liste détaillée des cercles et codes recoupée avec Wikipédia (articles « Cercles du Mali » et pages de chaque région).
- Communes du District de Bamako : six communes urbaines (I à VI), créées par l'ordonnance n°78-34/CNLM du 18 août 1978 et toujours en vigueur ; le District et ses communes sont régis par la loi n°2023-005 du 13 mars 2023 portant statut particulier du District de Bamako.

Les orthographes peuvent varier selon les documents (ex. *Taoudénit / Taoudenni*). Les variantes connues sont dans `aliases`. **Vous voyez une erreur ? Ouvrez une issue avec votre source, c'est la contribution la plus utile.**

> **Projet indépendant et non officiel.** mali-geo n'est ni publié ni validé par l'État malien ou l'une de ses administrations. Les données sont fournies sans garantie ; en cas de doute ou pour tout usage officiel, les textes publiés au Journal officiel font foi.

## Feuille de route

- [x] Communes du District de Bamako (6)
- [ ] Communes des 19 régions
- [ ] Arrondissements (474)
- [ ] Arrondissements du District de Bamako
- [ ] Noms en bambara et dans d'autres langues nationales
- [ ] Coordonnées des chefs-lieux
- [ ] Autres pays de l'UEMOA

## Contribuer

Les contributions sont les bienvenues, surtout pour les données. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

---

## English

`mali-geo` provides Mali's current administrative divisions — **19 regions, the District of Bamako and 159 cercles** with their official codes (set by articles 1 and 3 of the law), plus communes (starting with the 6 communes of Bamako), following **Law No. 2023-006 of 13 March 2023** — as an open JSON dataset and a zero-dependency TypeScript library with accent-insensitive search and helpers for cascading region → cercle dropdowns.

```bash
npm install mali-geo
```

```ts
import { getRegion, getCercles, search } from "mali-geo";
getRegion("Timbuktu")?.code;       // "06"
getCercles("06").length;           // 13
search("bandia")[0].name;          // "Bandiagara"
getCommunes("Bamako").length;      // 6
```

Ready-to-use examples for React, plain HTML/JavaScript and Python are in [`examples/`](examples/).

> **Independent, unofficial project.** mali-geo is not published or endorsed by the Malian State or any of its agencies. Data is provided without warranty; for any official use, the texts published in the Official Journal prevail.

Contributions (especially data corrections with sources, communes, and local-language names) are very welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT © Hamed Domo Ouologuem

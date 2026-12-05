# Exemples d'intégration / Integration examples

| Dossier | Technologie | Ce que fait l'exemple |
|---|---|---|
| [`react/`](react/MaliAddressSelect.tsx) | React + TypeScript | Composant `<MaliAddressSelect>` : menus en cascade région → cercle → commune |
| [`html/`](html/index.html) | HTML + JavaScript, sans framework | La même chose dans une page web simple, en lisant directement le fichier JSON |
| [`python/`](python/mali_geo.py) | Python 3.10+, sans dépendance | Charger les données, chercher une région, lister les cercles et les communes |

**Bamako :** le District n'a pas de cercle. Ses communes sont rattachées directement à la région (`"00"`), et les exemples sautent donc le menu « Cercle ».

**Communes :** elles ne sont pas encore disponibles pour toutes les régions (voir la feuille de route du README). Les exemples n'affichent le menu « Commune » que lorsqu'il y a des communes.

*Bamako has no cercles, so its communes hang directly off the District and the examples skip the cercle step. Communes are not available for every region yet; the examples only show the commune field when there are some.*

## Lancer les exemples

```bash
# Python
python examples/python/mali_geo.py

# HTML : ouvrez examples/html/index.html dans un navigateur
# (les données sont chargées depuis GitHub via jsDelivr)
```

Pour React, copiez `MaliAddressSelect.tsx` dans votre projet après `npm install github:MomoOuologuem/mali-geo`.

# Contribuer à mali-geo

Merci de votre aide ! / *Thanks for helping!* (English welcome too.)

## Corriger ou ajouter des données

1. Toutes les données sont dans **`data/mali-admin.json`**. Ne modifiez pas `src/data.generated.ts` à la main.
2. Indiquez toujours **votre source** dans la pull request ou l'issue : texte de loi, Journal officiel, site d'un ministère, de la DNAT ou de l'INSTAT.
3. Pour une orthographe différente du même lieu, ajoutez-la dans `aliases` plutôt que de remplacer le nom.

## Développer

```bash
npm install
npm test     # génère les données, compile et lance les tests
```

Les tests vérifient les totaux officiels (19 régions, 159 cercles) et la cohérence des codes. Si vous ajoutez des données, ajoutez ou adaptez les tests.

## Idées de contributions

- Communes et arrondissements d'une région que vous connaissez bien
- Noms en bambara, peul, songhaï, tamasheq…
- Coordonnées GPS des chefs-lieux
- Exemples d'intégration (React, Vue, Flutter, Python…)

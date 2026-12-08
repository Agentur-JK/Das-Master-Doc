# Das Master-Doc

Interaktive Selbstlerneinheit mit React, TypeScript und Vite.

## Lokal starten

Im Repository mit Node.js 22 ausführen:

```sh
npm ci
npm run dev
```

`npm run build` erstellt die Website in `dist/`. Mit `npm run preview` lässt sich dieser Build lokal ansehen.

## Inhalte bearbeiten

`src/content/unit.json` enthält die Module und Bedientexte. Die Module verweisen über Zeilennummern auf die Originaltexte in `src/content/source.json`. Beim Einfügen oder Verschieben von Zeilen müssen die Verweise angepasst werden.

## GitHub Pages

Im Repository unter **Settings → Pages → Build and deployment → Source** einmal **GitHub Actions** auswählen. Bei einem Push auf `main` baut der Workflow die Website und veröffentlicht `dist/`. Er lässt sich im Tab **Actions** auch manuell starten.

Die Seite enthält `noindex`, damit Suchmaschinen sie aus ihren Ergebnissen ausschließen.

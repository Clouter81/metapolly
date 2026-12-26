# metapolly — v1

Mobiele webapp die het nieuws *meta* bekijkt: je vult kort je profiel in (leeftijd, geslacht, locatie, optioneel politieke voorkeur), krijgt een krantenkop, geeft je reactie via een poll met emoticons en ziet daarna de resultaten, de verslaggeving van andere kranten en de buurlanden, en de thema's.

## Functies in v1

- **Stap 1 — profiel zonder login:** leeftijd, geslacht, locatie (België of Nederland, met alle provincies) en optioneel politieke voorkeur.
- **Bovenbalk:** `metapolly 1/3` en **Volgende →** (op de laatste kop **Afronden →**). Na je stem: je gekozen reactie + **Wijzig**.
- **Voor je stemt:** compacte overzichtsbalk `X reacties · Y bronnen · Rubriek`.
- **Na je stem:** drie tabs `Reactie · Koppen · Thema's`.
  - **Reactie:** 8 reacties op maat van de kop, daarna grafieken (Totaal, Leeftijd, Geslacht, Locatie, Politiek).
  - **Koppen:** België, Buurlanden (met vlaggen) en Betrokkenen (posts op X).
  - **Thema's:** 8 rubrieken met iconen.
- **Eindscherm** met een overzicht van je stemmen, **Opnieuw stemmen** en **Resultaten opnieuw bekijken**.
- Veeg naar links om naar de volgende kop te gaan.
- Licht en donker thema (volgt je toestel).

> De stemmen zijn voorbeelddata.

## Lokaal draaien

```bash
npm install
npm run dev
```

## Bouwen

```bash
npm run build
```

De gebouwde site staat in `dist/`. Door `base: "./"` in `vite.config.ts` werkt die op elke statische host: Vercel, Netlify, Cloudflare Pages of GitHub Pages (ook onder `/metapolly/`).

## Techniek

Vite + React + TypeScript. De krantenlogo's staan in `public/logos/`.

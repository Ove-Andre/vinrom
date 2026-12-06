# Vinrom 2.3 – Godkjent design og navigasjon

## Nytt
- **Fotografer etikett** åpner kamera eller bildefil på iPhone. Tesseract.js leser etikettens tekst lokalt i nettleseren og foreslår en søketekst. Trykk **Søk** og velg riktig treff hos Vinmonopolet. Dette er OCR + navnesøk, ikke garantert automatisk identifisering.
- **Flaskebilde**: Nytt `imageUrl`-felt. Appen kan søke etter et offentlig tilgjengelig frontbilde hos Open Food Facts ved nøyaktig strekkode. Treffer den ikke, kan du lime inn en tillatt HTTPS-bildeadresse manuelt. Kortene viser bildet når det finnes. Ingen bilder er funnet opp eller automatisk hentet fra Vinmonopolets nettsted.
- Godkjent mørk/champagnegull-design, Vinmonopolet-produktsøk og ZXing-skanning videreført.

## Oppdatering
1. Ta sikkerhetskopi av Google-regnearket.
2. GitHub `vinrom`: erstatt `index.html`, `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `cellar-hero.png` direkte i repository-roten.
3. Google Apps Script: erstatt `Kode.gs` med `google-apps-script/Code.gs`, lagre, og velg **Implementer → Administrer implementeringer → Rediger → Ny versjon → Implementer**. Behold samme `/exec`-URL.
4. Backend legger til en tolvte kolonne `imageUrl` i `Wines`. **Før første kjøring:** Legg til `imageUrl` som kolonne L i regnearkets første rad (ikke flytt eksisterende kolonner). Eksisterende data bevares.
5. Åpne Vinrom på iPhone i Vivaldi, oppdater siden og test med én flaske.

## Begrensninger
- OCR krever nett ved første oppstart av Tesseract.js og kan feiltolke etiketter. Du må alltid bekrefte vin og årgang. Foto sendes ikke til Vinmonopolet.
- Open Food Facts er en brukerbidratt database, med ufullstendig vindekning. Kontroller at bildet samsvarer med vinen; bilder kan ha egen lisens/attribusjonskrav. Bilder hentes ved visning fra ekstern tjeneste.
- Vinmonopolets dokumenterte API gir produktnavn og nummer, ikke flaskebilder eller EAN.
- Offentlig Apps Script-webapp (`Alle`, `Kjør som meg`) er ikke privat eller sikker. Bruk bare ikke-sensitive data inntil autentisering er på plass.
- Tredjeparts CDN-er og nettverk må fungere. Google Apps Script kan ha CORS-begrensninger.

## Test
1. Skann eksisterende kode og kontroller at den gjenkjennes.
2. Ta etikettfoto og kontroller foreslått søketekst.
3. Søk hos Vinmonopolet, velg produkt og lagre.
4. Søk etter flaskebilde med strekkode; kontroller korrekt bilde eller forståelig «ingen treff».
5. Kontroller at bilde-URL lagres i kolonne L og vises etter ny innlasting.

Visual in this file was generated with Microsoft Copilot.

## Versjon 2.3: faner nederst
Fast navigasjonslinje med **Hjem, Samling, Skann, Anbefal, Innstillinger**, inspirert av referansebildet. Hjem viser velkomstbildet og hurtigvalg; Samling viser søk, filter og vinlisten. Skann og Anbefal åpner eksisterende funksjoner, Innstillinger åpner Google-oppsettet. Last opp alle webappfilene til GitHub-roten og vent på GitHub Pages. Google Apps Script trenger ikke endres for denne layoutoppdateringen.

## Endring: logo i toppfeltet
- Øvre høyre «Innstillinger» er erstattet av vedlagte `Strand-Larsen_APPS.png`.
- Innstillinger åpnes fortsatt fra fanen nederst til høyre.
- Last opp `Strand-Larsen_APPS.png` sammen med de sju webfilene til GitHub-roten.
- Ingen endring i Google Apps Script er nødvendig for denne visuelle oppdateringen.

Logo i toppfeltet er nå erstattet med brukerens transparente Strand-Larsen APPS-logo. Andre funksjoner er uendret.

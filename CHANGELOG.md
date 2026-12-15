# Changelog

## Runde 6 (Inhaber-Feedback, 15.12.2026)
- Alle Texte in der Du-Form und in der Ich-Form (Martin arbeitet allein): Seiten, Meta-Beschreibungen, Alt-Texte, JSON-LD, README, Rechtstexte; „Über uns“ wird „Über mich“ (#ueber-mich).
- Anfrage: Mehrfachauswahl der Produkte (Relief-Bild, Magneten, Jesuskreuz, Engel, Trophäe/Pokal, Sonderanfertigung); je Produkt ein eigener Abschnitt in Auswahlreihenfolge mit Vorschaubild, Holzart (Fichte Standard / Lärche +20 €), Oberfläche mit Farbfeldern und „Farbbeispiel“, Menge, Anmerkung; ohne JavaScript sind alle Abschnitte sichtbar.
- Bild-Upload: bis zu 10 Bilder (JPG/PNG/HEIC, je höchstens 10 MB) mit Liste und Entfernen-Knöpfen.
- Trophäe/Pokal anfragbar (Karte und Produktseite verlinken auf anfrage.html?produkt=trophaee).
- Hero nach Design-Vorgabe v2.1: kein Vollflächen-Overlay, Text ab 900 px auf Tafel unten links, mobil Bild oben mit eigenem Ausschnitt (Schild sichtbar), Text darunter; H1 in Lora 600 (selbst gehostet, OFL).

## Runde 5 (Inhaber-Feedback, 15.12.2026)
- E-Mail überall artelier@almwirt.at (Footer mit Telefon).
- Produkte laut Inhaber: Magneten, Relief-Bild, Jesuskreuz, Engel; Trophäen & Pokale „Kommt bald“; Bilderrahmen entfernt. Neue Seite produkte.html mit Angaben aus Instagram und Tally-Formular.
- Echte Fotos (Design-Bot) mit srcset: Hero Marktstand, Werkstatt, Produktkarten.
- Anfrageformular neu: nur Stern * für Pflichtfelder, produktabhängige Felder (Größe/Holz/Oberfläche), Holz Fichte/Lärche, Oberflächen wie im Tally-Formular, Motivliste Magneten, Bild-Upload, Senden per POST an konfigurierbaren Endpunkt (noch leer → Hinweis mit E-Mail/Telefon), kein Mailprogramm mehr.
- „Weitere Hinweise“ (Antwort, Zahlung, Versand, Rücktritt) auf anfrage.html#hinweise, im Footer verlinkt.
- LOGO-SLOT im Header vorbereitet.

## Runde 4 (Design-Review, Dezember 2026)
- Vertrauensleiste: „Versand immer inklusive“ nur noch als HTML-Kommentar (OFFEN), Leiste einzeilig pro Punkt.
- JSON-LD ohne Platzhalter-E-Mail/-Straße (Ergänzung vor Livegang vermerkt).
- Produktkarten ab 1200 px mit gleicher Titelhöhe; Andenken-Platzhalter-SVG beige; Hero-Eyebrow mobil kurz.

## Runde 3 (Dezember 2026)
- Quality-Fixliste umgesetzt (Impressum §5 ECG/§63 GewO/§25 MedienG und Grundlegende Richtung, Anfrage-Label und 14-Tage-Satz, Datenschutz „Stand: Dezember 2026 (Entwurf)“).
- Startseite nach Design-Vorgabe (H1 „Ihr Wunschstück aus Holz – gefräst in Bad Aussee“, 4 Produktkarten mit Links auf anfrage.html?produkt=…, Anfrage-Ablauf, Handwerk/CNC), Vertrauensleiste (Versand-Aussage nur als Platzhalter).
- Breakpoints 900 px (Navigation, Zweispalter, Footer) und 1200 px (4 Karten); Typografie mit clamp(); Hero mit Mindesthöhe statt vh.
- Klasse .hinweis-entwurf (sichtbarer Entwurfshinweis) auf Impressum/Datenschutz.
- Im Repo (Staging) liegen nur öffentliche Dateien; docs/, tools/, screens/, drafts/ bleiben im Arbeitsordner.

## [Unveröffentlicht] – v2, 15.12.2026
### Hinzugefügt
- Seiten: anfrage.html (Formular-Vorbereitung mit Validierung), impressum.html, datenschutz.html (Vorlagen mit Platzhaltern), 404.html.
- Lokale Schriften (Lora 700, Nunito Sans 400/600), Favicon, SVG-Platzhalterillustrationen, img/og-image.jpg (liegt bereit, noch nicht eingebunden).
- Strenge Content-Security-Policy per meta-Tag, noindex, robots.txt (Disallow all), No-JS-Navigation, Skip-Link, Fokus-/Kontrast-Fixes laut Design-Spezifikation v2.
- tools/set-contact.sh setzt E-Mail, Telefon, Straße, Domain zentral und entfernt die Platzhalter-Markierungen.
- Docs: Kleinunternehmer-Hinweise, ERWEITERUNG (Tally, Zahlung, Shop), Sitemap-Vorlage.
### Geändert
- Dateistruktur: css/style.css und js/app.js statt eingebettetem CSS/JS (wegen CSP).
- Produktrubriken: Bilderrahmen, Trophäen & Pokale, Andenken Ausseerland, Hochzeit (vom Inhaber zu bestätigen).
- Texte ohne unbelegte Aussagen („Holz aus der Region“, „heimisches Holz“); „von Hand geschliffen und geölt“ als Platzhalter markiert.
### Bewusst nicht veröffentlicht
- **v1 (index.html mit Google Fonts und Unsplash-Hotlinks) wird nicht veröffentlicht.** Es lädt Schriften von Google (IP-Übertragung, DSGVO) und Fotos von Unsplash, die falsche Produkte zeigen. Empfehlung: den aktuellen Repo-Stand vorher mit einem Git-Tag sichern (z. B. git tag archiv-minimal-seite) und v1 nicht ins neue Repo übernehmen.
- widerruf.html bleibt als Entwurf in drafts/ (gitignored), bis online verkauft wird.

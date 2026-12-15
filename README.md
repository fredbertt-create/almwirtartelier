# Almwirt Artelier – Website (Test-Version v2)

Statische Website (HTML/CSS, minimal JavaScript) für **Almwirt Artelier**, Bad Aussee, Steiermark – CNC-Holzprodukte, warmer Holz-/Grün-Look. Umsetzung von Design-Spezifikation v1/v2. **Alle Rechtstexte sind Vorlagen mit [PLATZHALTER] und keine Rechtsberatung.** Die Seite ist `noindex` und nicht für den Livegang freigegeben.

## Struktur

```
index.html          Startseite (Hero, Produkte, Anfrage-Ablauf, Handwerk, Über mich, Kontakt-Band)
anfrage.html        Anfrage-Formular (POST an Formular-Dienst, noch nicht eingerichtet) + „Weitere Hinweise“ (#hinweise)
produkte.html       Produktseite: Magneten, Relief-Bild, Jesuskreuz, Engel, Sonderanfertigung, Trophäen (kommt bald)
impressum.html      Impressum/Offenlegung (Vorlage)
datenschutz.html    Datenschutzerklärung (Vorlage)
404.html            Fehlerseite (GitHub Pages liefert sie automatisch)
css/style.css       gemeinsames Stylesheet (inkl. Formular und Druck-CSS)
js/app.js           Mobile-Menü + Formular-Validierung (CSP-sicher, ohne Inline-Skripte)
fonts/              Lora 700, Nunito Sans 400/600 (woff2) + OFL-Lizenztexte
img/                Produktfotos (WebP, srcset 480–2000 px, vom Design-Bot), SVG-Platzhalter (Engel), og-image.jpg
robots.txt          Disallow all (Testversion)
.nojekyll           schaltet Jekyll auf GitHub Pages ab
tools/set-contact.sh  (nur im Arbeitsordner, nicht im Repo) setzt E-Mail/Telefon/Straße/Domain zentral und entfernt die Platzhalter-Markierungen
docs/               (nur im Arbeitsordner, nicht im Repo) kleinunternehmer-hinweise.md, ERWEITERUNG.md, sitemap.xml.template
drafts/             (gitignored) widerruf.html – Entwurf, erst relevant bei Online-Verkauf
CHANGELOG.md, LICENSES.md
```

**Warum `css/` + `js/` statt eingebettetem CSS/JS?** Mehrere Seiten teilen sich Stil und Skript, und die strenge Content-Security-Policy (`<meta http-equiv>`: `style-src 'self'; script-src 'self'`) erlaubt keine Inline-Styles/-Skripte. Kopf und Fuß sind in jeder HTML-Datei dupliziert; bei Änderungen alle Dateien anpassen.

**Warum liegt `widerruf.html` in `drafts/` (gitignored)?** Die Seite ist nur nötig, wenn online verkauft wird. Eine veröffentlichte, aber nicht verlinkte Rechtsseite wäre trotzdem öffentlich auffindbar und könnte falsche Erwartungen wecken. Der Entwurf bleibt lokal; die Eckpunkte stehen in `docs/ERWEITERUNG.md` und `docs/kleinunternehmer-hinweise.md`.

## Vorschau

```bash
python3 -m http.server 8000      # im Projektordner, dann http://localhost:8000
```

## Deployment (GitHub Pages)

1. Dateien ins Repo-Root übernehmen (`screens/` und `drafts/` bleiben dank `.gitignore` draußen).
2. Repo → Settings → Pages → Branch wählen → HTTPS aktivieren. Eigene Domain: `CNAME`-Datei + DNS.
3. **Kein Push ohne Freigabe des Inhabers.** Das aktuelle Repo (nur Minimal-Seite) vorher mit einem Tag sichern; die alte v1 (Google Fonts, Unsplash) nicht übernehmen (siehe CHANGELOG).
4. **Header/Cache:** GitHub Pages kann **keine eigenen HTTP-Header** setzen (keine HSTS/CSP/Cache-Control-Konfiguration) und liefert Dateien mit einer kurzen, festen Cache-Dauer aus (derzeit etwa 10 Minuten – bitte beim Livegang prüfen). Deshalb gilt die CSP als `<meta>` (ohne `frame-ancestors`). Wer Header und lange Cache-Zeiten für Schriften/Bilder will, nutzt Netlify oder Cloudflare Pages mit `_headers` (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: public, max-age=31536000, immutable` für `/fonts/*` und `/img/*`). Nur eine Empfehlung; der Hoster muss in der Datenschutzerklärung stehen.

## Performance (Stand 15.12.2026)

Startseite ohne Cache: ca. 106 KB roh, ca. 67 KB mit gzip (HTML 14 KB, CSS 17 KB, JS 6 KB, Schriften 49 KB, SVG ca. 18 KB; gemessen am 15.12.2026). Keine Fremd-Requests. Schriften mit `font-display: swap` und `preload` (Lora 700 für Überschriften, Nunito Sans 400 für Text), Hero-Bild mit `fetchpriority="high"`, übrige Bilder `loading="lazy"` mit `width`/`height` (kein Layout-Sprung). SVGs mit svgo minifiziert. Echte Fotos später als WebP (800/1600 px) mit `srcset`/`sizes`, Seite unter ca. 500 KB halten.

## SEO-Basis

Eigener `<title>` (Muster: „Seite – Almwirt Artelier“, Startseite: „Almwirt Artelier – CNC-Holzprodukte aus Bad Aussee“) und `description` je Seite, `lang="de-AT"`, Open-Graph (Titel, Beschreibung, Typ, Locale, Site-Name), JSON-LD `LocalBusiness` auf der Startseite. **Bewusst noch nicht gesetzt:** `canonical`, `og:url`, `og:image`, `twitter:card` (kein Domainname) – als Kommentar im `<head>` vorbereitet; `img/og-image.jpg` (1200×630, 24 KB) liegt bereit. Sitemap-Vorlage: `docs/sitemap.xml.template`.

## 404-Seite: absolute Pfade (GitHub Pages)

Die `404.html` verwendet absolute Pfade mit dem Präfix `/almwirtartelier/` (CSS, JS, Schriften, Favicon, Bilder, Navigation), weil GitHub Pages sie unter beliebigen Pfaden ausliefert (z. B. `/a/b/c`) und relative Pfade dort ins Leere liefen. Ein `<base>`-Tag ist wegen der CSP (`base-uri 'none'`) nicht erlaubt. **Bei einer eigenen Domain muss das Präfix `/almwirtartelier/` in der `404.html` durch `/` ersetzt werden** (z. B. `sed -i 's#/almwirtartelier/#/#g' 404.html`).

## Kontaktdaten (Stand 15.12.2026)

Aus der verlinkten Datenschutzerklärung des Linktrees übernommen: Name Martin Köberl, Alte Salzstraße 4, 8990 Bad Aussee, Telefon +43 660 6534223, E-Mail: artelier@almwirt.at (vom Inhaber bestätigt, 15.12.2026). Weiterhin offen (Platzhalter): Rechtsform, Gewerbe, Gewerbebehörde, UID, Firmenbuch, Kammer, Domain.

## Kontaktdaten zentral setzen

Platzhalter-Tokens im Code: `info@example.com`, `+43 000 0000000`, `Musterstraße 1`, `https://www.example.com/`. Nach Bestätigung durch den Inhaber:

```bash
tools/set-contact.sh --email "name@domain.at" --telefon "+43 …" --strasse "Weg 5" --domain "https://www.domain.at/"
```

Das Skript ersetzt Tokens in allen Seiten (mailto-Links, JSON-LD, Formular, Impressum, Datenschutz) und entfernt die gelben Markierungen. Alles andere (Name, Gewerbewortlaut, Behörde, Kammer, UID, Hoster, Fristen, Texte) muss von Hand ersetzt werden; gelbe `[PLATZHALTER]`-Spans suchen: `grep -n 'class="platzhalter"' *.html`.

## Checkliste vor dem Livegang

- [ ] Alle gelben Platzhalter ersetzt oder bewusst entfernt (`grep -c 'class="platzhalter"' *.html` = 0); `grep -rn "example.com\|Musterstraße\|DOMAIN" *.html` leer.
- [ ] Impressum: Name, Anschrift, Gewerbewortlaut, Standort, Gewerbebehörde, Kammer/Fachgruppe, UID, zweiter Kontaktweg; Hinweisbox „Vorlage“ entfernt; rechtlich geprüft.
- [ ] Datenschutz: Hoster, Speicherdauer, Empfänger, Datum; Formular-Abschnitt passend zum tatsächlichen Verfahren; rechtlich geprüft.
- [ ] Produktrubriken, Texte („von Hand geschliffen und geölt“, Holzart/Herkunft) und Preise-Aussagen vom Inhaber bestätigt; echte Fotos mit Rechten und Bildnachweis.
- [ ] `noindex` entfernen; `robots.txt` und Sitemap nach Vorlage; canonical, og:url, og:image im `<head>` aktivieren.
- [ ] HTTPS aktiv, Domain-Weiterleitung, 404 erreichbar.
- [ ] `npx html-validate`, Netzwerk-Tab (nur eigene Host), Tastatur-Test, 320/390/768/1280 px, ohne JavaScript, Kontrast-Check.
- [ ] Rechnungsvorlage mit Kleinunternehmer-Hinweis (docs/kleinunternehmer-hinweise.md).

## Offene Entscheidungen (Inhaber)

Formularweg (Mailto wie jetzt, Tally-Link oder eigener Endpunkt), Zahlung/Shop (docs/ERWEITERUNG.md), Domain und Hoster, echte Fotos, Etsy-Verlinkung, Datenschutz-Beauftragter (laut Entwurf V1 genannt, bei Kleinbetrieb meist nicht verpflichtend) und Speicherdauer (V1: 10 Jahre, gesetzlich meist 7).

## Lizenzen

Siehe `LICENSES.md` (Schriften: SIL OFL 1.1).


## Anfrageformular – Versand einrichten

Das Formular (anfrage.html) sendet per normalem POST (`multipart/form-data`, inkl. Bild-Upload) an **eine** URL im Attribut `data-endpoint` des `<form>`. Solange es leer ist, zeigt der Senden-Knopf einen freundlichen Hinweis mit E-Mail (artelier@almwirt.at) und Telefon; es wird nichts übertragen. Kein Mailprogramm mehr.

Einrichten (3 Schritte): 1. `data-endpoint="https://…"` setzen. 2. In der CSP von anfrage.html `form-action 'none'` durch genau diesen Ursprung ersetzen (z. B. `form-action https://formspree.io`). 3. Optional `action="…"` setzen, damit es auch ohne JavaScript sendet. Datenschutzerklärung Abschnitt 5 ergänzen.

| Option | Was der Inhaber liefern/entscheiden muss | Hinweise |
|---|---|---|
| Tally (bestehendes Formular tally.so/r/9NqkOK) | nichts Neues – nur entscheiden: Link/Weiterleitung statt eigenem Formular | Tally nimmt keine fremden POSTs an; Einbettung bräuchte Tally-Skript (CSP-Ausnahme). Einfachste Variante: Button „Zum Bestellformular“ |
| Formspree | Konto anlegen, Formular-ID (URL https://formspree.io/f/…), Ziel-E-Mail bestätigen | Datei-Uploads nur in bezahlten Tarifen; Server in den USA (DSGVO: AVV/SCC prüfen) |
| Web3Forms | Access Key (kostenlos per E-Mail), Ziel-E-Mail | Uploads nur in bezahlten Tarifen; Access Key als verstecktes Feld `access_key` |
| Eigener Server/Hoster (z. B. PHP beim Webhoster) | Hoster/Domain, Ziel-Postfach | volle Kontrolle, EU-Hosting möglich, Spam-Schutz (Honeypot) selbst bauen |

Produktabhängige Felder: `data-fuer="relief magneten jesuskreuz engel sonder"` an jedem Feld; js/app.js blendet unpassende Felder aus und deaktiviert sie (werden nicht mitgesendet).

## Logo
Im Header jeder Seite steht ein Kommentar `LOGO-SLOT`. Das freigegebene Logo dort als `img/logo.svg` (Klasse `logo-bild`) einsetzen und `favicon.svg` ersetzen. Stand 15.12.2026: kein freigegebenes Logo.

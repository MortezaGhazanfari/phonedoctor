# SEO/GEO-Umsetzung – Änderungsprotokoll

Stand 11.12.2026. **Alles nur lokal gebaut, nichts live, nichts committet.** Freigabe durch dich („live“) steht aus.

Grundlage: `SEO-GEO-Audit-2026-12-11.md` und die Search-Console-Daten (`gsc-daten-2026-12-11.md`). Prüfwerkzeug: `python3 -I scripts/seo-audit.py dist/phonedoc_frontend/browser`. Ausgaben: `audit-vorher-2026-12-11.txt` und `audit-nachher-2026-12-11.txt`.

## Vorher-Nachher auf einen Blick

| Punkt | Vorher | Nachher (lokaler Build) |
|---|---|---|
| Gebaute Seiten | 2.538 | 2.546 (+ Display-Seite, Akku-Seite, 5 Ortsseiten, 404-Seite) |
| Sitemap-Einträge | 416 live / 2.538 im lokalen Build | 1.140 (nur indexierbare Seiten) |
| Reparatur-Detailseiten indexierbar | alle 2.065 (Risiko „Scaled Content“) | 660 indexierbar, 1.405 `noindex, follow` (bleiben erreichbar) |
| Modellseiten `/preise/<modell>/` | indexiert | unverändert indexiert – keine URL entfernt |
| Gerätekacheln Startseite | 10 × `<a>` ohne `href` (nicht crawlbar) | 10 Buttons (Formular wie vorher) + 13 echte Textlinks zu den Leistungsseiten |
| iPhone-Seite | 6 Schäden, 5 Fragen, Modellliste | + Preistabelle mit 34 Modellen × 4 Reparaturen (136 Links auf Detailseiten), Qualitätsstufen, Ablauf, 11 Fragen |
| Seite „Display-Reparatur Frankfurt“ | fehlte | neu, mit Preisen aus `price-data.ts` und Preistabelle (27 Modelle) |
| Seite „Akku-Tausch Frankfurt“ | fehlte | neu, mit Preisen aus `price-data.ts` und Preistabelle (27 Modelle) |
| Ortsseiten | keine | Frankfurter Osten, Maintal, Bad Vilbel, Offenbach, Hanau – mit gemessenen Fahrzeiten und dem Hinweis „keine Filiale vor Ort“ |
| Schema-Name | „Phone Doctor Frankfurt“ | „Phone Doctor“ (LocalBusiness, WebSite, og:site_name, WebMCP-Tool) |
| Schema-Logo | fehlte | `logo` als ImageObject (1080 × 1080) |
| Schema-Einzugsgebiet | nur Frankfurt am Main | Frankfurt + 5 Stadtteile + Maintal, Bad Vilbel, Offenbach, Hanau |
| twitter:card | fehlte auf allen Seiten | `summary` auf allen Seiten |
| Titel > 65 Zeichen | 45 | 0 |
| Beschreibungen > 160 Zeichen | 3 | 0 |
| Doppelte Titel / Beschreibungen / kaputte interne Links | 0 / 0 / 0 | 0 / 0 / 0 |
| Startbild (Hero) | `bild4.png` 1,35 MB (768 × 1344) | `bild4-440.jpg` 111 KB (440 × 770), mit `width`/`height` und `fetchpriority="high"` |
| Logo (4 × pro Seite) | `logo.png` 189 KB | `logo-256.png` 18 KB, mit `width`/`height`; Favicon `logo-192.png` 12 KB |
| Alt-Texte Vorher/Nachher-Bild | „Nachher“/„Vorher“ (zudem vertauscht) | beschreibend und korrekt zugeordnet |
| `<main>`-Bereich | fehlte auf Startseite, AGB, Impressum | vorhanden |
| Vergleichs-Schieberegler, Schließen-Knopf | ohne Beschriftung | `aria-label` |
| JavaScript beim ersten Laden | 508 kB (Preisliste wurde über den Footer mitgeladen) | 373 kB |
| www.phonedoctorffm.de | 200 (doppelte Inhalte) | 301 → ohne www (in `.htaccess`) |
| /index.html | 200 | 301 → `/` |
| HSTS | fehlte | `max-age=15552000` (180 Tage, ohne Subdomains) |
| 404-Seite | Hostinger-Standardseite, App sprang still zur Startseite | eigene 404-Seite mit Links, Status 404, `noindex` |
| robots.txt | KI-Crawler erlaubt | zusätzlich Claude-SearchBot, Claude-User, Perplexity-User, Applebot(-Extended), DuckAssistBot ausdrücklich erlaubt |
| llms.txt | – | + Display-/Akku-Seite, Ortsseiten mit Anfahrt; Detailseiten-Liste nur mit indexierbaren Seiten |

Die Werte „Nachher“ für www, /index.html, HSTS und 404 lassen sich erst nach dem Hochladen prüfen. Der lokale Testserver liest keine `.htaccess`.

## 1. K1 – Indexierung der Detailseiten (Option A)

**Korrektur zum Audit:** Die Modellseiten sind laut Search Console indexiert: 399 indexiert, 13 nicht indexiert, 360 Seiten mit Impressionen. Die frühere Aussage war falsch, weil die `site:`-Abfrage irreführend war. Korrigiert in `SEO-GEO-Audit-2026-12-11.md`.

**Messung:** Bei 1.486 von 2.065 Detailseiten ist außer Modellname und Preis **kein einziger Satz einzigartig**. Ihr eigener Mehrwert ist der modellspezifische Festpreis.

**Regel** (`src/app/pages/reparatur-detail/indexierung.ts`) – indexiert wird, wenn alles zutrifft:
1. Es gibt einen **echten Festpreis** (sonst: allgemeiner Text → `noindex`).
2. Es ist eine **Hauptreparatur** mit eigener Suchnachfrage: Display, Glas, Akku, Ladebuchse, Rückseite, Kamera, Kameraglas, Tastatur, HDMI, Lüfter, Wärmeleitpaste, Laufwerk, Netzteil, Stick-Drift.
3. Das Modell hat **Nachfrage in der Search Console** (Modellseite ≥ 10 Impressionen in 3 Monaten, 92 Modelle) **oder** ist ein **aktuelles Modell** (z. B. iPhone 13–17, Galaxy S23–S26, aktuelle Foldables, A-Serie ab 2024, aktuelle iPads und MacBooks) **oder** ist eine Konsole/ein Controller.

Ergebnis: 469 × Search-Console-Nachfrage, 149 × aktuelles Modell, 42 × Konsole/Controller = **660 indexierbar**. Nicht indexiert: 524 × älteres Modell ohne Nachfrage, 445 × seltene Reparatur, 436 × ohne Festpreis.

**Umsetzung:**
- `noindex, follow` über `SeoService.setRobots()`. Wird bei jedem Seitenwechsel zurückgesetzt, getestet: noindex → Modellseite → index → Detailseite → noindex, nie doppelte Tags.
- Nicht indexierte Detailseiten fehlen in Sitemap und llms.txt, bleiben aber gebaut, verlinkt und für Nutzer und KI erreichbar.
- Liste aller Entscheidungen mit Grund: `docs/seo/indexierung-detailseiten.csv` (wird bei jedem Build neu erzeugt).
- **Keine URL entfernt.** Die Detailseiten sind noch nicht live, daher kann keine bestehende Platzierung verloren gehen.
- **Nach 6–8 Wochen live:** In der Search Console prüfen, ob die indexierten Detailseiten Impressionen bekommen. Dann `GSC_NACHFRAGE` mit neuen Daten aktualisieren.

## 2. K2 – iPhone-Seite und interne Verlinkung

- `src/app/features/home/home.component.html`: Die Gerätekacheln sind jetzt `<button type="button">`; das Formular öffnet sich wie vorher (getestet). Darunter steht eine Textlinkleiste mit 13 echten `href`-Links: iPhone, Samsung, Handy, Display, Akku, iPad/Tablet, MacBook, Laptop, PC/iMac, Konsolen, Smartwatch, Wasserschaden, Datenrettung. Das Aussehen der Kacheln ist unverändert (Browser-Reset in `home-links.scss`).
- `reparatur-seiten.ts`, iPhone-Seite:
  - Einleitung aktualisiert (iPhone 17, iPhone Air).
  - Neue Preistabelle `preisTabelle`: 34 Modelle × Display/Akku/Rückseite/Kameraglas, alle Preise aus `price-data.ts`, jede Zelle verlinkt die Detailseite.
  - Abschnitte „Ersatzteil-Qualität“ (Texte aus `qualitaeten.ts`) und „Ablauf“.
  - 3 neue Fragen: Akkuzustand, Hinweis zur Teilehistorie in iOS, Daten.
- Handy-Seite: Abschnitt „Aus der Frankfurter Innenstadt zu uns“ (gemessen: Konstablerwache U4/U7 ca. 15 Min., Hauptbahnhof U4 ca. 22 Min.) und „Ablauf“.
- Anfahrtsseite: Links zu allen Ortsseiten.
- Die neuen Sammelseiten stehen automatisch in Footer, „Weitere Reparaturen“ und auf der 404-Seite.

## 3. W2 – Display-Reparatur und Akku-Tausch

- `/reparatur/display-reparatur-frankfurt/`
  - „ab“-Preise je Gerätegruppe, ermittelt aus `price-data.ts` (neues Feld `Problem.nur`):
    - iPhone ab 59 €, Samsung ab 70 €, andere Marken ab 90 €
    - Tablet-Glas ab 99 €, Tablet-Display ab 99 €
    - Apple Watch ab 139 €, MacBook ab 149 €, Laptop ab 199 €
  - Preistabelle mit 27 gefragten Modellen, darunter Z Flip 4/5 wegen der Suche „samsung z flip 5 display reparatur kosten“.
  - 8 Fragen.
- `/reparatur/akku-tausch-frankfurt/`: entsprechend aufgebaut, inklusive Nintendo Switch.
- Nur echte Leistungen: Galaxy Watch wurde **nicht** aufgenommen, weil es keine Preise gibt. Formuliert ist „weitere Smartwatch-Marken auf Anfrage“, wie schon auf der Smartwatch-Seite.
- „30–90 Minuten“ steht nur bei Handys und Tablets. Geprüft: 0 Nicht-Handy-Seiten enthalten die Angabe.

## 4. W3 – LocalBusiness-Schema (`src/index.html`)

- `name` „Phone Doctor“ (vorher „Phone Doctor Frankfurt“). Ebenso bei WebSite, `og:site_name` und im WebMCP-Tool.
- Titel und Texte mit „Phone Doctor Frankfurt“ geändert zu „Phone Doctor, Frankfurt am Main“ bzw. „Phone Doctor in Frankfurt“. Ausnahme: der AGB-Text, rechtlicher Inhalt, nicht angefasst.
- Neu: `logo` (ImageObject), `areaServed` mit 10 Gebieten.
- `sameAs` weiterhin nur das Google-Profil, Social-Links weggelassen wie besprochen.
- Zahlungsarten **bewusst nicht** eingetragen, weil sie nirgends auf der Website stehen.
- **Offen:** `alternateName: "Doc Phone"`? Siehe Strategie-Dokument, Abschnitt 6.

## 5. W4/W6 – Bilder, Barrierefreiheit, Technik

- Bilder: siehe Tabelle oben. Die alten Dateien (`bild4.png`, `logo.png`, `bild2.png`) bleiben liegen. `logo.png` wird weiter für Schema und `og:image` genutzt. `bild2.png` wird nirgends verwendet; Löschen ist sicher, ist aber nicht gemacht.
- WebP war ohne zusätzliche Software nicht möglich, deshalb verkleinertes JPEG bzw. PNG.
- `<main>`, `aria-label` am Schieberegler und am Schließen-Knopf.
- `.htaccess`: www → ohne www, `/index.html` → `/`, HSTS, `ErrorDocument 404 /404/index.html`.
- Neue 404-Seite `src/app/pages/nicht-gefunden/`: Route `404` und `**`. Unbekannte Adressen springen nicht mehr still zur Startseite.
- Titel- und Beschreibungslängen: zusätzliche kurze Varianten für sehr lange Gerätenamen, 5 Sammelseiten-Titel und 3 Beschreibungen gekürzt.
- Generator: `rmSync` mit Wiederholung, weil der macOS-Finder während des Builds `.DS_Store` anlegt.
- Nicht geändert: `lastmod` in der Sitemap ist weiterhin das Build-Datum.

## 6. Ortsseiten (`src/app/pages/region/`)

- `/handy-reparatur-frankfurter-osten/`, `/handy-reparatur-maintal/`, `/handy-reparatur-bad-vilbel/`, `/handy-reparatur-offenbach/`, `/handy-reparatur-hanau/`
- Inhalt je Seite:
  - Klarer Hinweis „Wir haben keine Filiale in …, unsere einzige Werkstatt ist Borsigallee 37“.
  - Entfernung Luftlinie.
  - **In Google Maps gemessene Wege** (11.12.2026, Donnerstagnachmittag) mit Hinweis auf Datum und Schwankung.
  - Routenlink, Preise der Hauptreparaturen aus `price-data.ts`, 6 Fragen.
  - Schema: Service mit `areaServed`, FAQPage, Breadcrumb. **Kein** zweites LocalBusiness, keine erfundene Adresse.
- Frankfurt selbst: kein eigenes Duplikat, weil Startseite und Handy-Seite das abdecken. Die Handy-Seite hat die Innenstadt-Anfahrt bekommen.
- Zwei Formulierungen wie „viele Kunden kommen aus …“ wurden entfernt, weil sie nicht belegt sind.

## 7. KI-Sichtbarkeit

- `robots.txt`: Alle relevanten KI-Such-Crawler sind ausdrücklich erlaubt, `User-agent: *` erlaubt ohnehin alles.
- `llms.txt`: Ortsseiten und Anfahrt ergänzt.
- Markdown je Seite (`Accept: text/markdown`) gibt es jetzt auch für Display, Akku und Ortsseiten.
- **Geklärt am 11.12. (hPanel → Leistung → CDN → KI-Audit):** Die 429 kam nur bei meinem eigenen Test mit GPTBot-Kennung von unserer Internetleitung. Hostingers CDN weist gefälschte Bot-Kennungen ab (wie 403 bei Fake-Googlebot). Echte OpenAI-Crawler werden zugelassen: in 24 Std. 428 KI-Anfragen, 0 blockiert (OAI-SearchBot 393, ChatGPT-User 16, PerplexityBot 16, GPTBot 2). Kein Handlungsbedarf.

## 8. Dokumente

- `google-unternehmensprofil-strategie.md` (K3)
- `offpage-verzeichnisse.md`: Verzeichnisse, lokale Links, Bewertungen
- `gsc-daten-2026-12-11.md`: Search-Console-Auswertung
- `indexierung-detailseiten.csv`: Entscheidung je Detailseite

## Prüfungen nach den Änderungen

- `tsc --noEmit`: ohne Fehler.
- `npm run build`: Exit 0, **2.546 Seiten** vorgerendert. Einzige Warnung: das Stylesheet der Preisseite, wie schon vorher.
- `scripts/seo-audit.py`: 0 doppelte Titel, 0 doppelte Beschreibungen, 0 kaputte interne Links, 0 zu lange Titel und Beschreibungen. Die Sitemap enthält keine `noindex`-Seite und keine fehlende Seite.
- Verbotene Formulierungen in allen 2.546 Seiten: „am Hessen-Center“ 0, „dauerhafte Funktion“ 0, Diagnose-/KVA-Preis 0.
- Browser, Desktop 1280 px und mobil 375 px:
  - Startseite: Kacheln, Formular und Linkleiste funktionieren.
  - iPhone-Tabelle: Preise stimmen mit den Daten überein (z. B. iPhone 13: 109/70/129/40 €).
  - Display- und Akku-Seite, Ortsseite Maintal: kein horizontales Scrollen.
  - 404-Seite in Ordnung.
  - `noindex`-Wechsel bei Navigation korrekt.
  - Keine Konsolenfehler außer dem absichtlich getesteten 404-Aufruf.

## Nach dem Hochladen prüfen (nur nach deinem „live“)

1. `https://www.phonedoctorffm.de/` → 301 auf `https://phonedoctorffm.de/`
2. `https://phonedoctorffm.de/index.html` → 301 auf `/`
3. `https://phonedoctorffm.de/gibt-es-nicht/` → Status 404 mit der eigenen Seite
4. Antwort-Header `Strict-Transport-Security` vorhanden
5. In der Search Console die Sitemap neu einreichen und die URL-Prüfung für `/reparatur/display-reparatur-frankfurt/` und `/handy-reparatur-maintal/` anstoßen
6. PageSpeed (pagespeed.web.dev) für Startseite und iPhone-Seite

## 9. Datenrettung sichtbar machen (27.12., lokal, noch nicht live)

Anlass: Datenrettung ist eine Spezialität und bringt den meisten Umsatz, war auf der Startseite aber nur als kleiner Textlink zu sehen. Vorbild waren die Verkaufsmuster von Rossmann Repair, myitplanet, DriveSavers und GByte. Übernommen wurde nur, was ohne erfundene Zahlen geht.

- **Startseite** (`features/home/`):
  - grüner Hinweis über der H1 „💾 Datenrettung – auch wenn dein Gerät nicht mehr angeht →“.
  - eigener blauer Block direkt unter dem Hero (`#datenrettung`, Styles in `home-datenrettung.scss`):
    - Überschrift „Gerät geht nicht mehr an? Wir retten deine Daten.“
    - typische Fälle: Wasserschaden, Update, Sturz, schwarz, Boot-Schleife.
    - 4 Vertrauenspunkte: Platine, Erfahrung, ehrlich vorab, vertraulich.
    - Geräte.
    - Buttons „Mehr zur Datenrettung“ und „Per WhatsApp anfragen“ (mit vorausgefülltem Text).
    - Hinweis, was man vorher nicht tun sollte.
  - Im Anfrage-Fenster ist „Datenrettung“ jetzt als Problem bei Smartphone, Tablet und Notebook wählbar.
  - Meta-Beschreibung nennt Datenrettung. „mit 6 Monaten Garantie“ ist dafür herausgefallen, weil die Beschreibung sonst zu lang wäre.
- **Menü** (`core/nav-bar/`): eigener Punkt „Datenrettung“, auf dem Desktop grün hervorgehoben, auch im Handy-Menü.
- **Seite `/reparatur/datenrettung-frankfurt/`**:
  - neuer Einstieg: „heißt oft nicht, dass deine Daten verloren sind“ und „schon viele Geräte gerettet“.
  - fehlgeschlagenes Update als Fall ergänzt.
  - 3 neue Abschnitte: Ablauf in 4 Schritten, was möglich ist und was nicht (Verschlüsselung, Entsperrcode, Speicherchip zerstört), warum Phone Doctor.
- **Angaben vom Inhaber (27.12.), danach eingebaut:**
  - seit über 10 Jahren Datenrettung
  - mehr als 1.000 erfolgreiche Datenrettungen
  - keine Daten → nur die Diagnose wird berechnet. Ein Betrag wird nirgends genannt.
  - typische Fälle: Boot-Loop, Wasserschaden mit komplett totem Gerät
  - auch Festplatten, USB-Sticks und SD-Karten sowie iMac
- Wo die Angaben stehen:
  - Startseite: Zahlenleiste mit „über 10 Jahre“, „über 1.000“, „Keine Daten? Dann zahlst du nur die Diagnose“.
  - Datenrettungs-Seite: Einstieg, Meta-Beschreibung, neue Fälle „Boot-Loop“ und „Festplatte, USB-Stick oder SD-Karte“, 2 neue FAQ (Erfahrung, Speichermedien), Kosten-FAQ, Ablauf, „Warum Phone Doctor“.
  - Spezial-Box auf der Preisseite.
- Bewusst nicht genannt: Dauer (keine feste Angabe möglich), Erfolgsquote in Prozent, Diagnosepreis.
- Prüfung:
  - Build: 2.546 Seiten.
  - seo-audit: 0 doppelte Titel, 0 doppelte Beschreibungen, 0 kaputte Links, keine zu lange Beschreibung.
  - „am Hessen-Center“: 0 Treffer.
  - Desktop und mobil (375 px): kein horizontales Scrollen, keine Konsolenfehler.

### 9b. Diagnosepreise, Speichermedien, echte Kundenfragen (27.12., lokal)

- **Diagnosepreise (Angabe vom Inhaber):** Handy 30 €, Tablet/iPad und Notebook/MacBook 49 €.
  - Zentral in `src/app/pages/preise/diagnose.ts` (`diagnosePreisFuer(typ)`).
  - Für Smartwatch, Konsole, PC und iMac gibt es keine Angabe, dort wird kein Betrag genannt.
  - Die frühere Regel „keinen Diagnose-Preis nennen“ ist damit aufgehoben, die Kommentare in `detail-texte*.ts` sind angepasst.
  - Steht jetzt hier:
    - Startseite: Datenrettungs-Block, Ablauf-Schritt 2, Wasserschaden-Karte, neue Startseiten-FAQ.
    - FAQ-Seite: neue Frage „Was kostet die Diagnose?“, „Handy geht nicht an“.
    - Datenrettungs-, Wasserschaden- und Platinen-Seite: Hinweis unter den Leistungen.
    - MacBook- und Laptop-Seite.
    - Preisseite: Spezial-Box, Diagnose-Hinweis je Modell.
    - Datenrettungs-Detailseiten je Modell.
    - llms.txt.
  - Regel „Keine Daten → nur die Diagnose“ überall dort, wo Datenrettung beschrieben wird.
- **Festplatten, USB-Sticks, SD-Karten:** Die Datenrettung von diesen Speichermedien wird nicht angeboten. Sie wird deshalb nirgends erwähnt, weder als Leistung noch als Ausschluss.
  - Entfernt von Startseite, Datenrettungs-Seite, Laptop- und PC-Seite, Detailseiten und llms.txt.
  - Der SSD-Einbau als Reparatur bleibt.
- **Echte Kundenfragen:** recherchiert in Apple- und Samsung-Community, PCWelt, teltarif und ComputerBase.
  - Neu als FAQ mit FAQPage-Schema auf der Datenrettungs-Seite (15 Fragen):
    - Daten weg?
    - Fotos/WhatsApp ohne Backup
    - Display kaputt/schwarz
    - Boot-Loop nach Update
    - Reis bei Wasserschaden
    - Laptop/MacBook startet nicht
    - Entsperrcode angeben
    - Code vergessen/gesperrt (ehrlich: nein, Sperren werden nicht umgangen)
    - Vertraulichkeit
    - Diagnosepreis
    - Kosten
    - Dauer (keine pauschale Angabe)
    - Erfahrung
    - Daten aufs neue Handy
    - Was vorher nicht tun
  - 6 davon auch auf der FAQ-Seite, 2 auf der Startseite.
  - Alle stehen im vorgerenderten HTML, im JSON-LD und in den `.md`-Fassungen für KI-Crawler.

### 9c. Kontaktleiste, Menü, Linkleiste (27.12., lokal)

- **Neue Kontaktleiste über dem Menü** auf allen Seiten (`core/nav-bar/`, Styles in `topbar.scss`):
  - Inhalt:
    - Adresse mit Link zur Anfahrt und dem Zusatz „gegenüber dem Hessen-Center“
    - Öffnungszeiten aus `contact.config` (Mo–Fr, Sa)
    - Festnetz als Telefon-Link
    - grüner WhatsApp-Knopf mit Logo
  - Die Leiste scrollt weg, das Menü bleibt oben stehen.
  - Auf schmalen Bildschirmen fallen erst der Zusatz zum Hessen-Center und dann die Adresse weg.
  - Auf dem Handy: oben die Öffnungszeiten, darunter Telefon und WhatsApp.
  - Die E-Mail ist nicht in der Leiste, sonst passt sie nicht in eine Zeile. Sie steht weiter im Hero, im Kontaktbereich und im Footer.
- **Menü:** „Kontakt“ und „WhatsApp“ sind aus dem Desktop- und dem Handy-Menü entfernt, weil die Leiste sie jetzt abdeckt.
- **Linkleiste „Preise & Infos“** unter den Gerätekacheln:
  - jetzt eine Karte mit Überschrift und runden Link-Chips mit Hover-Effekt
  - Datenrettung als grüner Chip hervorgehoben
- Speichermedien (Festplatte, USB-Stick, SD-Karte): Der Build ist durchsucht, es gibt 0 Treffer.
- Nachtrag 27.12.:
  - Kontaktleiste und Menü bleiben jetzt gemeinsam oben stehen (`.kopf` ist sticky statt `.site-nav`).
  - Der Zusatz „gegenüber dem Hessen-Center“ ist aus der Leiste entfernt.
  - Der grüne Datenrettungs-Hinweis über der H1 ist auf Wunsch entfernt, der blaue Datenrettungs-Block bleibt.
- Hero-Bild (27.12.):
  - Vorher-Nachher-iPhone freigestellt, als `iphone-vorher.webp` und `iphone-nachher.webp`, je 440×872 mit transparentem Hintergrund.
  - Keine weißen Ecken und kein Kasten mit Schatten mehr. Der Schatten folgt jetzt der Handyform (`filter: drop-shadow`).
  - Die alten Dateien `bild4-440.jpg` und `bild3.png` werden nicht mehr verwendet.
- Hero-Bild ersetzt (27.12.):
  - Neues Vorher-Nachher-Motiv: iPhone 18 Pro Max in Burgunder. Das ist laut Presseberichten die neue rote Farbe der 18-Pro-Serie.
  - Selbst gezeichnet als SVG durch `scripts/iphone-bild.py`. Kein Apple-Hintergrundbild und kein fremdes Foto, damit es keine Probleme mit Bildrechten gibt.
  - Das Gerät ist komplett zu sehen, oben und unten wird nichts abgeschnitten. Die Ecken sind transparent.
  - Dateien: `iphone18-vorher.svg` (63 kB) und `iphone18-nachher.svg` (7 kB).
  - Die Zwischenversion `iphone-vorher.webp` und `iphone-nachher.webp` wurde wieder entfernt.
- Vorher-Nachher-Regler (27.12.):
  - Am Computer folgt die Trennlinie jetzt dem Mauszeiger, ohne Klicken.
  - Verlässt die Maus das Bild, gleitet die Linie sanft in die Mitte zurück.
  - Am Handy (Touch) funktioniert der Regler wie bisher durch Ziehen.
  - Geändert in `home.component.ts` (`onComparePointer`, `onCompareLeave`), `home.component.html` und `home.component.scss`.
- LIVE seit 27.12.2026, 15:52 Uhr (Upload über `deploy-2026-12-27`, Ordner 177,6 MB, deckt sich mit dem Build).
  - Geprüft: Startseite, Datenrettung, FAQ, Preise und Anfahrt antworten mit 200, eine unbekannte Seite mit 404.
  - Weiterleitungen www, http und `/index.html` geben 301, HSTS ist aktiv.
  - Die live ausgelieferte `main-DU54YAMK.js` ist identisch mit dem lokalen Build.
  - Neues iPhone-SVG, Topbar und Datenrettungs-Band sind vorhanden. Der Regler folgt dem Mauszeiger.
  - „Was kostet die Diagnose“ steht auf Startseite und FAQ. USB-Stick, SD-Karte und „am Hessen-Center“ kommen 0-mal vor.

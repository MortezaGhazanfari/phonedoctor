// Erzeugt sitemap.xml, llms.txt, die Prerender-Routenliste sowie unter generated/ die
// Markdown-Fassungen der Seiten und preise.json aus den Preis- und Seitendaten.
// Läuft automatisch vor `npm run build` (prebuild).
import { buildSync } from 'esbuild';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const { outputFiles } = buildSync({
  entryPoints: [resolve(root, 'scripts/seo-daten.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const daten = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);
const { REGIONEN, MESSUNG, REPARATUR_LINKS, abPreisProblem, tabellenModelle, detailIndexierung, DETAIL_REPARATUREN, ohnePreisFuer, PRICE_DATA, REPARATUR_SEITEN, KATEGORIEN, CONTACT_CONFIG, SITE_URL, FAQS, ANFAHRT_LAGE, ANFAHRT_WEGE, STADTTEILE, UMLAND, modelleFuer, abPreis, abPreisFuer, anzeigeName, geraeteTyp, modellSlug, weitereReparaturenFuer, alleDetailPfade, detailReparaturenFuer, detailKontext, detailPfad, detailInhalt, qualitaetLabel } = daten;

const heute = new Date().toISOString().slice(0, 10);
const url = (pfad) => `${SITE_URL}${pfad === '/' ? '/' : `${pfad}/`}`;

const slugs = PRICE_DATA.map(modellSlug);
const doppelt = slugs.filter((s, i) => slugs.indexOf(s) !== i);
if (doppelt.length) {
  throw new Error(`Doppelte Modell-Adressen: ${doppelt.join(', ')}`);
}

const linksSoll = REPARATUR_SEITEN.map((s) => `${s.slug}|${s.kurzname}`).join('\n');
const linksIst = REPARATUR_LINKS.map((s) => `${s.slug}|${s.kurzname}`).join('\n');
if (linksSoll !== linksIst) {
  throw new Error('src/app/pages/reparatur/reparatur-links.ts passt nicht zu REPARATUR_SEITEN – bitte angleichen.');
}
const reparaturPfade = REPARATUR_SEITEN.map((s) => `/reparatur/${s.slug}`);
const modellPfade = slugs.map((s) => `/preise/${s}`);
const detailPfade = alleDetailPfade();
// Nur Detailseiten mit eigenem Mehrwert kommen in Sitemap und llms.txt (Regeln: src/app/pages/reparatur-detail/indexierung.ts).
const detailEntscheidungen = PRICE_DATA.flatMap((m) =>
  detailReparaturenFuer(m).map((r) => ({ pfad: detailPfad(m, r), ...detailIndexierung(m, r) })),
);
const indexDetailPfade = detailEntscheidungen.filter((d) => d.index).map((d) => d.pfad);
const istIndexiert = (m, r) => detailIndexierung(m, r).index;
mkdirSync(resolve(root, 'docs/seo'), { recursive: true });
writeFileSync(
  resolve(root, 'docs/seo/indexierung-detailseiten.csv'),
  ['pfad;index;grund', ...detailEntscheidungen.map((d) => `${d.pfad}/;${d.index ? 'ja' : 'nein'};${d.grund}`)].join('\n') + '\n',
);

// Ortsseiten: Slugs stehen zusätzlich in app.routes.ts (damit die Daten nicht ins Start-Bundle müssen).
const routenDatei = readFileSync(resolve(root, 'src/app/app.routes.ts'), 'utf8');
const fehlendeRegion = REGIONEN.filter((r) => !routenDatei.includes(`'${r.slug}'`));
if (fehlendeRegion.length) {
  throw new Error(`Ortsseiten fehlen in app.routes.ts: ${fehlendeRegion.map((r) => r.slug).join(', ')}`);
}
const regionPfade = REGIONEN.map((r) => `/${r.slug}`);

// --- Prerender-Routen (statische Routen findet Angular selbst) ---
writeFileSync(resolve(root, 'prerender-routes.txt'), [...reparaturPfade, ...modellPfade, ...detailPfade].join('\n') + '\n');

// --- Sitemap ---
const sitemapEintraege = [
  ['/', '1.0'],
  ['/preise', '0.9'],
  ...reparaturPfade.map((p) => [p, '0.9']),
  ['/faq', '0.8'],
  ['/kontakt', '0.8'],
  ['/anfahrt', '0.7'],
  ...regionPfade.map((p) => [p, '0.7']),
  ['/ueber-uns', '0.6'],
  ...modellPfade.map((p) => [p, '0.6']),
  ...indexDetailPfade.map((p) => [p, '0.5']),
  ['/impressum', '0.2'],
  ['/agb', '0.2'],
  ['/datenschutz', '0.2'],
];
writeFileSync(
  resolve(root, 'src/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEintraege
  .map(([p, prio]) => `  <url>\n    <loc>${url(p)}</loc>\n    <lastmod>${heute}</lastmod>\n    <priority>${prio}</priority>\n  </url>`)
  .join('\n')}
</urlset>
`,
);

// --- llms.txt ---
// Mobilvorwahlen (01x) sind vierstellig, die Festnetzvorwahl 06109 fünfstellig.
const telefon = (nr) => {
  const national = nr.replace(/^\+49/, '0');
  const vorwahl = national.startsWith('01') ? 4 : 5;
  return `${national.slice(0, vorwahl)} ${national.slice(vorwahl)}`;
};
const label = (id) => KATEGORIEN.find((k) => k.id === id)?.label ?? id;
const abText = (modelle, kategorien) =>
  kategorien
    .map((k) => [k, abPreisFuer(modelle, k)])
    .filter(([, p]) => p !== null)
    .map(([k, p]) => `${label(k)} ab ${p} €`)
    .join(', ');

const zeilen = [
  '# Phone Doctor – Reparaturwerkstatt in Frankfurt am Main',
  '',
  `> Reparaturwerkstatt für Handys, iPhones, Samsung Galaxy, Tablets und iPads, MacBooks und Laptops, iMacs und PCs, Spielkonsolen (PlayStation, Nintendo Switch, Xbox, Steam Deck) und Controller sowie Smartwatches aller Marken in Frankfurt am Main (${CONTACT_CONFIG.address}, Bergen-Enkheim, gegenüber dem Hessen-Center). Display-Tausch, Akku-Tausch, Ladebuchse, Rückglas, Kamera, HDMI-Buchse, Lüfter-Reinigung, Stick-Drift, SSD-Einbau, Windows-Neuinstallation, Datenübertragung, Wasserschaden und Datenrettung – ohne Termin, Handy-Reparaturen oft am selben Tag.`,
  '',
  '## Kontakt und Öffnungszeiten',
  '',
  `- Adresse: ${CONTACT_CONFIG.address}`,
  ...CONTACT_CONFIG.openingHours.map((oh) => `- ${oh.label}: ${oh.time}`),
  `- Telefon: ${telefon(CONTACT_CONFIG.phone)}`,
  `- Mobil und WhatsApp: ${telefon(CONTACT_CONFIG.mobilePhone)}`,
  `- E-Mail: ${CONTACT_CONFIG.email}`,
  '- Google Maps: https://maps.google.com/?cid=3590818545737842092',
  '- Kostenvoranschläge für Handyversicherungen',
  '- Spezialisiert auf Datenrettung, Wasserschaden-Reparatur und Platinen-Reparatur: Mikrolöten und Arbeiten auf Chip-Ebene, auch bei Geräten, die nicht mehr angehen',
  '- Datenrettung seit über 10 Jahren, mehr als 1.000 erfolgreiche Datenrettungen: Handys (iPhone, Samsung, Android), iPads und Tablets, Notebooks, MacBooks und iMacs – z. B. im Boot-Loop, nach einem Update oder nach Wasserschaden komplett tot',
  '- Diagnose: Handy 30 €, Tablet/iPad und Notebook/MacBook 49 €. Können keine Daten gerettet werden, wird nur die Diagnose berechnet',
  '- Für jedes Gerät auch ohne Festpreis: Datenrettung, Wasserschaden, Platine/Mikrolöten, Software-Probleme, Kamera, Lautsprecher, Mikrofon und Tasten – Preis nach dem Anschauen des Geräts, einfach ohne Termin vorbeikommen',
  '- Garantie: 6 Monate auf jede Reparatur (Ersatzteil und Arbeit), außer bei Wasserschäden; die gesetzliche Gewährleistung bleibt unberührt',
  '- Daten: Das Gerät wird nicht zurückgesetzt, die Daten bleiben in der Regel erhalten',
  '',
  '## Reparaturen nach Gerät',
  '',
  ...REPARATUR_SEITEN.map((s) => {
    const preise = abText(modelleFuer(s), s.probleme.map((p) => p.kategorie));
    return `- [${s.kurzname}](${url(`/reparatur/${s.slug}`)}): ${s.marken}${preise ? ` Preise: ${preise}.` : ''}`;
  }),
  '',
  '## Weitere Seiten',
  '',
  `- [Preisrechner und Preisliste](${url('/preise')}): Modell wählen, Schaden beschreiben, voraussichtlichen Preis sehen`,
  `- [Häufige Fragen](${url('/faq')})`,
  `- [Kontakt](${url('/kontakt')})`,
  `- [Anfahrt](${url('/anfahrt')}): direkt gegenüber dem Hessen-Center (nicht im Einkaufszentrum), U7 Haltestelle Hessen-Center`,
  `- [Über uns](${url('/ueber-uns')})`,
  `- [Impressum](${url('/impressum')}) · [AGB](${url('/agb')}) · [Datenschutz](${url('/datenschutz')})`,
  '',
  '## Anfahrt aus der Umgebung',
  '',
  'Phone Doctor hat nur eine Werkstatt (Borsigallee 37, Frankfurt-Bergen-Enkheim) – keine Filialen in anderen Orten. Diese Seiten beschreiben den Weg dorthin:',
  '',
  ...REGIONEN.map((r) => `- [${r.ort}](${url(`/${r.slug}`)}): ${r.wege.map((w) => `ab ${w.von} (${w.mittel === 'auto' ? 'Auto' : 'Bus/Bahn'}) ${w.text}`).join('; ')}`),
  '',
  MESSUNG,
  '',
  '## Reparaturpreise nach Modell',
  '',
  'Unverbindliche Richtpreise (Stand Dezember 2026), je nach Ersatzteil-Qualität.',
  '',
  ...PRICE_DATA.map((m) => {
    const teile = ['display', 'glas', 'akku', 'ladebuchse', 'backcover', 'tastatur', 'hdmi', 'luefter', 'stickdrift']
      .map((k) => [k, abPreis(m.repairs[k])])
      .filter(([, p]) => p !== null)
      .map(([k, p]) => `${label(k)} ab ${p} €`);
    return `- [${anzeigeName(m)}](${url(`/preise/${modellSlug(m)}`)}): ${teile.join(', ') || 'Preis nach kurzer Prüfung'}`;
  }),
  '',
  '## Reparatur-Seiten je Modell',
  '',
  'Eigene Seite je Modell und Reparatur, mit Preis (falls vorhanden), Ablauf und häufigen Fragen.',
  '',
  ...PRICE_DATA.filter((m) => detailReparaturenFuer(m).some((r) => istIndexiert(m, r))).map(
    (m) =>
      `- ${anzeigeName(m)}: ${detailReparaturenFuer(m)
        .filter((r) => istIndexiert(m, r))
        .map((r) => `[${r.label}](${url(detailPfad(m, r))})`)
        .join(', ')}`,
  ),
  '',
];
writeFileSync(resolve(root, 'src/llms.txt'), zeilen.join('\n'));

// --- generated/: Markdown je Seite (Auslieferung bei "Accept: text/markdown", siehe src/.htaccess) und preise.json ---
const gen = resolve(root, 'generated');
rmSync(gen, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); // macOS-Finder legt hier gern .DS_Store an
const schreibeMd = (pfad, inhalt) => {
  const ordner = resolve(gen, `.${pfad}`);
  mkdirSync(ordner, { recursive: true });
  writeFileSync(resolve(ordner, 'index.md'), inhalt.join('\n') + '\n');
};
const qualitaet = (q) => (!q ? 'Austausch / Reparatur' : q === 'ab' ? 'Preis ab' : q);
const kontaktMd = [
  '## Kontakt',
  '',
  `- Phone Doctor, ${CONTACT_CONFIG.address} (Bergen-Enkheim, gegenüber dem Hessen-Center)`,
  ...CONTACT_CONFIG.openingHours.map((oh) => `- ${oh.label}: ${oh.time}`),
  `- Telefon ${telefon(CONTACT_CONFIG.phone)}, WhatsApp ${telefon(CONTACT_CONFIG.mobilePhone)}, E-Mail ${CONTACT_CONFIG.email}`,
];

schreibeMd('/', zeilen);

schreibeMd('/preise', [
  '# Reparatur-Preise – Phone Doctor, Frankfurt am Main',
  '',
  'Unverbindliche Richtpreise (Stand November 2026), je nach Ersatzteil-Qualität. Preisrechner: ' + url('/preise'),
  '',
  ...zeilen.slice(zeilen.indexOf('## Reparaturpreise nach Modell') + 4),
  '',
  ...kontaktMd,
]);

for (const s of REPARATUR_SEITEN) {
  const modelle = modelleFuer(s);
  schreibeMd(`/reparatur/${s.slug}`, [
    `# ${s.h1}`,
    '',
    ...s.intro.flatMap((a) => [a, '']),
    s.marken,
    '',
    s.ohnePreise ? '## Dabei helfen wir dir' : '## Häufige Schäden und Preise',
    '',
    ...s.probleme.map((p) => {
      if (s.ohnePreise) return `- **${p.titel}:** ${p.text}`;
      const ab = abPreisProblem(modelle, p);
      return `- **${p.titel}** (${ab !== null ? `ab ${ab} €` : 'Preis auf Anfrage'}): ${p.text}`;
    }),
    ...(s.preisTabelle
      ? [
          '',
          `## ${s.preisTabelle.titel}`,
          '',
          s.preisTabelle.einleitung,
          '',
          ...tabellenModelle(s.preisTabelle).map((m) => {
            const zellen = s.preisTabelle.kategorien
              .map((k) => {
                const ab = abPreis(m.repairs[k]);
                const d = detailReparaturenFuer(m).find((r) => r.id === k);
                return ab === null ? null : `${label(k)} ab ${ab} €${d ? ` (${url(detailPfad(m, d))})` : ''}`;
              })
              .filter(Boolean);
            return `- [${anzeigeName(m)}](${url(`/preise/${modellSlug(m)}`)}): ${zellen.join(', ') || 'Preis auf Anfrage'}`;
          }),
        ]
      : []),
    ...(s.abschnitte ?? []).flatMap((a) => ['', `## ${a.titel}`, '', ...a.absaetze.flatMap((x) => [x, ''])]),
    ...(s.ohnePreise ? ['', 'Den Preis nennen wir nach dem Anschauen des Geräts – einfach ohne Termin vorbeikommen oder per WhatsApp fragen.'] : []),
    '',
    '## Häufige Fragen',
    '',
    ...s.faqs.flatMap((f) => [`### ${f.frage}`, '', f.antwort, '']),
    ...(modelle.length && !s.ohneModellliste
      ? ['## Preise nach Modell', '', ...modelle.map((m) => `- [${anzeigeName(m)}](${url(`/preise/${modellSlug(m)}`)})`), '']
      : []),
    ...kontaktMd,
  ]);
}

for (const m of PRICE_DATA) {
  const name = anzeigeName(m);
  schreibeMd(`/preise/${modellSlug(m)}`, [
    `# ${name} Reparatur in Frankfurt – Preise`,
    '',
    `Reparaturpreise von Phone Doctor in Frankfurt für ${name}. Unverbindliche Richtpreise (Stand Dezember 2026). 6 Monate Garantie auf jede Reparatur (außer Wasserschaden), ohne Termin${['handy', 'tablet'].includes(geraeteTyp(m)) ? ' – Display- und Akku-Tausch meist in 30 bis 90 Minuten' : ''}.`,
    '',
    ...Object.entries(m.repairs)
      .filter(([, eintraege]) => eintraege.length)
      .flatMap(([k, eintraege]) => {
        const d = detailReparaturenFuer(m).find((r) => r.id === k);
        return [
          `## ${label(k)}`,
          '',
          ...eintraege.map((e) => `- ${qualitaet(e.q)}: ${e.q === 'ab' ? 'ab' : 'ca.'} ${e.p} €`),
          ...(d ? [`- Details: ${url(detailPfad(m, d))}`] : []),
          '',
        ];
      }),
    ...(ohnePreisFuer(m).length
      ? [
          '## Weitere Reparaturen (Preis nach kurzer Prüfung)',
          '',
          ...ohnePreisFuer(m).map((id) => {
            const d = DETAIL_REPARATUREN.find((r) => r.id === id);
            return `- [${d.label}](${url(detailPfad(m, d))})`;
          }),
          '',
        ]
      : []),
    ...(weitereReparaturenFuer(m).length
      ? [
          `## Weitere Reparaturen für ${name} (Preis auf Anfrage)`,
          '',
          ...weitereReparaturenFuer(m).map((w) => `- **${w.label}:** ${w.text}`),
          '',
          'Den Preis nennen wir nach dem Anschauen des Geräts – einfach ohne Termin vorbeikommen oder per WhatsApp fragen.',
          '',
        ]
      : []),
    ...kontaktMd,
  ]);
}

for (const m of PRICE_DATA) {
  for (const r of detailReparaturenFuer(m)) {
    const k = detailKontext(m, r);
    const inhalt = detailInhalt(k);
    schreibeMd(detailPfad(m, r), [
      `# ${k.name} ${r.label} in Frankfurt`,
      '',
      ...inhalt.intro.flatMap((a) => [a, '']),
      '## Preis',
      '',
      ...(k.eintraege.length
        ? k.eintraege.map((e) => `- ${qualitaetLabel(e.q)}: ${e.q === 'ab' ? 'ab' : 'ca.'} ${e.p} €`)
        : ['- Preis nach kurzer Prüfung – wir nennen ihn dir, bevor wir anfangen.']),
      '',
      `## ${inhalt.anzeichenTitel}`,
      '',
      ...inhalt.anzeichen.map((a) => `- ${a}`),
      '',
      '## Ablauf',
      '',
      ...inhalt.ablauf.map((a, i) => `${i + 1}. ${a}`),
      '',
      '## Häufige Fragen',
      '',
      ...inhalt.faqs.flatMap((f) => [`### ${f.frage}`, '', f.antwort, '']),
      `Alle Reparaturen für ${k.sp.das} ${k.name}: ${url(`/preise/${modellSlug(m)}`)}`,
      '',
      ...kontaktMd,
    ]);
  }
}

schreibeMd('/faq', [
  '# Häufige Fragen zur Handy-Reparatur in Frankfurt',
  '',
  ...FAQS.flatMap((f) => [`## ${f.frage}`, '', f.antwort, '']),
  ...kontaktMd,
]);

for (const r of REGIONEN) {
  schreibeMd(`/${r.slug}`, [
    `# Handy-Reparatur für ${r.ort}`,
    '',
    r.intro,
    '',
    `Unsere einzige Werkstatt: ${CONTACT_CONFIG.address} (Bergen-Enkheim, gegenüber dem Hessen-Center). Entfernung ${r.aus}: ${r.luftlinie}.`,
    '',
    `## So kommst du ${r.aus} zu uns`,
    '',
    ...r.wege.map((w) => `- ${w.mittel === 'auto' ? 'Mit dem Auto' : 'Mit Bus und Bahn'} ab ${w.von}: ${w.text}`),
    '',
    MESSUNG,
    '',
    ...kontaktMd,
  ]);
}

schreibeMd('/kontakt', ['# Kontakt – Phone Doctor, Frankfurt am Main', '', ...kontaktMd.slice(2)]);

schreibeMd('/anfahrt', [
  '# Anfahrt zu Phone Doctor – gegenüber dem Hessen-Center',
  '',
  ANFAHRT_LAGE,
  '',
  ...ANFAHRT_WEGE.map((w) => `- **${w.titel}:** ${w.text}`),
  '',
  `Kurzer Weg aus ${STADTTEILE.join(', ')} sowie aus ${UMLAND.join(', ')}.`,
  '',
  ...kontaktMd,
]);

writeFileSync(
  resolve(gen, 'preise.json'),
  JSON.stringify(
    PRICE_DATA.map((m) => ({
      modell: anzeigeName(m),
      url: url(`/preise/${modellSlug(m)}`),
      reparaturen: Object.entries(m.repairs).filter(([, e]) => e.length).map(([k, eintraege]) => ({
        reparatur: label(k),
        preise: eintraege.map((e) => ({ qualitaet: qualitaet(e.q), euro: e.p })),
      })),
    })),
  ),
);

console.log(`SEO-Dateien erzeugt: ${sitemapEintraege.length} Sitemap-Einträge, ${reparaturPfade.length + modellPfade.length + detailPfade.length} Prerender-Routen (davon ${detailPfade.length} Reparatur-Detailseiten, ${indexDetailPfade.length} indexierbar).`);

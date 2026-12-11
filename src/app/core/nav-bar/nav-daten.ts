// Daten für das Marken-Menü oben (Apple / Samsung / Andere Marken → Gerätetyp → Modell → Reparaturen).
// Wird erst beim Öffnen des Menüs nachgeladen (dynamic import), damit die Preisliste nicht in jede Seite muss.
import { DeviceModel, PRICE_DATA } from '../../pages/preise/price-data';
import { GeraeteTyp, abPreis, anzeigeName, geraeteTyp, modellSlug } from '../../pages/preise/geraete';
import { KATEGORIEN } from '../../pages/preise/reparatur-kategorien';
import { DETAIL_REPARATUREN, detailPfad, detailReparaturenFuer, iphoneGeneration } from '../../pages/reparatur-detail/detail-seiten';

export interface NavReparatur {
  label: string;
  link: string;
  ab: number | null;
}

export interface NavModell {
  name: string;
  kurz: string; // ohne Markenname, für die Liste
  slug: string;
  suche: string;
  modell: DeviceModel;
}

export interface NavGruppe {
  titel: string | null;
  modelle: NavModell[];
}

export interface NavKategorie {
  id: string;
  label: string;
  gruppen: NavGruppe[];
}

export interface NavMarke {
  id: string;
  label: string;
  kategorien: NavKategorie[];
}

const collator = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });

function navModell(m: DeviceModel): NavModell {
  const name = anzeigeName(m);
  const kurz = name.replace(/^Samsung Galaxy /, 'Galaxy ').replace(/^Google /, '').replace(/^(Xiaomi|Huawei|Sony|Microsoft) /, '');
  return { name, kurz, slug: modellSlug(m), suche: name.toLowerCase(), modell: m };
}

function erstesZahl(text: string): number {
  const z = text.match(/\d+/);
  return z ? Number(z[0]) : 0;
}

/** Neueste zuerst: nach Modellnummer absteigend, bei gleicher Nummer alphabetisch. */
function neuesteZuerst(a: NavModell, b: NavModell, ohne: RegExp): number {
  const za = erstesZahl(a.name.replace(ohne, ''));
  const zb = erstesZahl(b.name.replace(ohne, ''));
  return zb - za || collator.compare(a.name, b.name);
}

function iphoneVariante(n: string): number {
  if (/Pro Max/.test(n)) return 0;
  if (/Pro/.test(n)) return 1;
  if (/Air/.test(n)) return 2;
  if (/Plus|XS Max/.test(n)) return 3;
  if (/Mini/i.test(n)) return 5;
  if (/\d+e$/.test(n)) return 6;
  return 4;
}

/** „s“-Modelle (6s, XS, XR) sind neuer als das gleichnamige Modell ohne „s“. */
function iphoneSortGen(x: NavModell): number {
  return (iphoneGeneration(x.modell) ?? 0) + (/\d+s\b|X[SR]/i.test(x.name) ? 0.5 : 0);
}

function iphones(modelle: DeviceModel[]): NavGruppe[] {
  const alle = modelle.map(navModell);
  const se = alle.filter((x) => /iPhone SE/.test(x.name)).sort((a, b) => collator.compare(b.name, a.name));
  const rest = alle
    .filter((x) => !/iPhone SE/.test(x.name))
    .sort(
      (a, b) =>
        iphoneSortGen(b) - iphoneSortGen(a) ||
        iphoneVariante(a.name) - iphoneVariante(b.name) ||
        collator.compare(a.name, b.name),
    );
  return [
    { titel: null, modelle: rest },
    { titel: 'iPhone SE', modelle: se },
  ];
}

/** Modelle nach Serien gruppieren (Reihenfolge der Muster = Reihenfolge der Gruppen). */
function nachSerien(modelle: DeviceModel[], serien: [string, RegExp, ('neu' | 'abc')?][], sortierung: 'neu' | 'abc', ohne: RegExp): NavGruppe[] {
  const alle = modelle.map(navModell);
  const gruppen: NavGruppe[] = [];
  const vergeben = new Set<NavModell>();
  const art = new Map<NavGruppe, 'neu' | 'abc'>();
  for (const [titel, muster, eigene] of serien) {
    const treffer = alle.filter((x) => !vergeben.has(x) && muster.test(x.name));
    treffer.forEach((x) => vergeben.add(x));
    if (treffer.length) {
      const g = { titel, modelle: treffer };
      gruppen.push(g);
      art.set(g, eigene ?? sortierung);
    }
  }
  const rest = alle.filter((x) => !vergeben.has(x));
  if (rest.length) gruppen.push({ titel: gruppen.length ? 'Weitere' : null, modelle: rest });
  for (const g of gruppen) {
    const neu = (art.get(g) ?? sortierung) === 'neu';
    g.modelle.sort((a, b) => (neu ? neuesteZuerst(a, b, ohne) : collator.compare(a.name, b.name)));
  }
  return gruppen;
}

function filter(brand: string | string[], typ: GeraeteTyp | GeraeteTyp[]): DeviceModel[] {
  const marken = Array.isArray(brand) ? brand : [brand];
  const typen = Array.isArray(typ) ? typ : [typ];
  return PRICE_DATA.filter((m) => marken.includes(m.brand) && typen.includes(geraeteTyp(m)));
}

function kategorie(id: string, label: string, gruppen: NavGruppe[]): NavKategorie | null {
  return gruppen.some((g) => g.modelle.length) ? { id, label, gruppen: gruppen.filter((g) => g.modelle.length) } : null;
}

function marke(id: string, label: string, kategorien: (NavKategorie | null)[]): NavMarke {
  return { id, label, kategorien: kategorien.filter((k): k is NavKategorie => !!k) };
}

export const NAV_MARKEN: NavMarke[] = [
  marke('apple', 'Apple', [
    kategorie('iphone', 'iPhone', iphones(filter('Apple', 'handy'))),
    kategorie(
      'ipad',
      'iPad',
      nachSerien(
        filter('Apple', 'tablet'),
        [
          ['iPad Pro', /iPad Pro/i],
          ['iPad Air', /iPad Air/i],
          ['iPad mini', /iPad Mini/i],
          ['iPad', /iPad/i],
        ],
        'abc',
        /^$/,
      ),
    ),
    kategorie(
      'macbook',
      'MacBook',
      nachSerien(
        filter('Apple', 'mac'),
        [
          ['MacBook Pro', /MacBook Pro/i],
          ['MacBook Air', /MacBook Air/i],
        ],
        'abc',
        /^$/,
      ),
    ),
    kategorie('imac', 'iMac', nachSerien(filter('Apple', 'pc'), [], 'abc', /^$/)),
    kategorie('watch', 'Apple Watch', nachSerien(filter('Apple', 'smartwatch'), [], 'abc', /^$/)),
  ]),
  marke('samsung', 'Samsung', [
    kategorie(
      'galaxy',
      'Galaxy Handys',
      nachSerien(
        filter('Samsung', 'handy'),
        [
          ['Galaxy S', /Galaxy S\d/],
          ['Galaxy Z Fold & Flip', /Z (Fold|Flip)/],
          ['Galaxy A', /Galaxy A\d/, 'abc'],
          ['Galaxy Note', /Galaxy Note/],
          ['Galaxy M', /Galaxy M\d/],
          ['Galaxy J', /Galaxy J\d/, 'abc'],
        ],
        'neu',
        /^.*?Galaxy (?:Samsung )?[A-Z]+\s?(?=\d)/,
      ),
    ),
    kategorie(
      'tab',
      'Galaxy Tab',
      nachSerien(
        filter('Samsung', 'tablet'),
        [
          ['Galaxy Tab S', /Tab S\d/],
          ['Galaxy Tab A', /Tab A/],
          ['Galaxy Tab Active', /Tab Active/],
        ],
        'neu',
        /^.*?Tab (?:S|A|Active)\s?/,
      ),
    ),
    kategorie('galaxybook', 'Galaxy Book', nachSerien(filter('Samsung', 'notebook'), [], 'abc', /^$/)),
  ]),
  marke('konsolen', 'Konsolen', [
    kategorie(
      'playstation',
      'PlayStation',
      nachSerien(filter('PlayStation', 'konsole'), [['PlayStation 5', /PlayStation 5/], ['PlayStation 4', /PlayStation 4/]], 'abc', /^$/),
    ),
    kategorie('nintendo', 'Nintendo Switch', nachSerien(filter('Nintendo', 'konsole'), [], 'abc', /^$/)),
    kategorie('xbox', 'Xbox', nachSerien(filter('Xbox', 'konsole'), [['Xbox Series', /Series/], ['Xbox One', /One/]], 'abc', /^$/)),
    kategorie('steamdeck', 'Steam Deck', nachSerien(filter('Valve', 'konsole'), [], 'abc', /^$/)),
    kategorie(
      'controller',
      'Controller & Joy-Con',
      nachSerien(
        filter(['PlayStation', 'Nintendo', 'Xbox'], 'controller'),
        [
          ['PlayStation', /PlayStation/],
          ['Nintendo', /Nintendo/],
          ['Xbox', /Xbox/],
        ],
        'abc',
        /^$/,
      ),
    ),
  ]),
  marke('computer', 'Laptop & PC', [
    kategorie('laptops', 'Laptops', nachSerien(PRICE_DATA.filter((m) => geraeteTyp(m) === 'notebook'), [['Microsoft Surface', /Surface/]], 'abc', /^$/)),
    kategorie(
      'macbook2',
      'MacBook',
      nachSerien(
        filter('Apple', 'mac'),
        [
          ['MacBook Pro', /MacBook Pro/i],
          ['MacBook Air', /MacBook Air/i],
        ],
        'abc',
        /^$/,
      ),
    ),
    kategorie('pc', 'PC', nachSerien(PRICE_DATA.filter((m) => geraeteTyp(m) === 'pc' && m.brand !== 'Apple'), [], 'abc', /^$/)),
    kategorie('imac2', 'iMac', nachSerien(filter('Apple', 'pc'), [], 'abc', /^$/)),
  ]),
  marke('andere', 'Andere Marken', [
    kategorie('pixel', 'Google Pixel', nachSerien(filter('Google', 'handy'), [], 'neu', /^$/)),
    kategorie(
      'xiaomi',
      'Xiaomi',
      nachSerien(
        filter('Xiaomi', 'handy'),
        [
          ['Xiaomi', /^Xiaomi (Mi )?\d/],
          ['Redmi', /Redmi/],
          ['POCO', /POCO/],
        ],
        'neu',
        /^Xiaomi (Mi |Redmi (Note )?|POCO [A-Z])?/,
      ),
    ),
    kategorie(
      'huawei',
      'Huawei',
      nachSerien(
        filter('Huawei', ['handy', 'tablet']),
        [
          ['Mate', /Mate \d/],
          ['P-Serie', /Huawei P\d/],
        ],
        'neu',
        /^Huawei (Mate |P|Nova )?/,
      ),
    ),
    kategorie('sony', 'Sony Xperia', nachSerien(filter('Sony', 'handy'), [], 'abc', /^$/)),
    kategorie(
      'surface',
      'Microsoft Surface',
      nachSerien(
        filter('Microsoft', ['tablet', 'notebook']),
        [
          ['Surface Pro', /Surface Pro/],
          ['Surface Go', /Surface Go/],
          ['Surface Laptop', /Surface Laptop/],
          ['Surface Book', /Surface Book/],
        ],
        'abc',
        /^$/,
      ),
    ),
  ]),
];

/** Alle Reparaturen eines Modells – mit eigener Seite, sonst Link zur Modellseite. */
export function reparaturenFuer(m: DeviceModel): NavReparatur[] {
  const details = detailReparaturenFuer(m);
  const modellLink = `/preise/${modellSlug(m)}`;
  const ergebnis: NavReparatur[] = details.map((r) => ({ label: r.label, link: detailPfad(m, r), ab: abPreis(m.repairs[r.id]) }));
  const vorhanden = new Set(details.map((r) => r.id));
  for (const k of KATEGORIEN) {
    if (vorhanden.has(k.id) || !m.repairs[k.id]?.length) continue;
    const label = DETAIL_REPARATUREN.find((r) => r.id === k.id)?.label ?? k.label;
    ergebnis.push({ label, link: modellLink, ab: abPreis(m.repairs[k.id]) });
  }
  return ergebnis;
}

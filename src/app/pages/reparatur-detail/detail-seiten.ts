// Eigene Seite je Modell und Reparatur, z. B. /preise/iphone-13-pro/akku-tausch/.
// Auch von scripts/generate-seo-files.mjs (Sitemap, Prerender-Routen, Markdown) genutzt.
import { DeviceModel, PRICE_DATA, PriceEntry } from '../preise/price-data';
import { GeraeteTyp, Sprache, abPreis, anzeigeName, geraeteTyp, modellSlug, sprache } from '../preise/geraete';

export interface DetailReparatur {
  id: string; // Kategorie-ID aus der Preisliste
  slug: string; // Adresse unter /preise/<modell>/
  label: string; // Substantiv für Überschriften, z. B. „Akku-Tausch“
  artikel: 'der' | 'die';
  verb: string; // z. B. „den Akku tauschen“ – für „Wo kann ich … lassen?“
}

export const DETAIL_REPARATUREN: DetailReparatur[] = [
  { id: 'display', slug: 'display-tausch', label: 'Display-Tausch', artikel: 'der', verb: 'das Display tauschen' },
  { id: 'glas', slug: 'glas-tausch', label: 'Glas-Tausch', artikel: 'der', verb: 'das Glas tauschen' },
  { id: 'akku', slug: 'akku-tausch', label: 'Akku-Tausch', artikel: 'der', verb: 'den Akku tauschen' },
  { id: 'ladebuchse', slug: 'ladebuchse-reparatur', label: 'Ladebuchse-Reparatur', artikel: 'die', verb: 'die Ladebuchse reparieren' },
  { id: 'backcover', slug: 'rueckseite-tausch', label: 'Rückseite-Tausch', artikel: 'der', verb: 'die Rückseite tauschen' },
  { id: 'kameraglas', slug: 'kameraglas-tausch', label: 'Kameraglas-Tausch', artikel: 'der', verb: 'das Kameraglas tauschen' },
  { id: 'kamera', slug: 'kamera-tausch', label: 'Kamera-Tausch', artikel: 'der', verb: 'die Kamera tauschen' },
  { id: 'hoermuschel', slug: 'hoermuschel-tausch', label: 'Hörmuschel-Tausch', artikel: 'der', verb: 'die Hörmuschel tauschen' },
  { id: 'lautsprecher', slug: 'lautsprecher-tausch', label: 'Lautsprecher-Tausch', artikel: 'der', verb: 'den Lautsprecher tauschen' },
  { id: 'staubnetz', slug: 'lautsprecher-reinigung', label: 'Lautsprecher-Reinigung', artikel: 'die', verb: 'den Lautsprecher reinigen' },
  { id: 'mikrofon', slug: 'mikrofon-tausch', label: 'Mikrofon-Tausch', artikel: 'der', verb: 'das Mikrofon tauschen' },
  { id: 'sim', slug: 'sim-kartenleser-tausch', label: 'SIM-Kartenleser-Tausch', artikel: 'der', verb: 'den SIM-Kartenleser tauschen' },
  { id: 'kopfhoererbuchse', slug: 'kopfhoererbuchse-tausch', label: 'Kopfhörerbuchse-Tausch', artikel: 'der', verb: 'die Kopfhörerbuchse tauschen' },
  { id: 'tastatur', slug: 'tastatur-tausch', label: 'Tastatur-Tausch', artikel: 'der', verb: 'die Tastatur tauschen' },
  { id: 'datenrettung', slug: 'datenrettung', label: 'Datenrettung', artikel: 'die', verb: 'Daten retten' },
  { id: 'wasserschaden', slug: 'wasserschaden-reparatur', label: 'Wasserschaden-Reparatur', artikel: 'die', verb: 'einen Wasserschaden reparieren' },
  { id: 'komplett', slug: 'komplett-tausch', label: 'Komplett-Tausch', artikel: 'der', verb: 'komplett tauschen' },
  // Konsolen, Controller, Notebooks, iMac und PC
  { id: 'hdmi', slug: 'hdmi-buchse-reparatur', label: 'HDMI-Buchse-Reparatur', artikel: 'die', verb: 'die HDMI-Buchse reparieren' },
  { id: 'luefter', slug: 'luefter-reinigung', label: 'Lüfter-Reinigung', artikel: 'die', verb: 'den Lüfter reinigen' },
  { id: 'waermeleitpaste', slug: 'waermeleitpaste-erneuern', label: 'Wärmeleitpaste-Erneuerung', artikel: 'die', verb: 'die Wärmeleitpaste erneuern' },
  { id: 'laufwerk', slug: 'laufwerk-reparatur', label: 'Laufwerk-Reparatur', artikel: 'die', verb: 'das Laufwerk reparieren' },
  { id: 'netzteil', slug: 'netzteil-reparatur', label: 'Netzteil-Reparatur', artikel: 'die', verb: 'das Netzteil reparieren' },
  { id: 'stickdrift', slug: 'stick-drift-reparatur', label: 'Stick-Drift-Reparatur', artikel: 'die', verb: 'den Stick-Drift reparieren' },
  { id: 'tasten', slug: 'tasten-reparatur', label: 'Tasten-Reparatur', artikel: 'die', verb: 'die Tasten reparieren' },
  { id: 'scharnier', slug: 'scharnier-reparatur', label: 'Scharnier-Reparatur', artikel: 'die', verb: 'das Scharnier reparieren' },
  { id: 'ssd', slug: 'ssd-einbau', label: 'SSD-Einbau', artikel: 'der', verb: 'eine SSD einbauen' },
  { id: 'ram', slug: 'ram-aufruestung', label: 'RAM-Aufrüstung', artikel: 'die', verb: 'den Arbeitsspeicher aufrüsten' },
  { id: 'grafikkarte', slug: 'grafikkarte-einbau', label: 'Grafikkarten-Einbau', artikel: 'der', verb: 'die Grafikkarte tauschen' },
  { id: 'windows', slug: 'windows-neuinstallation', label: 'Windows-Neuinstallation', artikel: 'die', verb: 'Windows neu installieren' },
  { id: 'macos', slug: 'macos-neuinstallation', label: 'macOS-Neuinstallation', artikel: 'die', verb: 'macOS neu installieren' },
  { id: 'datenuebertragung', slug: 'datenuebertragung', label: 'Datenübertragung', artikel: 'die', verb: 'Daten übertragen' },
];

/** Reparaturen ohne Festpreis, die wir je Gerätetyp anbieten, wenn das Modell keine eigene Liste hat. */
const STANDARD_OHNE_PREIS: Partial<Record<GeraeteTyp, string[]>> = {
  notebook: ['display', 'akku', 'tastatur', 'ladebuchse', 'scharnier', 'luefter', 'ssd', 'ram', 'windows', 'datenuebertragung', 'wasserschaden', 'datenrettung'],
  mac: ['display', 'akku', 'tastatur', 'ladebuchse', 'macos', 'datenuebertragung', 'wasserschaden', 'datenrettung'],
};

/** Angebotene Reparaturen ohne Festpreis (ohne die, für die es einen Preis gibt). */
export function ohnePreisFuer(m: DeviceModel): string[] {
  const liste = m.ohnePreis ?? STANDARD_OHNE_PREIS[geraeteTyp(m)] ?? [];
  return liste.filter((id) => !m.repairs[id]?.length);
}

/** iPhone, iPad, Samsung-Handys und -Tablets sowie alle Notebooks, MacBooks, iMacs, PCs, Konsolen und Controller. */
export function hatDetailseiten(m: DeviceModel): boolean {
  const typ = geraeteTyp(m);
  if (typ === 'mac' || typ === 'notebook' || typ === 'pc' || typ === 'konsole' || typ === 'controller') return true;
  if (m.brand === 'Apple' || m.brand === 'Samsung') return typ === 'handy' || typ === 'tablet';
  return false;
}

export function detailReparaturenFuer(m: DeviceModel): DetailReparatur[] {
  if (!hatDetailseiten(m)) return [];
  const ohne = ohnePreisFuer(m);
  return DETAIL_REPARATUREN.filter((r) => m.repairs[r.id]?.length || ohne.includes(r.id));
}

export function detailPfad(m: DeviceModel, r: DetailReparatur): string {
  return `/preise/${modellSlug(m)}/${r.slug}`;
}

export function alleDetailPfade(): string[] {
  return PRICE_DATA.flatMap((m) => detailReparaturenFuer(m).map((r) => detailPfad(m, r)));
}

export function findeDetail(m: DeviceModel, slug: string): DetailReparatur | undefined {
  return detailReparaturenFuer(m).find((r) => r.slug === slug);
}

// --- Gerätemerkmale für passende Texte ---

/** Generation eines iPhones als Zahl (iPhone X/XS/XR = 10, SE 2020/3. Gen = 11, Air = 17), sonst null. */
export function iphoneGeneration(m: DeviceModel): number | null {
  if (m.brand !== 'Apple' || geraeteTyp(m) !== 'handy') return null;
  const n = m.name;
  if (/SE 2020|SE \(3/.test(n)) return 11;
  if (/iPhone SE$/.test(n)) return 6;
  if (/iPhone X/.test(n)) return 10;
  if (/iPhone Air/.test(n)) return 17;
  const zahl = n.match(/iPhone (\d+)/);
  return zahl ? Number(zahl[1]) : null;
}

export function istIphoneSe(m: DeviceModel): boolean {
  return /iPhone SE/.test(m.name);
}

export interface DetailKontext {
  modell: DeviceModel;
  name: string;
  typ: GeraeteTyp;
  marke: string;
  /** Gerätewort im Fließtext: iPhone, iPad, MacBook, Handy, Tablet, Konsole, Controller, Laptop, iMac oder PC. */
  geraet: string;
  reparatur: DetailReparatur;
  /** Leer, wenn es für diese Reparatur keinen Festpreis gibt. */
  eintraege: PriceEntry[];
  ab: number | null;
  iphone: number | null;
  /** Artikel und Pronomen passend zum Gerät (das iPhone, die PlayStation, der iMac). */
  sp: Sprache;
}

export function detailKontext(m: DeviceModel, r: DetailReparatur): DetailKontext {
  const typ = geraeteTyp(m);
  const geraet =
    typ === 'konsole'
      ? 'Konsole'
      : typ === 'controller'
        ? 'Controller'
        : typ === 'notebook'
          ? 'Laptop'
          : typ === 'pc'
            ? m.brand === 'Apple'
              ? 'iMac'
              : 'PC'
            : m.brand === 'Apple'
              ? typ === 'handy'
                ? 'iPhone'
                : typ === 'tablet'
                  ? 'iPad'
                  : 'MacBook'
              : typ === 'tablet'
                ? 'Tablet'
                : 'Handy';
  return {
    modell: m,
    name: anzeigeName(m),
    typ,
    marke: m.brand,
    geraet,
    reparatur: r,
    eintraege: m.repairs[r.id] ?? [],
    ab: abPreis(m.repairs[r.id]),
    iphone: iphoneGeneration(m),
    sp: sprache(m),
  };
}

export function qualitaetLabel(q: string): string {
  if (!q) return 'Austausch / Reparatur';
  if (q === 'ab') return 'Preis ab';
  return q;
}

/** „ca. 99 €“ bzw. „Standard-Qualität ca. 129 €, Originalteil ca. 359 €“ */
export function preisText(eintraege: PriceEntry[]): string {
  if (!eintraege.length) return 'Preis nach kurzer Prüfung';
  if (eintraege.length === 1) {
    const e = eintraege[0];
    return `${e.q === 'ab' ? 'ab' : 'ca.'} ${e.p} €`;
  }
  return eintraege.map((e) => `${qualitaetLabel(e.q)} ca. ${e.p} €`).join(', ');
}

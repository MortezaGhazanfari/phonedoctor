// Entscheidet je Reparatur-Detailseite, ob Google sie indexieren soll (Option A aus dem SEO-Audit vom 11.12.2026).
//
// Messung vom 11.12.2026: Bei 1.486 von 2.065 Detailseiten ist – abgesehen von Modellname und Preis – kein
// einziger Satz einzigartig. Ihr eigener Mehrwert ist also der modellspezifische Festpreis. Deshalb gilt:
//   indexieren  = echter Festpreis  UND  Hauptreparatur  UND  (Nachfrage in der Search Console  ODER  aktuelles Modell
//                 ODER  Konsole/Controller)
//   sonst       = „noindex, follow“: Seite bleibt erreichbar (Nutzer, KI, interne Links), fehlt aber in Sitemap und Index.
// Modellseiten (/preise/<modell>/) und alle übrigen Seiten sind davon nicht betroffen und bleiben indexiert.
// Keine URL wird entfernt. Dokumentation: docs/seo/AENDERUNGEN.md
import type { DeviceModel } from '../preise/price-data';
import { geraeteTyp, modellSlug } from '../preise/geraete';
import type { DetailReparatur } from './detail-seiten';

/**
 * Modellseiten mit mindestens 10 Impressionen in der Google Search Console (10.09.–09.12.2026),
 * nur Modelle mit Detailseiten. [Slug, Impressionen]. Bei neuen Daten aktualisieren.
 */
export const GSC_NACHFRAGE: [string, number][] = [
  ['samsung-galaxy-z-flip-5', 540],
  ['iphone-14-pro-max', 371],
  ['samsung-galaxy-z-flip-4', 264],
  ['samsung-galaxy-s20-fe', 234],
  ['iphone-15', 227],
  ['iphone-15-pro-max', 224],
  ['iphone-15-pro', 216],
  ['iphone-13', 198],
  ['samsung-galaxy-s22', 189],
  ['iphone-16-pro-max', 159],
  ['iphone-x', 152],
  ['iphone-12-mini', 127],
  ['iphone-11', 116],
  ['samsung-galaxy-a14-5g-sm-a146', 112],
  ['iphone-14', 103],
  ['iphone-11-pro-max', 102],
  ['iphone-16e', 100],
  ['ipad-10-generation', 90],
  ['samsung-galaxy-tab-s7-fe-sm-t730', 79],
  ['iphone-14-pro', 66],
  ['iphone-16', 56],
  ['samsung-galaxy-z-fold-3', 56],
  ['samsung-galaxy-a50-sm-a505f', 55],
  ['samsung-galaxy-a32-5g-sm-a326', 54],
  ['ipad-air-13-6th-gen-m2', 49],
  ['iphone-12', 47],
  ['iphone-xr', 46],
  ['iphone-16-pro', 43],
  ['macbook-pro-13-retina-2016-2018-a1708', 42],
  ['iphone-7', 40],
  ['iphone-13-pro', 33],
  ['samsung-galaxy-note-8', 30],
  ['iphone-12-pro-max', 30],
  ['samsung-galaxy-s21-fe', 29],
  ['macbook-pro-13-retina-2012-2013-a1425', 29],
  ['iphone-5s', 29],
  ['samsung-galaxy-s10', 28],
  ['iphone-6s', 27],
  ['ipad-air-11-7th-gen-m3', 27],
  ['ipad-air-11-6th-gen-m2', 26],
  ['iphone-se', 26],
  ['samsung-galaxy-s22-ultra', 26],
  ['samsung-galaxy-s23-ultra', 25],
  ['samsung-galaxy-s10-lite', 24],
  ['ipad-9-generation', 23],
  ['samsung-galaxy-s23', 23],
  ['iphone-xs', 23],
  ['iphone-14-plus', 22],
  ['iphone-17e', 21],
  ['samsung-galaxy-s25-plus', 21],
  ['samsung-galaxy-s26-ultra', 21],
  ['samsung-galaxy-s10-plus', 20],
  ['iphone-5', 20],
  ['iphone-15-plus', 19],
  ['ipad-pro-12-9-1-gen-2015-a1584-a1652', 19],
  ['macbook-air-13-3-2012-2015-a1466', 19],
  ['iphone-6', 19],
  ['iphone-13-mini', 18],
  ['galaxy-samsung-z-fold-5', 18],
  ['samsung-galaxy-tab-active-3-sm-t570', 18],
  ['iphone-xs-max', 17],
  ['iphone-se-3-gen', 16],
  ['samsung-galaxy-a8-sm-a530f', 15],
  ['samsung-galaxy-a34-5g-sm-a346', 15],
  ['samsung-galaxy-a33-5g-sm-a336', 15],
  ['samsung-galaxy-s24', 14],
  ['samsung-galaxy-s24-ultra', 14],
  ['ipad-pro-9-7-a1673-a1674-a1675', 14],
  ['samsung-galaxy-s23-plus', 14],
  ['samsung-galaxy-tab-a-10-5-2018-sm-t590', 14],
  ['iphone-se-2020', 14],
  ['iphone-5c', 14],
  ['samsung-galaxy-a27-5g', 13],
  ['iphone-13-pro-max', 13],
  ['samsung-galaxy-tab-a7-sm-t500', 13],
  ['ipad-pro-11-4-gen', 13],
  ['samsung-galaxy-a54-sm-a546', 13],
  ['samsung-galaxy-tab-s8-ultra-sm-900', 13],
  ['samsung-galaxy-s8', 13],
  ['samsung-galaxy-s7-edge', 13],
  ['ipad-pro-12-9-5-gen-a2461-a2462', 12],
  ['samsung-galaxy-s9', 12],
  ['iphone-12-pro', 12],
  ['samsung-galaxy-a20e-sm-a202', 11],
  ['ipad-air-5', 11],
  ['samsung-galaxy-s22-plus', 11],
  ['samsung-galaxy-z-flip-3', 11],
  ['macbook-pro-13-retina-2013-2015-a1502', 11],
  ['galaxy-samsung-z-fold-6', 10],
  ['samsung-galaxy-a55-sm-a556', 10],
  ['samsung-galaxy-a14-4g-sm-a145', 10],
  ['samsung-galaxy-s20', 10],
];

/** Aktuelle Modelle (noch ohne Search-Console-Historie), Stand Dezember 2026. */
const AKTUELL: RegExp[] = [
  /^iphone-1[3-7]/,
  /^iphone-(16e|17e|air|se-3-gen)$/,
  /^samsung-galaxy-s2[3-6]/,
  /^samsung-galaxy-z-(flip|fold)-[5-7]$/,
  /^galaxy-samsung-z-fold-[5-7]$/,
  /^samsung-galaxy-a(1[6-7]|2[5-7]|3[5-6]|5[5-6])-/,
  /^samsung-galaxy-a27-5g$/,
  /^ipad-(10-generation|11th-gen|mini-[67]th-gen|air-1[13]-[67]th-gen-m[23]|pro-1[13]-[57]th-gen-m4)$/,
  /^macbook-(air|pro)-1[3-6]-m[1-4]/,
];

/** Reparaturen mit eigener Suchnachfrage. Seltenere Reparaturen werden über Modell- und Sammelseiten abgedeckt. */
const HAUPTREPARATUREN = [
  'display', 'glas', 'akku', 'ladebuchse', 'backcover', 'kameraglas', 'kamera', 'tastatur',
  'hdmi', 'luefter', 'waermeleitpaste', 'laufwerk', 'netzteil', 'stickdrift',
];

const nachfrage = new Set(GSC_NACHFRAGE.map(([s]) => s));

export interface IndexEntscheidung {
  index: boolean;
  grund: string;
}

export function detailIndexierung(m: DeviceModel, r: DetailReparatur): IndexEntscheidung {
  const slug = modellSlug(m);
  const typ = geraeteTyp(m);
  if (!m.repairs[r.id]?.length) return { index: false, grund: 'kein Festpreis – Inhalt allgemein' };
  if (!HAUPTREPARATUREN.includes(r.id)) return { index: false, grund: 'seltene Reparatur' };
  if (typ === 'konsole' || typ === 'controller') return { index: true, grund: 'Konsole/Controller mit Festpreis' };
  if (nachfrage.has(slug)) return { index: true, grund: 'Nachfrage in der Search Console' };
  if (AKTUELL.some((re) => re.test(slug))) return { index: true, grund: 'aktuelles Modell' };
  return { index: false, grund: 'älteres Modell ohne messbare Nachfrage' };
}

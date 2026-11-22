// Reparaturen ohne Festpreis, die wir für jedes Gerät anbieten. Auf den Modellseiten erscheinen
// nur die Einträge, für die das Modell noch keinen Preis in der Preisliste hat. Keine Preise nennen:
// den Preis sagen wir nach dem Anschauen des Geräts. Auch von scripts/generate-seo-files.mjs genutzt.
import { DeviceModel } from './price-data';
import { GeraeteTyp, geraeteTyp } from './geraete';

export interface WeitereReparatur {
  id: string; // entspricht der Kategorie-ID in der Preisliste, damit bepreiste Reparaturen nicht doppelt erscheinen
  label: string;
  text: string;
  typen: GeraeteTyp[];
  seite?: string; // ausführliche Seite unter /reparatur/
}

const ALLE: GeraeteTyp[] = ['handy', 'tablet', 'mac', 'notebook', 'smartwatch'];
const MOBIL: GeraeteTyp[] = ['handy', 'tablet'];

export const WEITERE_REPARATUREN: WeitereReparatur[] = [
  {
    id: 'datenrettung',
    label: 'Datenrettung',
    text: 'Datenrettung ist eine unserer Spezialitäten: Mit Mikrolöten und Reparaturen auf Chip-Ebene holen wir Fotos, Chats und Dokumente auch von Geräten, die nach Sturz-, Wasser- oder Platinenschaden nicht mehr angehen.',
    typen: ALLE,
    seite: 'datenrettung-frankfurt',
  },
  {
    id: 'wasserschaden',
    label: 'Wasserschaden',
    text: 'Ausschalten, nicht laden und schnell vorbeibringen: Wir reinigen die Platine professionell von Feuchtigkeit und Korrosion und reparieren beschädigte Bauteile per Mikrolöten – so lässt sich das Gerät oft noch retten.',
    typen: ALLE,
    seite: 'wasserschaden-reparatur-frankfurt',
  },
  {
    id: 'display',
    label: 'Display / Bildschirm',
    text: 'Gesprungenes Glas, Streifen, schwarzes Bild oder Touch reagiert nicht – wir tauschen das Display.',
    typen: ALLE,
  },
  {
    id: 'akku',
    label: 'Akku',
    text: 'Gerät ist schnell leer, schaltet sich plötzlich aus oder der Akku ist aufgebläht? Wir setzen einen neuen Akku ein.',
    typen: ALLE,
  },
  {
    id: 'ladebuchse',
    label: 'Ladebuchse',
    text: 'Lädt nur mit Wackeln oder gar nicht mehr? Wir reinigen oder tauschen die Ladebuchse.',
    typen: ['handy', 'tablet', 'mac', 'notebook'],
  },
  {
    id: 'kamera',
    label: 'Kamera',
    text: 'Unscharfe, flackernde oder schwarze Kamera – wir tauschen Kameramodul oder Kameraglas.',
    typen: MOBIL,
  },
  {
    id: 'lautsprecher',
    label: 'Lautsprecher & Hörmuschel',
    text: 'Kein oder nur leiser Ton beim Telefonieren, Klingeln oder bei Musik? Wir reinigen und tauschen Lautsprecher und Hörmuschel.',
    typen: MOBIL,
  },
  {
    id: 'mikrofon',
    label: 'Mikrofon',
    text: 'Dein Gesprächspartner versteht dich nicht? Wir prüfen und tauschen das Mikrofon.',
    typen: MOBIL,
  },
  {
    id: 'tasten',
    label: 'Tasten & Vibration',
    text: 'Power- oder Lautstärketaste klemmt, Vibration fällt aus? Wir reparieren Tasten und Vibrationsmotor.',
    typen: MOBIL,
  },
  {
    id: 'backcover',
    label: 'Rückseite / Gehäuse',
    text: 'Gesprungene Rückseite oder verbogenes Gehäuse – wir tauschen Backcover und Gehäuseteile.',
    typen: ['handy', 'tablet', 'smartwatch'],
  },
  {
    id: 'tastatur',
    label: 'Tastatur & Trackpad',
    text: 'Klemmende oder ausgefallene Tasten, Trackpad reagiert nicht – wir tauschen Tastatur und Trackpad.',
    typen: ['mac', 'notebook'],
  },
  {
    id: 'software',
    label: 'Software & Einrichtung',
    text: 'Gerät hängt im Startbildschirm, Update schlägt fehl oder neues Gerät einrichten und Daten übertragen – wir helfen dir.',
    typen: ALLE,
  },
  {
    id: 'platine',
    label: 'Platine & Mikrolöten',
    text: 'Gerät geht nicht an, startet ständig neu oder hat kein Netz? Solche Platinenfehler beheben wir mit Mikrolöten und Arbeiten auf Chip-Ebene – oft auch dann, wenn andere zum Neukauf raten.',
    typen: ALLE,
    seite: 'platinen-reparatur-frankfurt',
  },
];

/** Bepreiste Kategorien, die einen Eintrag hier abdecken (z. B. „glas“ ersetzt keine Display-Zeile). */
const ABGEDECKT_DURCH: Record<string, string[]> = {
  kamera: ['kamera', 'kameraglas'],
  lautsprecher: ['lautsprecher', 'hoermuschel', 'staubnetz'],
};

export function weitereReparaturenFuer(m: DeviceModel): WeitereReparatur[] {
  const typ = geraeteTyp(m);
  return WEITERE_REPARATUREN.filter((w) => {
    if (!w.typen.includes(typ)) return false;
    const kats = ABGEDECKT_DURCH[w.id] ?? [w.id];
    return !kats.some((k) => m.repairs[k]?.length);
  });
}

import { DeviceModel, PRICE_DATA } from '../preise/price-data';
import { abPreisFuer, geraeteTyp, modellSlug } from '../preise/geraete';
import { QUALITAET_INFO } from '../preise/qualitaeten';

export interface Problem {
  /** Kategorie-ID aus der Preisdatenbank; ohne Preise dort zeigt die Seite „Preis nach Diagnose". */
  kategorie: string;
  titel: string;
  text: string;
  /** Nur diese Modelle für den „ab“-Preis berücksichtigen (z. B. nur iPhones auf der Display-Seite). */
  nur?: (m: DeviceModel) => boolean;
}

export interface Abschnitt {
  titel: string;
  absaetze: string[];
}

/** Preistabelle mit echten Preisen aus price-data.ts; jede Zelle verlinkt die passende Reparatur-Detailseite. */
export interface PreisTabelle {
  titel: string;
  einleitung: string;
  kategorien: string[];
  /** Modell-Slugs in Anzeige-Reihenfolge; unbekannte Slugs werden beim Build als Fehler gemeldet. */
  modelle: string[];
}

export interface Faq {
  frage: string;
  antwort: string;
}

export interface ReparaturSeite {
  slug: string;
  kurzname: string;
  /** Wird in Fließtext eingesetzt: „Wir reparieren dein {geraet}". */
  geraet: string;
  /** Für Preisfragen: „Was kostet ein Display-Tausch {beimGeraet}?" */
  beimGeraet: string;
  titel: string;
  h1: string;
  beschreibung: string;
  intro: string[];
  marken: string;
  probleme: Problem[];
  faqs: Faq[];
  modelle: (m: DeviceModel) => boolean;
  /** Spezialseiten (Datenrettung, Wasserschaden, Platine): keine Preise, Leistungen statt Preisliste. */
  ohnePreise?: boolean;
  /** Zusätzliche Textabschnitte nach den Preisen. */
  abschnitte?: Abschnitt[];
  preisTabelle?: PreisTabelle;
  /** Lange Modellliste ausblenden (Seiten, die modellübergreifend nach Reparatur statt nach Gerät sortiert sind). */
  ohneModellliste?: boolean;
}

export function abPreisProblem(modelle: DeviceModel[], p: Problem): number | null {
  return abPreisFuer(p.nur ? modelle.filter(p.nur) : modelle, p.kategorie);
}

export function tabellenModelle(t: PreisTabelle): DeviceModel[] {
  return t.modelle.map((slug) => {
    const m = PRICE_DATA.find((x) => modellSlug(x) === slug);
    if (!m) throw new Error(`Preistabelle: Modell „${slug}“ nicht in price-data.ts`);
    return m;
  });
}

const istIphone = (m: DeviceModel) => m.brand === 'Apple' && geraeteTyp(m) === 'handy';
const istSamsungHandy = (m: DeviceModel) => m.brand === 'Samsung' && geraeteTyp(m) === 'handy';
const istAndereHandy = (m: DeviceModel) => m.brand !== 'Apple' && m.brand !== 'Samsung' && geraeteTyp(m) === 'handy';
const istTablet = (m: DeviceModel) => geraeteTyp(m) === 'tablet';
const istWatch = (m: DeviceModel) => geraeteTyp(m) === 'smartwatch';

const ABLAUF_ABSCHNITT: Abschnitt = {
  titel: 'So läuft die Reparatur ab',
  absaetze: [
    '1. Komm ohne Termin in die Borsigallee 37 (gegenüber dem Hessen-Center) – oder schick uns vorher per WhatsApp Modell und Schaden, dann prüfen wir, ob das Ersatzteil vorrätig ist.',
    '2. Wir schauen uns dein Gerät an und nennen dir den Preis. Erst mit deiner Zustimmung legen wir los.',
    '3. Display- und Akku-Tausch bei Handys und Tablets dauern mit vorrätigem Teil meist 30 bis 90 Minuten. Muss ein Teil bestellt werden, melden wir uns, sobald dein Gerät fertig ist.',
    '4. Nach der Reparatur testen wir das Gerät. Du bekommst 6 Monate Garantie auf Ersatzteil und Arbeit (außer bei Wasserschäden).',
  ],
};

const QUALITAETEN_ABSCHNITT: Abschnitt = {
  titel: 'Welche Ersatzteil-Qualität passt zu dir?',
  absaetze: [
    'Bei vielen Modellen hast du die Wahl zwischen mehreren Qualitätsstufen. Welche es für dein Gerät gibt, siehst du auf der jeweiligen Modellseite.',
    ...Object.entries(QUALITAET_INFO).map(([stufe, text]) => `${stufe}: ${text}`),
  ],
};

export const ALLGEMEINE_FAQS: Faq[] = [
  {
    frage: 'Brauche ich einen Termin?',
    antwort:
      'Nein. Komm einfach während der Öffnungszeiten in die Borsigallee 37 (Frankfurt-Bergen-Enkheim, gegenüber dem Hessen-Center): Montag bis Freitag 09:30–17:30 Uhr, Samstag 11:00–17:00 Uhr. Wenn du sichergehen willst, dass dein Ersatzteil vorrätig ist, schreib uns vorher kurz per WhatsApp.',
  },
  {
    frage: 'Bekomme ich Garantie auf die Reparatur?',
    antwort:
      'Ja, auf jede Reparatur bekommst du 6 Monate Garantie – auf das verbaute Ersatzteil und unsere Arbeit. Ausgenommen sind Wasserschäden und daraus entstehende Folgeschäden. Deine gesetzlichen Gewährleistungsrechte bleiben davon unberührt.',
  },
];

export const REPARATUR_SEITEN: ReparaturSeite[] = [
  {
    slug: 'handy-reparatur-frankfurt',
    kurzname: 'Handy-Reparatur',
    geraet: 'Handy',
    beimGeraet: 'beim Handy',
    titel: 'Handy Reparatur Frankfurt – alle Marken & Modelle | Phone Doctor',
    h1: 'Handy-Reparatur in Frankfurt',
    beschreibung:
      'Handy kaputt? Display, Akku oder Ladebuchse – Phone Doctor in Frankfurt repariert Smartphones aller Marken, ohne Termin und oft am selben Tag. Preise online.',
    intro: [
      'Display gebrochen, Akku hält nicht mehr, das Handy lädt nicht oder ist ins Wasser gefallen? Bei Phone Doctor in Frankfurt reparieren wir Smartphones aller gängigen Marken – viele Reparaturen wie Display- oder Akku-Tausch sind noch am selben Tag fertig, oft während du wartest.',
      'Du findest uns in der Borsigallee 37 in Frankfurt-Bergen-Enkheim, direkt gegenüber dem Hessen-Center und gut erreichbar aus Seckbach, Fechenheim, Riederwald, Bornheim und Maintal. Vor jeder Reparatur bekommst du einen klaren Preis – ohne Überraschungen.',
    ],
    marken:
      'Wir reparieren iPhone, Samsung Galaxy, Google Pixel, Huawei, Sony Xperia, Xiaomi, OnePlus, Oppo, Motorola und weitere Marken.',
    probleme: [
      { kategorie: 'display', titel: 'Display gebrochen oder schwarz', text: 'Gesprungenes Glas, Streifen, Flecken, kein Bild oder Touch reagiert nicht – wir tauschen die komplette Displayeinheit.' },
      { kategorie: 'akku', titel: 'Akku schlecht oder schnell leer', text: 'Das Handy geht schnell aus, wird heiß oder der Akku ist aufgebläht? Ein neuer Akku bringt die volle Laufzeit zurück.' },
      { kategorie: 'ladebuchse', titel: 'Handy lädt nicht mehr', text: 'Wackelkontakt oder das Kabel hält nicht mehr? Oft hilft schon eine Reinigung, sonst tauschen wir die Ladebuchse.' },
      { kategorie: 'backcover', titel: 'Rückseite gebrochen', text: 'Wir ersetzen das gesprungene Rückglas, damit keine Splitter und kein Staub ins Gerät gelangen.' },
      { kategorie: 'kamera', titel: 'Kamera unscharf oder defekt', text: 'Verschwommene Fotos, schwarzes Kamerabild oder Kameraglas gesprungen – wir reparieren Kamera und Kameraglas.' },
      { kategorie: 'hoermuschel', titel: 'Kein Ton beim Telefonieren', text: 'Du hörst den Anrufer schlecht oder er versteht dich nicht? Wir prüfen Hörmuschel, Lautsprecher und Mikrofon.' },
      { kategorie: 'wasserschaden', titel: 'Wasserschaden', text: 'Sofort ausschalten, nicht laden und so schnell wie möglich vorbeibringen – je früher wir das Gerät öffnen, desto besser die Chancen.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich mein Handy in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main (Bergen-Enkheim, gegenüber dem Hessen-Center). Wir reparieren Smartphones aller gängigen Marken, du kannst ohne Termin vorbeikommen.',
      },
      {
        frage: 'Wie lange dauert eine Handy-Reparatur?',
        antwort:
          'Display- und Akku-Tausch sind bei vorrätigen Teilen meist in 30 bis 90 Minuten erledigt. Bei seltenen Modellen bestellen wir das Teil und melden uns, sobald dein Gerät fertig ist.',
      },
      {
        frage: 'Bleiben meine Daten bei der Reparatur erhalten?',
        antwort:
          'Bei Display-, Akku- oder Ladebuchsen-Reparaturen bleiben deine Daten auf dem Gerät. Ein Backup vorher schadet trotzdem nie.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => geraeteTyp(m) === 'handy',
    abschnitte: [
      {
        titel: 'Aus der Frankfurter Innenstadt zu uns',
        absaetze: [
          'Ab Konstablerwache mit der U4 oder U7 ohne Umsteigen in ca. 15 Minuten, ab Hauptbahnhof mit der U4 ohne Umsteigen in ca. 22 Minuten (laut Google Maps, gemessen am 11.12.2026). Von der Haltestelle sind es nur ein paar Schritte bis zur Borsigallee 37, gegenüber dem Hessen-Center.',
          'Wie du aus Maintal, Bad Vilbel, Offenbach oder Hanau zu uns kommst, steht mit gemessenen Fahrzeiten auf unserer Anfahrtsseite.',
        ],
      },
      ABLAUF_ABSCHNITT,
    ],
  },
  {
    slug: 'iphone-reparatur-frankfurt',
    kurzname: 'iPhone-Reparatur',
    geraet: 'iPhone',
    beimGeraet: 'beim iPhone',
    titel: 'iPhone Reparatur Frankfurt – Display & Akku Tausch | Phone Doctor',
    h1: 'iPhone-Reparatur in Frankfurt',
    beschreibung:
      'iPhone Display gebrochen oder Akku schwach? iPhone-Reparatur in Frankfurt bis iPhone 17 – Original- oder Qualitätsteile, oft am selben Tag. Preise online.',
    intro: [
      'Ob iPhone 17, iPhone Air, iPhone 13 oder ein älteres Modell: Wir reparieren iPhones jeder Generation – Display, Akku, Ladebuchse, Kamera, Rückglas und mehr. Bei Display und Akku hast du meist die Wahl zwischen Apple-Originalteil und günstigeren Qualitätsstufen; wir beraten dich ehrlich, was sich für dein Gerät lohnt.',
      'Die meisten iPhone-Reparaturen erledigen wir noch am selben Tag in unserem Laden in der Borsigallee 37 in Frankfurt-Bergen-Enkheim, direkt gegenüber dem Hessen-Center. Die Preise für die beliebtesten Modelle findest du in der Tabelle unten – jeder Preis führt zur passenden Reparaturseite mit allen Details.',
    ],
    marken: 'Wir reparieren alle iPhone-Modelle, auch iPhone SE, mini, Plus, Pro und Pro Max.',
    probleme: [
      { kategorie: 'display', titel: 'iPhone Display gebrochen', text: 'Wahlweise mit Apple-Originalteil, Refurbished-, Premium- (OLED) oder Standard-Display – je nach Budget.' },
      { kategorie: 'akku', titel: 'iPhone Akku schwach', text: 'Akkuzustand unter 80 %, Gerät geht plötzlich aus oder wird langsam? Ein neuer Akku hilft.' },
      { kategorie: 'backcover', titel: 'iPhone Rückglas gebrochen', text: 'Wir tauschen das Rückglas – bei Bedarf inklusive Rahmen.' },
      { kategorie: 'ladebuchse', titel: 'iPhone lädt nicht', text: 'Lightning- oder USB-C-Buchse reinigen oder tauschen.' },
      { kategorie: 'kamera', titel: 'iPhone Kamera defekt', text: 'Kamera wackelt, ist unscharf oder schwarz – wir tauschen das Kameramodul.' },
      { kategorie: 'kameraglas', titel: 'iPhone Kameraglas gesprungen', text: 'Ein gesprungenes Kameraglas lässt Staub und Feuchtigkeit herein – schnell und günstig ersetzt.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich mein iPhone in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main. Wir reparieren alle iPhone-Modelle, meist am selben Tag und ohne Termin.',
      },
      {
        frage: 'Verwendet ihr Original-Apple-Teile?',
        antwort:
          'Für Display und Akku bieten wir je nach Modell Apple-Originalteile an. Alternativ gibt es günstigere, geprüfte Qualitätsteile – du entscheidest vor der Reparatur.',
      },
      {
        frage: 'Funktioniert Face ID nach dem Display-Tausch noch?',
        antwort: 'Ja, beim Display-Tausch bleibt Face ID erhalten, weil die Sensoren im Gerät bleiben.',
      },
      {
        frage: 'Wann lohnt sich ein neuer iPhone-Akku?',
        antwort:
          'Den Zustand siehst du unter Einstellungen › Batterie › Batteriezustand. Liegt die maximale Kapazität unter etwa 80 %, geht das iPhone plötzlich aus oder wird es spürbar langsamer, lohnt sich ein Akku-Tausch meist.',
      },
      {
        frage: 'Zeigt mein iPhone nach der Reparatur einen Hinweis an?',
        antwort:
          'Bei neueren iPhones kann iOS nach einem Teiletausch in den Einstellungen einen Hinweis zur Teile- und Reparaturhistorie anzeigen. Wir erklären dir vor der Reparatur, was das bei deinem Modell und der gewählten Qualität bedeutet.',
      },
      {
        frage: 'Bleiben meine Daten auf dem iPhone erhalten?',
        antwort:
          'Ja. Bei Display-, Akku-, Rückglas- oder Ladebuchsen-Reparaturen setzen wir dein iPhone nicht zurück – deine Daten bleiben auf dem Gerät. Ein aktuelles iCloud-Backup schadet trotzdem nie.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => m.brand === 'Apple' && geraeteTyp(m) === 'handy',
    preisTabelle: {
      titel: 'iPhone-Reparatur: Preise der beliebtesten Modelle',
      einleitung: 'Ab-Preise in Euro (günstigste Qualitätsstufe). Ein Klick auf einen Preis öffnet die Reparaturseite mit allen Qualitätsstufen.',
      kategorien: ['display', 'akku', 'backcover', 'kameraglas'],
      modelle: [
        'iphone-17-pro-max', 'iphone-17-pro', 'iphone-17', 'iphone-air', 'iphone-17e',
        'iphone-16-pro-max', 'iphone-16-pro', 'iphone-16-plus', 'iphone-16', 'iphone-16e',
        'iphone-15-pro-max', 'iphone-15-pro', 'iphone-15-plus', 'iphone-15',
        'iphone-14-pro-max', 'iphone-14-pro', 'iphone-14-plus', 'iphone-14',
        'iphone-13-pro-max', 'iphone-13-pro', 'iphone-13', 'iphone-13-mini',
        'iphone-12-pro-max', 'iphone-12-pro', 'iphone-12', 'iphone-12-mini',
        'iphone-11-pro-max', 'iphone-11-pro', 'iphone-11',
        'iphone-se-3-gen', 'iphone-se-2020', 'iphone-xr', 'iphone-xs', 'iphone-x',
      ],
    },
    abschnitte: [QUALITAETEN_ABSCHNITT, ABLAUF_ABSCHNITT],
  },
  {
    slug: 'samsung-reparatur-frankfurt',
    kurzname: 'Samsung-Reparatur',
    geraet: 'Samsung Galaxy',
    beimGeraet: 'beim Samsung Galaxy',
    titel: 'Samsung Galaxy Reparatur Frankfurt: Display & Akku | Phone Doctor',
    h1: 'Samsung-Galaxy-Reparatur in Frankfurt',
    beschreibung:
      'Samsung Display kaputt oder Akku schlecht? Reparatur für Galaxy S, A, Note, Z Flip und Z Fold in Frankfurt – oft am selben Tag. Preise online.',
    intro: [
      'Galaxy S, Galaxy A, Note oder ein Foldable wie Z Flip und Z Fold: Wir reparieren Samsung-Smartphones aller Serien. Displays, Akkus und Rückgläser verbauen wir bevorzugt als Samsung-Originalteile.',
      'Bring dein Galaxy einfach in die Borsigallee 37 in Frankfurt – die meisten Reparaturen sind noch am selben Tag fertig.',
    ],
    marken: 'Wir reparieren Galaxy S, Galaxy A, Galaxy M, Galaxy Note sowie Galaxy Z Flip und Z Fold.',
    probleme: [
      { kategorie: 'display', titel: 'Samsung Display gebrochen', text: 'Wir tauschen die komplette Displayeinheit – bei AMOLED-Displays meist als Samsung-Originalteil.' },
      { kategorie: 'akku', titel: 'Samsung Akku schwach', text: 'Akku leer, aufgebläht oder das Handy geht aus? Wir setzen einen neuen Akku ein.' },
      { kategorie: 'backcover', titel: 'Rückseite gebrochen', text: 'Gesprungenes Backcover-Glas ersetzen wir schnell und sauber.' },
      { kategorie: 'ladebuchse', titel: 'Galaxy lädt nicht', text: 'USB-C-Buchse reinigen oder tauschen.' },
      { kategorie: 'kameraglas', titel: 'Kameraglas gesprungen', text: 'Schutz für die Kamera – schnell ersetzt.' },
      { kategorie: 'mikrofon', titel: 'Mikrofon oder Hörmuschel defekt', text: 'Wenn dich beim Telefonieren niemand versteht oder du nichts hörst.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich mein Samsung-Handy in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main. Wir reparieren alle Galaxy-Serien, ohne Termin und meist am selben Tag.',
      },
      {
        frage: 'Funktioniert der Fingerabdrucksensor nach dem Display-Tausch?',
        antwort: 'In der Regel ja. Nach dem Tausch speicherst du deinen Fingerabdruck einfach neu ab – wir prüfen die Funktion vor der Übergabe.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => m.brand === 'Samsung' && geraeteTyp(m) === 'handy',
  },
  {
    slug: 'display-reparatur-frankfurt',
    kurzname: 'Display-Reparatur',
    geraet: 'Display',
    beimGeraet: 'beim Handy, Tablet oder Laptop',
    titel: 'Display Reparatur Frankfurt – Handy, iPad & Laptop | Phone Doctor',
    h1: 'Display-Reparatur in Frankfurt',
    beschreibung:
      'Display gebrochen? Display-Reparatur in Frankfurt für iPhone, Samsung, iPad, MacBook & Laptop – ohne Termin, Handy oft in 30–90 Min. Echte Preise online.',
    intro: [
      'Gesprungenes Glas, Streifen, schwarzes Bild oder ein Touchscreen, der nicht mehr reagiert: Wir tauschen Displays von Smartphones, iPads und Tablets, Smartwatches, MacBooks und Laptops. Bei Handys und Tablets ist der Display-Tausch mit vorrätigem Teil meist in 30 bis 90 Minuten erledigt.',
      'Du findest uns in der Borsigallee 37 in Frankfurt-Bergen-Enkheim, direkt gegenüber dem Hessen-Center. Vor jeder Reparatur nennen wir dir den Preis – die Richtpreise für die gefragtesten Modelle stehen unten in der Tabelle.',
    ],
    marken:
      'Wir tauschen Displays bei iPhone, Samsung Galaxy, Google Pixel, Xiaomi, Huawei und weiteren Marken, bei iPad und Galaxy Tab, der Apple Watch sowie bei MacBooks und Laptops.',
    probleme: [
      { kategorie: 'display', nur: istIphone, titel: 'iPhone-Display gebrochen', text: 'Je nach Modell als Apple-Originalteil, Refurbished-, Premium- oder Standard-Display. Face ID bleibt erhalten.' },
      { kategorie: 'display', nur: istSamsungHandy, titel: 'Samsung-Galaxy-Display defekt', text: 'Galaxy S, A, Note und Foldables wie Z Flip und Z Fold – bei AMOLED-Displays meist als Samsung-Originalteil.' },
      { kategorie: 'display', nur: istAndereHandy, titel: 'Display von Pixel, Xiaomi, Huawei & Co.', text: 'Auch für Google Pixel, Xiaomi, Huawei, OnePlus, Oppo, Sony und Motorola tauschen wir die Displayeinheit.' },
      { kategorie: 'glas', nur: (m) => geraeteTyp(m) === 'handy', titel: 'Frontglas oder Touchscreen (Handy)', text: 'Bei vielen Handy-Modellen bieten wir den Tausch von Frontglas bzw. Touchscreen separat an – Preis und Verfügbarkeit stehen auf der Modellseite.' },
      { kategorie: 'glas', nur: istTablet, titel: 'iPad- oder Tablet-Glas gesprungen', text: 'Bei vielen iPads und Tablets tauschen wir nur das Touch-Glas – das ist günstiger als ein komplettes Display.' },
      { kategorie: 'display', nur: istTablet, titel: 'iPad- oder Tablet-Display defekt', text: 'Kein Bild, Streifen oder Flecken – dann tauschen wir die Displayeinheit.' },
      { kategorie: 'display', nur: istWatch, titel: 'Smartwatch-Display gebrochen', text: 'Display-Tausch für die Apple Watch – weitere Smartwatch-Marken auf Anfrage.' },
      { kategorie: 'display', nur: (m) => geraeteTyp(m) === 'mac', titel: 'MacBook-Display defekt', text: 'Gebrochenes Panel, Streifen oder kein Bild beim MacBook Air und MacBook Pro.' },
      { kategorie: 'display', nur: (m) => geraeteTyp(m) === 'notebook', titel: 'Laptop-Display defekt', text: 'Display-Tausch für Notebooks, Surface Laptop und Galaxy Book.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich mein Display in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main (Bergen-Enkheim, gegenüber dem Hessen-Center). Komm einfach ohne Termin vorbei oder schick uns vorher per WhatsApp dein Modell.',
      },
      {
        frage: 'Wie lange dauert ein Display-Tausch?',
        antwort:
          'Bei Handys und Tablets mit vorrätigem Ersatzteil meist 30 bis 90 Minuten. Muss das Display bestellt werden – etwa bei seltenen Modellen, MacBooks oder Laptops –, melden wir uns, sobald dein Gerät fertig ist.',
      },
      {
        frage: 'Muss das ganze Display getauscht werden oder nur das Glas?',
        antwort:
          'Das hängt vom Schaden und vom Modell ab. Sind Bild oder Touch defekt – Streifen, Flecken, schwarzes Bild –, tauschen wir die komplette Displayeinheit. Bei vielen Modellen, vor allem bei iPads und Tablets, bieten wir außerdem den günstigeren Tausch von Frontglas bzw. Touchscreen an. Welche Möglichkeiten es für dein Gerät gibt, siehst du auf der jeweiligen Modellseite.',
      },
      {
        frage: 'Bleiben meine Daten beim Display-Tausch erhalten?',
        antwort: 'Ja. Wir setzen dein Gerät nicht zurück, deine Daten bleiben erhalten. Ein Backup vorher schadet trotzdem nie.',
      },
      {
        frage: 'Kann ich mein Handy mit gesprungenem Display weiter benutzen?',
        antwort:
          'Solange Bild und Touch funktionieren, meistens schon. Risse werden aber oft größer, Glassplitter können sich lösen und durch Spalten gelangen Staub und Feuchtigkeit ins Gerät. Lass das Display deshalb am besten bald tauschen.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => ['handy', 'tablet', 'smartwatch', 'mac', 'notebook'].includes(geraeteTyp(m)),
    ohneModellliste: true,
    preisTabelle: {
      titel: 'Display-Tausch: Preise der gefragtesten Modelle',
      einleitung: 'Ab-Preise in Euro (günstigste Qualitätsstufe). Ein Klick auf den Preis öffnet die Reparaturseite des Modells. Alle weiteren Modelle findest du im Preisrechner.',
      kategorien: ['display'],
      modelle: [
        'iphone-17-pro-max', 'iphone-17', 'iphone-16-pro-max', 'iphone-16', 'iphone-16e', 'iphone-15-pro-max', 'iphone-15-pro', 'iphone-15',
        'iphone-14-pro-max', 'iphone-14', 'iphone-13', 'iphone-12', 'iphone-11', 'iphone-x',
        'samsung-galaxy-s25-ultra', 'samsung-galaxy-s24-ultra', 'samsung-galaxy-s24', 'samsung-galaxy-s23', 'samsung-galaxy-s22',
        'samsung-galaxy-s20-fe', 'samsung-galaxy-z-flip-5', 'samsung-galaxy-z-flip-4', 'samsung-galaxy-a55-sm-a556', 'samsung-galaxy-a14-5g-sm-a146',
        'ipad-10-generation', 'ipad-air-13-6th-gen-m2', 'macbook-air-13-m1-2020',
      ],
    },
    abschnitte: [QUALITAETEN_ABSCHNITT, ABLAUF_ABSCHNITT],
  },
  {
    slug: 'akku-tausch-frankfurt',
    kurzname: 'Akku-Tausch',
    geraet: 'Akku',
    beimGeraet: 'beim Handy, Tablet oder Laptop',
    titel: 'Akku Tausch Frankfurt – Handy, iPhone & Laptop | Phone Doctor',
    h1: 'Akku-Tausch in Frankfurt',
    beschreibung:
      'Akku schwach oder aufgebläht? Akkuwechsel in Frankfurt für iPhone, Samsung, iPad, Smartwatch, MacBook & Laptop – ohne Termin. Echte Preise online.',
    intro: [
      'Dein Handy hält keinen Tag mehr durch, geht bei 20 % plötzlich aus oder der Akku wölbt sich schon? Wir wechseln Akkus von Smartphones, iPads und Tablets, Smartwatches, MacBooks, Laptops und der Nintendo Switch. Bei Handys und Tablets ist der Akku-Tausch mit vorrätigem Teil meist in 30 bis 90 Minuten erledigt.',
      'Du findest uns in der Borsigallee 37 in Frankfurt-Bergen-Enkheim, direkt gegenüber dem Hessen-Center. Die Richtpreise für die gefragtesten Modelle stehen unten in der Tabelle.',
    ],
    marken:
      'Wir tauschen Akkus bei iPhone, Samsung Galaxy, Google Pixel, Xiaomi, Huawei und weiteren Marken, bei iPad und Galaxy Tab, der Apple Watch, bei MacBooks, Laptops und der Nintendo Switch.',
    probleme: [
      { kategorie: 'akku', nur: istIphone, titel: 'iPhone-Akku schwach', text: 'Je nach Modell als Apple-Originalteil oder Premium-Akku.' },
      { kategorie: 'akku', nur: istSamsungHandy, titel: 'Samsung-Galaxy-Akku schwach', text: 'Akku-Tausch für Galaxy S, A, Note sowie Z Flip und Z Fold.' },
      { kategorie: 'akku', nur: istAndereHandy, titel: 'Akku von Pixel, Xiaomi, Huawei & Co.', text: 'Auch für Google Pixel, Xiaomi, Huawei, OnePlus, Sony und Motorola.' },
      { kategorie: 'akku', nur: istTablet, titel: 'iPad- oder Tablet-Akku', text: 'Das Tablet hält nicht mehr durch oder lädt nur noch langsam? Ein neuer Akku hilft.' },
      { kategorie: 'akku', nur: istWatch, titel: 'Smartwatch-Akku', text: 'Akku-Tausch für die Apple Watch – weitere Smartwatch-Marken auf Anfrage.' },
      { kategorie: 'akku', nur: (m) => geraeteTyp(m) === 'mac', titel: 'MacBook-Akku', text: 'macOS meldet „Service empfohlen“ oder das MacBook hält nur noch kurz durch.' },
      { kategorie: 'akku', nur: (m) => geraeteTyp(m) === 'notebook', titel: 'Laptop-Akku', text: 'Akku-Tausch für Notebooks, Surface Laptop und Galaxy Book.' },
      { kategorie: 'akku', nur: (m) => geraeteTyp(m) === 'konsole' || geraeteTyp(m) === 'controller', titel: 'Konsolen- und Controller-Akku', text: 'Zum Beispiel für die Nintendo Switch.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich in Frankfurt den Akku wechseln lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main (Bergen-Enkheim, gegenüber dem Hessen-Center). Komm einfach ohne Termin vorbei oder frag per WhatsApp vorher, ob der Akku für dein Modell vorrätig ist.',
      },
      {
        frage: 'Woran erkenne ich, dass der Akku getauscht werden muss?',
        antwort:
          'Typische Zeichen: Das Gerät hält deutlich kürzer durch, geht bei mittlerem Ladestand plötzlich aus, wird beim Laden sehr warm oder das Gehäuse wölbt sich. Beim iPhone siehst du den Zustand unter Einstellungen › Batterie › Batteriezustand – unter etwa 80 % lohnt sich ein Tausch meist.',
      },
      {
        frage: 'Mein Akku ist aufgebläht – was soll ich tun?',
        antwort:
          'Lade das Gerät nicht mehr, drück nicht auf das Gehäuse und bring es möglichst bald vorbei. Ein aufgeblähter Akku kann das Display oder die Rückseite aus dem Gehäuse drücken.',
      },
      {
        frage: 'Wie lange dauert ein Akku-Tausch?',
        antwort:
          'Bei Handys und Tablets mit vorrätigem Akku meist 30 bis 90 Minuten. Muss der Akku bestellt werden – etwa bei seltenen Modellen, MacBooks oder Laptops –, melden wir uns, sobald dein Gerät fertig ist.',
      },
      {
        frage: 'Bleiben meine Daten beim Akku-Tausch erhalten?',
        antwort: 'Ja. Wir setzen dein Gerät nicht zurück, deine Daten bleiben erhalten. Ein Backup vorher schadet trotzdem nie.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => ['handy', 'tablet', 'smartwatch', 'mac', 'notebook', 'konsole', 'controller'].includes(geraeteTyp(m)),
    ohneModellliste: true,
    preisTabelle: {
      titel: 'Akku-Tausch: Preise der gefragtesten Modelle',
      einleitung: 'Ab-Preise in Euro (günstigste Qualitätsstufe). Ein Klick auf den Preis öffnet die Reparaturseite des Modells. Alle weiteren Modelle findest du im Preisrechner.',
      kategorien: ['akku'],
      modelle: [
        'iphone-17-pro-max', 'iphone-17', 'iphone-16-pro-max', 'iphone-16', 'iphone-15-pro-max', 'iphone-15-pro', 'iphone-15',
        'iphone-14-pro-max', 'iphone-14-pro', 'iphone-14', 'iphone-13', 'iphone-12', 'iphone-11', 'iphone-se-2020', 'iphone-x',
        'samsung-galaxy-s24-ultra', 'samsung-galaxy-s24', 'samsung-galaxy-s23', 'samsung-galaxy-s22', 'samsung-galaxy-s20-fe',
        'samsung-galaxy-z-flip-5', 'samsung-galaxy-a55-sm-a556', 'samsung-galaxy-a14-5g-sm-a146',
        'ipad-10-generation', 'ipad-9-generation', 'macbook-air-13-m1-2020', 'nintendo-switch',
      ],
    },
    abschnitte: [ABLAUF_ABSCHNITT],
  },
  {
    slug: 'tablet-reparatur-frankfurt',
    kurzname: 'Tablet- & iPad-Reparatur',
    geraet: 'Tablet',
    beimGeraet: 'beim Tablet oder iPad',
    titel: 'iPad & Tablet Reparatur Frankfurt – Display, Akku | Phone Doctor',
    h1: 'iPad- und Tablet-Reparatur in Frankfurt',
    beschreibung:
      'iPad Display gesprungen oder Tablet lädt nicht? Reparatur für iPad, Galaxy Tab und Surface in Frankfurt, gegenüber dem Hessen-Center. Preise online.',
    intro: [
      'Tablets fallen gerne mal runter: Gesprungenes Glas, ein Touchscreen, der nicht mehr reagiert, ein schwacher Akku oder eine defekte Ladebuchse sind die häufigsten Schäden. Wir reparieren iPad, iPad Air, iPad mini und iPad Pro, Samsung Galaxy Tab sowie Microsoft Surface.',
      'Bei vielen Modellen tauschen wir nur das Glas statt des ganzen Displays – das spart Geld.',
    ],
    marken: 'Wir reparieren Apple iPad (alle Generationen), Samsung Galaxy Tab, Microsoft Surface, Huawei MediaPad und weitere Tablets.',
    probleme: [
      { kategorie: 'glas', titel: 'Glas gesprungen / Touch reagiert nicht', text: 'Bei vielen iPads und Tablets kann nur das Touchscreen-Glas getauscht werden.' },
      { kategorie: 'display', titel: 'Display defekt', text: 'Kein Bild, Streifen oder Flecken – wir tauschen die Displayeinheit.' },
      { kategorie: 'akku', titel: 'Akku schwach', text: 'Das Tablet hält keinen Tag mehr durch? Ein neuer Akku hilft.' },
      { kategorie: 'ladebuchse', titel: 'Tablet lädt nicht', text: 'Ladebuchse reinigen oder tauschen.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich mein iPad in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main. Wir reparieren alle iPad-Generationen sowie Samsung Galaxy Tab und Microsoft Surface.',
      },
      {
        frage: 'Lohnt sich die Reparatur eines älteren iPads?',
        antwort:
          'Oft ja – ein neues Glas oder ein neuer Akku kosten nur einen Bruchteil eines neuen Tablets. Wir sagen dir ehrlich, wenn sich eine Reparatur nicht mehr lohnt.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => geraeteTyp(m) === 'tablet',
  },
  {
    slug: 'macbook-reparatur-frankfurt',
    kurzname: 'MacBook-Reparatur',
    geraet: 'MacBook',
    beimGeraet: 'beim MacBook',
    titel: 'MacBook Reparatur Frankfurt – Display, Akku & mehr | Phone Doctor',
    h1: 'MacBook- und Mac-Reparatur in Frankfurt',
    beschreibung:
      'MacBook defekt? Display, Akku, Tastatur oder Wasserschaden – MacBook-Air- und MacBook-Pro-Reparatur in Frankfurt inkl. Datenrettung. Preise online.',
    intro: [
      'Dein MacBook startet nicht mehr, das Display ist gebrochen, der Akku ist schwach oder es ist Kaffee über die Tastatur gelaufen? Wir reparieren MacBook Air und MacBook Pro – vom Display- und Akku-Tausch über Tastatur und Ladeanschluss bis zur Wasserschaden-Behandlung und Datenrettung.',
      'Auch für neuere MacBooks mit M-Chip und andere Mac-Modelle bekommst du bei uns eine Diagnose (49 €) und einen Kostenvoranschlag. Bring dein Gerät einfach in die Borsigallee 37 in Frankfurt.',
    ],
    marken: 'Wir reparieren MacBook Air, MacBook Pro (auch Retina und Touch Bar) und weitere Mac-Modelle – neuere Modelle auf Anfrage.',
    probleme: [
      { kategorie: 'display', titel: 'MacBook Display gebrochen', text: 'Gesprungenes Display, Streifen oder kein Bild – wir tauschen die Displayeinheit.' },
      { kategorie: 'akku', titel: 'MacBook Akku schlecht', text: 'Meldung „Batterie warten", kurze Laufzeit oder aufgeblähter Akku – wir setzen einen neuen Akku ein.' },
      { kategorie: 'tastatur', titel: 'Tastatur defekt', text: 'Klemmende, doppelt tippende oder ausgefallene Tasten – wir tauschen Tastatur bzw. Topcase.' },
      { kategorie: 'ladebuchse', titel: 'MacBook lädt nicht', text: 'MagSafe- oder Ladeanschluss defekt? Wir prüfen und reparieren den Ladeanschluss.' },
      { kategorie: 'wasserschaden', titel: 'Wasserschaden / Flüssigkeit', text: 'Sofort ausschalten und nicht wieder einschalten – je schneller wir reinigen, desto besser.' },
      { kategorie: 'datenrettung', titel: 'Datenrettung', text: 'Dein Mac startet nicht mehr, aber die Daten sind wichtig? Wir versuchen, deine Daten zu retten.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich mein MacBook in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main. Wir reparieren MacBook Air und MacBook Pro – Display, Akku, Tastatur, Ladeanschluss, Wasserschaden und Datenrettung.',
      },
      {
        frage: 'Mein MacBook ist defekt und startet nicht – könnt ihr helfen?',
        antwort:
          'Bring dein MacBook einfach vorbei: Wir prüfen, woran es liegt, und nennen dir den Preis vor der Reparatur. Erst danach entscheidest du, ob wir reparieren sollen.',
      },
      {
        frage: 'Repariert ihr auch neuere MacBooks mit M1, M2 oder M3?',
        antwort:
          'Bring dein Gerät gerne vorbei oder schreib uns das Modell per WhatsApp – wir prüfen, welche Reparatur möglich ist, und nennen dir den Preis.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => geraeteTyp(m) === 'mac',
  },
  {
    slug: 'laptop-reparatur-frankfurt',
    kurzname: 'Laptop- & Notebook-Reparatur',
    geraet: 'Laptop',
    beimGeraet: 'beim Laptop',
    titel: 'Laptop & Notebook Reparatur Frankfurt | Phone Doctor',
    h1: 'Laptop- und Notebook-Reparatur in Frankfurt',
    beschreibung:
      'Laptop kaputt? Display gebrochen, Akku schwach, Tastatur defekt oder zu heiß? Reparatur für Lenovo, HP, Dell, Asus, Acer, MacBook und Surface in Frankfurt.',
    intro: [
      'Ob Lenovo, HP, Dell, Asus, Acer, MSI, Medion, Fujitsu, Samsung Galaxy Book, Huawei MateBook, Microsoft Surface oder MacBook: Wir reparieren Notebooks aller gängigen Marken. Typische Reparaturen sind Display-Tausch, neuer Akku, Tastatur, defekter Ladeanschluss, Reinigung bei Überhitzung und Datenrettung.',
      'Bring deinen Laptop in die Borsigallee 37 in Frankfurt – nach der Diagnose (49 €) bekommst du einen verbindlichen Preis.',
    ],
    marken: 'Wir reparieren Lenovo, HP, Dell, Asus, Acer, MSI, Microsoft Surface, Apple MacBook und weitere Marken.',
    probleme: [
      { kategorie: 'display', titel: 'Laptop-Display gebrochen', text: 'Gesprungenes Display, Streifen oder kein Bild – wir tauschen das Panel.' },
      { kategorie: 'akku', titel: 'Akku hält nicht mehr', text: 'Der Laptop läuft nur noch am Netzteil? Ein neuer Akku bringt dir die Mobilität zurück.' },
      { kategorie: 'tastatur', titel: 'Tastatur defekt', text: 'Ausgefallene oder klemmende Tasten – wir tauschen die Tastatur.' },
      { kategorie: 'ladebuchse', titel: 'Laptop lädt nicht', text: 'Wackelkontakt am Ladeanschluss oder DC-Buchse defekt – wir reparieren das.' },
      { kategorie: 'luefter', titel: 'Laptop wird heiß oder laut', text: 'Lüfter-Reinigung und neue Wärmeleitpaste helfen gegen Überhitzung und Abstürze.' },
      { kategorie: 'datenrettung', titel: 'Datenrettung', text: 'Laptop startet nicht, aber die Daten sind wichtig? Wir bringen ihn so weit zum Laufen, dass wir deine Daten sichern können.' },
      { kategorie: 'windows', titel: 'Windows langsam oder voller Fehler', text: 'Wir installieren Windows neu – deine Daten sichern wir vorher und spielen sie danach zurück.' },
      { kategorie: 'datenuebertragung', titel: 'Neuer Laptop – alles soll mit', text: 'Wir übertragen Dateien, Fotos und Einstellungen vom alten auf den neuen Laptop.' },
      { kategorie: 'scharnier', titel: 'Scharnier gebrochen', text: 'Deckel wackelt oder knackt? Wir tauschen Scharniere und Halterungen.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich meinen Laptop in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main. Wir reparieren Notebooks aller gängigen Marken, du kannst ohne Termin vorbeikommen.',
      },
      {
        frage: 'Was kostet eine Laptop-Reparatur?',
        antwort:
          'Das hängt stark von Marke, Modell und Schaden ab. Wir prüfen deinen Laptop und nennen dir den genauen Preis, bevor wir reparieren.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => geraeteTyp(m) === 'notebook' || geraeteTyp(m) === 'mac',
  },
  {
    slug: 'smartwatch-reparatur-frankfurt',
    kurzname: 'Smartwatch-Reparatur',
    geraet: 'Smartwatch',
    beimGeraet: 'bei der Apple Watch',
    titel: 'Apple Watch & Smartwatch Reparatur Frankfurt | Phone Doctor',
    h1: 'Apple-Watch- und Smartwatch-Reparatur in Frankfurt',
    beschreibung:
      'Apple Watch Display gesprungen oder Akku schwach? Reparatur in Frankfurt für Apple Watch Series, SE und Ultra – weitere Smartwatches auf Anfrage. Preise online.',
    intro: [
      'Das Glas deiner Apple Watch ist gesprungen, das Display bleibt schwarz oder der Akku hält keinen Tag mehr durch? Wir reparieren Apple Watch Series, SE und Ultra in Frankfurt.',
      'Für Smartwatches anderer Hersteller wie Samsung Galaxy Watch prüfen wir gerne, ob eine Reparatur möglich ist – schreib uns einfach das Modell.',
    ],
    marken: 'Wir reparieren Apple Watch (Series, SE, Ultra); Samsung Galaxy Watch und weitere Smartwatches auf Anfrage.',
    probleme: [
      { kategorie: 'glas', titel: 'Glas gesprungen', text: 'Bei vielen Apple-Watch-Modellen tauschen wir nur das Glas.' },
      { kategorie: 'display', titel: 'Display defekt', text: 'Kein Bild oder Touch reagiert nicht – wir tauschen das Display.' },
      { kategorie: 'akku', titel: 'Akku schwach', text: 'Die Uhr hält keinen Tag mehr durch? Ein neuer Akku hilft.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich meine Apple Watch in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main. Wir reparieren Glas, Display und Akku der Apple Watch.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => geraeteTyp(m) === 'smartwatch',
  },
  {
    slug: 'konsolen-reparatur-frankfurt',
    kurzname: 'Konsolen- & Controller-Reparatur',
    geraet: 'Konsole',
    beimGeraet: 'bei der Konsole',
    titel: 'Konsolen Reparatur Frankfurt – PS5, Switch, Xbox | Phone Doctor',
    h1: 'PlayStation-, Switch- und Xbox-Reparatur in Frankfurt',
    beschreibung:
      'PS5, PS4, Switch oder Xbox kaputt? HDMI-Buchse, Überhitzung, Laufwerk oder Stick-Drift am Controller – Reparatur vor Ort in Frankfurt, ohne Einschicken.',
    intro: [
      'Kein Bild am Fernseher, die Konsole wird laut und heiß, das Laufwerk liest keine Discs mehr oder dein Controller driftet? Wir reparieren PlayStation 5 und 4, Nintendo Switch, Xbox Series X|S und Xbox One sowie Controller wie DualSense, DualShock 4, Joy-Con und Xbox Controller.',
      'Du musst deine Konsole nicht einschicken und wochenlang warten: Bring sie ohne Termin in die Borsigallee 37 in Frankfurt-Bergen-Enkheim, direkt gegenüber dem Hessen-Center. Du bekommst den Preis, bevor wir anfangen – deine Spiele und Spielstände bleiben in der Regel erhalten.',
    ],
    marken: 'Wir reparieren Sony PlayStation 5, PS5 Slim, PS5 Pro, PlayStation 4 (Slim, Pro), Nintendo Switch, Switch OLED, Switch Lite, Switch 2, Xbox Series X und S, Xbox One, Steam Deck sowie DualSense, DualShock 4, Joy-Con, Pro Controller und Xbox Controller.',
    probleme: [
      { kategorie: 'hdmi', titel: 'Kein Bild – HDMI-Buchse defekt', text: 'Die Konsole läuft, der Fernseher bleibt schwarz? Wir löten eine neue HDMI-Buchse ein.' },
      { kategorie: 'luefter', titel: 'Konsole laut, heiß oder geht aus', text: 'Wir reinigen Lüfter und Kühlsystem und erneuern bei Bedarf die Wärmeleitpaste.' },
      { kategorie: 'laufwerk', titel: 'Laufwerk liest keine Discs', text: 'Discs werden nicht erkannt oder ausgeworfen? Wir reinigen oder reparieren das Laufwerk.' },
      { kategorie: 'netzteil', titel: 'Konsole geht nicht an', text: 'Keine Reaktion oder sie geht sofort wieder aus? Häufig ist das Netzteil schuld.' },
      { kategorie: 'stickdrift', titel: 'Controller driftet', text: 'Figur oder Kamera bewegen sich von allein? Wir tauschen den Analogstick.' },
      { kategorie: 'display', titel: 'Switch-Display gesprungen', text: 'Wir tauschen das Display der Nintendo Switch, Switch OLED und Switch Lite.' },
      { kategorie: 'akku', titel: 'Akku hält nicht mehr', text: 'Switch, Steam Deck oder Controller schnell leer? Wir setzen einen neuen Akku ein.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich meine PS5, Switch oder Xbox in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main – direkt gegenüber dem Hessen-Center. Du kannst ohne Termin vorbeikommen und musst deine Konsole nicht einschicken.',
      },
      {
        frage: 'Bleiben meine Spiele und Spielstände erhalten?',
        antwort:
          'In der Regel ja: Wir setzen deine Konsole nicht zurück. Wichtige Spielstände solltest du trotzdem in der Cloud sichern, zum Beispiel mit PlayStation Plus oder Nintendo Switch Online.',
      },
      {
        frage: 'Repariert ihr auch Controller?',
        antwort:
          'Ja – DualSense, DualSense Edge, DualShock 4, Joy-Con, Pro Controller und Xbox Controller. Am häufigsten tauschen wir Analogsticks bei Stick-Drift, Akkus und Ladebuchsen.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => geraeteTyp(m) === 'konsole' || geraeteTyp(m) === 'controller',
  },
  {
    slug: 'pc-reparatur-frankfurt',
    kurzname: 'PC- & iMac-Reparatur',
    geraet: 'PC',
    beimGeraet: 'beim PC',
    titel: 'PC & iMac Reparatur Frankfurt – SSD & Windows | Phone Doctor',
    h1: 'PC- und iMac-Reparatur in Frankfurt',
    beschreibung:
      'PC startet nicht, iMac zu langsam oder Windows voller Fehler? SSD-Einbau, Aufrüsten, Netzteil, Grafikkarte, Datenrettung und Datenübertragung in Frankfurt.',
    intro: [
      'Dein Desktop-PC, Gaming-PC oder iMac startet nicht mehr, ist quälend langsam oder soll mehr Leistung bekommen? Wir tauschen Netzteile, bauen SSDs, Arbeitsspeicher und Grafikkarten ein, installieren Windows oder macOS neu und übertragen deine Daten auf ein neues Gerät.',
      'Bring deinen Rechner ohne Termin in die Borsigallee 37 in Frankfurt-Bergen-Enkheim, direkt gegenüber dem Hessen-Center. Wir schauen ihn uns an und nennen dir den Preis, bevor wir anfangen.',
    ],
    marken: 'Wir reparieren Desktop-PCs, Gaming-PCs und All-in-One-PCs aller Marken sowie Apple iMac 21,5", 24" und 27".',
    probleme: [
      { kategorie: 'netzteil', titel: 'PC geht nicht an', text: 'Keine Reaktion, Neustarts oder Abschalten unter Last – häufig ist das Netzteil defekt.' },
      { kategorie: 'ssd', titel: 'Rechner zu langsam', text: 'Eine SSD statt alter Festplatte macht PC und iMac spürbar schneller.' },
      { kategorie: 'ram', titel: 'Zu wenig Arbeitsspeicher', text: 'Mehr RAM für flüssiges Arbeiten mit vielen Programmen.' },
      { kategorie: 'grafikkarte', titel: 'Grafikkarte defekt oder zu schwach', text: 'Wir tauschen defekte Karten oder bauen deine neue Grafikkarte ein.' },
      { kategorie: 'windows', titel: 'Windows voller Fehler', text: 'Wir installieren Windows neu und sichern vorher deine Daten.' },
      { kategorie: 'display', titel: 'iMac-Display defekt', text: 'Risse, Streifen oder dunkles Bild – wir tauschen das Display deines iMac.' },
      { kategorie: 'datenuebertragung', titel: 'Neuer Rechner – alles soll mit', text: 'Wir übertragen Dateien, Fotos und Einstellungen auf deinen neuen PC oder Mac.' },
      { kategorie: 'datenrettung', titel: 'Daten retten', text: 'PC oder iMac startet nicht mehr, die Daten sind aber wichtig? Wir versuchen, sie zu retten.' },
    ],
    faqs: [
      {
        frage: 'Wo kann ich meinen PC oder iMac in Frankfurt reparieren lassen?',
        antwort:
          'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main – direkt gegenüber dem Hessen-Center. Du kannst ohne Termin vorbeikommen.',
      },
      {
        frage: 'Was kostet eine PC-Reparatur?',
        antwort:
          'Das hängt stark vom Schaden und von den Ersatzteilen ab. Wir schauen uns deinen Rechner an und nennen dir den Preis, bevor wir anfangen – ohne deine Zustimmung reparieren wir nichts.',
      },
      {
        frage: 'Kann man einen alten iMac aufrüsten?',
        antwort:
          'Bei iMacs mit Intel-Prozessor oft ja: Eine SSD statt Festplatte oder Fusion Drive und mehr Arbeitsspeicher machen ihn deutlich schneller. Bei iMacs mit Apple-Chip sind Speicher und Arbeitsspeicher fest verbaut.',
      },
      ...ALLGEMEINE_FAQS,
    ],
    modelle: (m) => geraeteTyp(m) === 'pc',
  },
  {
    slug: 'datenrettung-frankfurt',
    kurzname: 'Datenrettung',
    geraet: 'Gerät',
    beimGeraet: 'bei der Datenrettung',
    titel: 'Datenrettung Frankfurt: Handy, iPhone, Laptop, Mac | Phone Doctor',
    h1: 'Datenrettung in Frankfurt – für Handy, iPhone, Laptop und MacBook',
    beschreibung:
      'Datenrettung in Frankfurt seit über 10 Jahren, über 1.000 erfolgreiche Rettungen: Handy, iPhone, iPad, MacBook, Laptop – auch wenn nichts mehr angeht.',
    intro: [
      'Dein Handy, iPhone, Laptop oder MacBook geht nicht mehr an – und darauf sind Fotos, Chats, Kontakte oder wichtige Dokumente, die du nirgends gesichert hast? Ein Gerät, das nicht mehr angeht, heißt oft nicht, dass deine Daten verloren sind. Datenrettung ist unsere Spezialität: Seit über 10 Jahren retten wir Daten und haben schon mehr als 1.000 Datenrettungen erfolgreich abgeschlossen. Bei Phone Doctor in Frankfurt arbeiten wir direkt auf der Platine: Mit Mikrolöten und Reparaturen auf Chip-Ebene bringen wir defekte Geräte so weit zum Laufen, dass wir deine Daten sichern können.',
      'Das klappt auch in Fällen, in denen andere aufgeben: nach einem Sturz, nach einem Wasserschaden, nach einem fehlgeschlagenen Update, bei einem Kurzschluss auf der Platine oder wenn das Gerät überhaupt kein Lebenszeichen mehr zeigt. Wir prüfen dein Gerät, sagen dir ehrlich, wie die Chancen stehen, und nennen dir den Preis, bevor wir anfangen. Können wir keine Daten retten, zahlst du nur die Diagnose – beim Handy 30 €, bei Tablets, iPads, Notebooks und MacBooks 49 €. Deine Daten behandeln wir vertraulich.',
    ],
    marken:
      'Wir retten Daten von iPhone, Samsung Galaxy und anderen Android-Handys, iPad und Tablets, MacBook Air, MacBook Pro und iMac, von Windows-Laptops und Notebooks von Lenovo, HP, Dell, Asus, Acer und weiteren Herstellern.',
    probleme: [
      { kategorie: 'datenrettung', titel: 'Handy oder iPhone geht nicht mehr an', text: 'Bleibt das Gerät schwarz, suchen wir den Fehler auf der Platine und reparieren ihn so weit, dass wir deine Fotos, Chats und Kontakte sichern können.' },
      { kategorie: 'datenrettung', titel: 'Nach Sturz oder Wasserschaden', text: 'Korrosion, gebrochene Lötstellen oder defekte Bauteile reparieren wir per Mikrolöten – oft lässt sich das Gerät danach wieder starten und die Daten sind gerettet.' },
      { kategorie: 'datenrettung', titel: 'Display kaputt, Daten noch drauf', text: 'Bleibt der Bildschirm schwarz, funktioniert das Gerät darunter oft noch: Wir machen es wieder bedienbar und übertragen deine Daten.' },
      { kategorie: 'datenrettung', titel: 'Laptop oder MacBook startet nicht', text: 'Wir suchen den Fehler und bringen das Gerät so weit zum Laufen, dass wir deine Daten sichern können. Bei neueren MacBooks ist der Speicher fest verlötet und verschlüsselt – dort führt der Weg über die Reparatur des Mainboards.' },
      { kategorie: 'datenrettung', titel: 'Boot-Loop: Logo an, aus, wieder an', text: 'Das Logo erscheint, das Gerät geht aus und startet wieder – immer wieder? Das passiert oft nach einem Update, einem Sturz oder einem Wasserschaden. Wir finden die Ursache auf der Platine und sichern deine Daten, ohne das Gerät zurückzusetzen.' },
      { kategorie: 'datenrettung', titel: 'Daten auf ein neues Gerät übertragen', text: 'Lohnt sich die Reparatur nicht mehr, holen wir deine Daten vom alten Gerät und übertragen sie auf dein neues Handy oder deinen neuen Laptop.' },
    ],
    faqs: [
      {
        frage: 'Mein Handy geht nicht mehr an – sind meine Daten jetzt weg?',
        antwort:
          'In vielen Fällen nicht. Fotos, Chats und Kontakte liegen auf dem Speicherchip, und kaputt ist oft ein anderes Bauteil auf der Platine. Wir suchen den Fehler, reparieren ihn per Mikrolöten so weit, dass das Gerät wieder startet, und sichern deine Daten – auch nach Sturz- oder Wasserschäden.',
      },
      {
        frage: 'Kann man Fotos und WhatsApp-Chats ohne Backup retten?',
        antwort:
          'Oft ja. Ohne Backup liegen die Daten nur auf dem Gerät selbst – deshalb bringen wir es wieder zum Laufen und sichern Fotos, WhatsApp-Chats und Kontakte direkt vom Gerät. Wichtig: Setze es nicht zurück, das würde diese Daten endgültig löschen.',
      },
      {
        frage: 'Mein Display ist kaputt oder bleibt schwarz – kommt man noch an die Daten?',
        antwort:
          'Meistens ja. Oft läuft das Handy unter dem kaputten Display weiter. Wir machen es wieder bedienbar, zum Beispiel mit einem neuen Display, und sichern danach deine Daten.',
      },
      {
        frage: 'Mein Handy hängt nach einem Update beim Logo – sind die Daten verloren?',
        antwort:
          'Nicht unbedingt. Bei einem Boot-Loop – das Logo erscheint, das Gerät geht aus und startet wieder – sind die Daten oft noch da. Setze das Gerät nicht über den Computer oder das Wiederherstellungsmenü zurück, das löscht alles. Bring es vorbei, wir sichern zuerst deine Daten.',
      },
      {
        frage: 'Mein Handy ist ins Wasser gefallen – soll ich es in Reis legen?',
        antwort:
          'Nein. Reis holt die Feuchtigkeit nicht aus dem Gerät, und die Zeit arbeitet gegen dich: Wasser lässt die Platine korrodieren. Schalte das Gerät aus, lade es nicht und bring es so schnell wie möglich vorbei – je früher, desto besser die Chancen für deine Daten.',
      },
      {
        frage: 'Mein Laptop oder MacBook startet nicht mehr – kann man die Daten retten?',
        antwort:
          'Ja, in vielen Fällen. Wir suchen den Fehler und bringen das Gerät so weit zum Laufen, dass wir deine Daten sichern können. Bei neueren MacBooks ist der Speicher fest auf dem Mainboard verlötet und verschlüsselt – dort reparieren wir das Mainboard, bis die Daten wieder erreichbar sind.',
      },
      {
        frage: 'Muss ich meinen Entsperrcode angeben?',
        antwort:
          'Ja, für die Datensicherung brauchen wir ihn. Bei iPhones und modernen Android-Handys sind die Daten verschlüsselt und lassen sich nur mit deinem Code übertragen. Wir nutzen ihn ausschließlich für die Datenrettung und die Funktionsprüfung.',
      },
      {
        frage: 'Ich habe meinen Code vergessen oder das Gerät ist gesperrt – geht die Datenrettung trotzdem?',
        antwort:
          'Leider nein. Ohne den richtigen Code lassen sich die verschlüsselten Daten bei iPhones und modernen Android-Handys nicht auslesen, und Sperren umgehen wir nicht. Was in iCloud oder bei Google gesichert ist, bleibt dir aber erhalten.',
      },
      {
        frage: 'Werden meine Daten vertraulich behandelt?',
        antwort:
          'Selbstverständlich. Wir greifen nur auf die Daten zu, die für die Rettung nötig sind, schauen uns keine privaten Inhalte an und geben deine Daten ausschließlich an dich heraus.',
      },
      {
        frage: 'Was kostet die Diagnose?',
        antwort:
          'Beim Handy 30 €, bei Tablets, iPads, Notebooks und MacBooks 49 €. Danach sagen wir dir ehrlich, wie die Chancen stehen und was die Datenrettung kostet. Können wir keine Daten retten, zahlst du nur die Diagnose.',
      },
      {
        frage: 'Was kostet eine Datenrettung?',
        antwort:
          'Der Preis hängt davon ab, was am Gerät kaputt ist. Wir nennen ihn dir nach der Diagnose – erst wenn du zustimmst, fangen wir an. Können wir keine Daten retten, zahlst du nur die Diagnose.',
      },
      {
        frage: 'Wie lange dauert eine Datenrettung?',
        antwort:
          'Das hängt vom Schaden ab und lässt sich vorher nicht pauschal sagen. Nach der Diagnose sagen wir dir, womit du rechnen kannst.',
      },
      {
        frage: 'Wie viel Erfahrung habt ihr mit Datenrettung?',
        antwort:
          'Wir retten seit über 10 Jahren Daten und haben schon mehr als 1.000 Datenrettungen erfolgreich abgeschlossen – von Handys im Boot-Loop über Geräte nach Wasserschaden, die komplett tot waren, bis zu Notebooks, iMacs und MacBooks.',
      },
      {
        frage: 'Bekomme ich meine Daten auf mein neues Handy?',
        antwort:
          'Ja. Auf Wunsch übertragen wir die geretteten Daten direkt auf dein neues Handy, Tablet oder Notebook.',
      },
      {
        frage: 'Was sollte ich vor der Datenrettung nicht tun?',
        antwort:
          'Setze das Gerät nicht zurück, öffne es nicht selbst und lade es nach einem Wasserschaden nicht. Bring es am besten so schnell wie möglich vorbei – jeder weitere Versuch kann die Chancen auf deine Daten verringern.',
      },
      ALLGEMEINE_FAQS[0],
    ],
    abschnitte: [
      {
        titel: 'So läuft deine Datenrettung ab',
        absaetze: [
          '1. Vorbeibringen oder vorher per WhatsApp schreiben: Erzähl uns kurz, was passiert ist – Sturz, Wasser, Update oder einfach plötzlich schwarz – und welche Daten dir wichtig sind.',
          '2. Diagnose: Wir suchen den Fehler und sagen dir danach ehrlich, wie die Chancen stehen und was die Datenrettung kostet. Erst wenn du zustimmst, fangen wir an. Können wir keine Daten retten, zahlst du nur die Diagnose (Handy 30 €, Tablet und Notebook 49 €).',
          '3. Reparatur für die Datenrettung: Wir tauschen oder reparieren die defekten Bauteile per Mikrolöten, bis das Gerät wieder startet und die Daten erreichbar sind.',
          '4. Daten sichern und übergeben: Wir sichern deine Fotos, Chats, Kontakte und Dokumente und übertragen sie auf Wunsch direkt auf dein neues Gerät.',
        ],
      },
      {
        titel: 'Was möglich ist – und was nicht',
        absaetze: [
          'Bei iPhones und vielen neueren Android-Handys und MacBooks sind die Daten verschlüsselt und fest an die Platine gebunden. Deshalb bringen wir das Originalgerät selbst wieder zum Laufen, statt nur den Speicher auszulesen. Für die Sicherung brauchen wir deinen Entsperrcode – Sperren umgehen wir nicht.',
          'Ist der Speicherchip selbst zerstört, lassen sich die Daten meist nicht mehr retten. Auch das sagen wir dir nach der Prüfung offen und ehrlich – können wir keine Daten retten, zahlst du nur die Diagnose.',
        ],
      },
      {
        titel: 'Warum Datenrettung bei Phone Doctor',
        absaetze: [
          'Datenrettung ist für uns keine Nebensache, sondern Handwerk auf der Platine: Fehlersuche, Messung und Mikrolöten auf Bauteil-Ebene. Seit über 10 Jahren und in mehr als 1.000 erfolgreichen Datenrettungen haben wir viele Geräte gerettet, die als „tot“ galten – zum Beispiel Handys im Boot-Loop oder nach einem Wasserschaden.',
          'Du sprichst direkt mit der Werkstatt in Frankfurt-Bergen-Enkheim, gegenüber dem Hessen-Center – ohne Einschicken und ohne Callcenter. Deine Daten behandeln wir vertraulich und geben sie nur an dich heraus.',
        ],
      },
    ],
    modelle: () => false,
    ohnePreise: true,
  },
  {
    slug: 'wasserschaden-reparatur-frankfurt',
    kurzname: 'Wasserschaden',
    geraet: 'Gerät',
    beimGeraet: 'bei einem Wasserschaden',
    titel: 'Wasserschaden-Reparatur Frankfurt: Handy & Laptop | Phone Doctor',
    h1: 'Wasserschaden-Reparatur in Frankfurt – Handy, iPhone, Laptop und MacBook',
    beschreibung:
      'Handy ins Wasser gefallen oder Getränk über den Laptop? Wasserschaden-Reparatur in Frankfurt: Platinenreinigung, Mikrolöten und Datenrettung – ohne Termin.',
    intro: [
      'Dein Handy ist ins Wasser gefallen oder du hast Kaffee über deinen Laptop gekippt? Dann zählt jede Stunde. Schalte das Gerät sofort aus, lade es nicht und bring es so schnell wie möglich zu uns – Reis oder Föhn helfen nicht, sondern verzögern nur.',
      'Bei Phone Doctor in Frankfurt öffnen wir dein Gerät, reinigen die Platine professionell von Feuchtigkeit und Korrosion und prüfen die Bauteile einzeln. Beschädigte Bauteile, Anschlüsse und Leiterbahnen reparieren wir mit Mikrolöten direkt auf der Platine. So lässt sich das Gerät häufig noch retten – und wenn nicht, versuchen wir, zumindest deine Daten zu sichern.',
    ],
    marken:
      'Wir reparieren Wasserschäden an iPhone, Samsung Galaxy und anderen Android-Handys, iPad und Tablets, MacBook Air und MacBook Pro, Windows-Laptops und Smartwatches.',
    probleme: [
      { kategorie: 'wasserschaden', titel: 'Handy ins Wasser gefallen', text: 'Toilette, Pool, Regen oder Waschmaschine: Wir öffnen das Handy, reinigen die Platine und tauschen beschädigte Bauteile.' },
      { kategorie: 'wasserschaden', titel: 'Getränk über Laptop oder MacBook', text: 'Kaffee, Saft oder Wasser auf der Tastatur – zuckerhaltige Flüssigkeiten greifen die Platine besonders schnell an. Sofort ausschalten und vorbeibringen.' },
      { kategorie: 'wasserschaden', titel: 'Gerät startet oder lädt nicht mehr', text: 'Nach Feuchtigkeit entstehen oft Kurzschlüsse. Wir finden die betroffenen Bauteile und reparieren sie per Mikrolöten.' },
      { kategorie: 'wasserschaden', titel: 'Korrosion nach älterem Wasserschaden', text: 'Funktioniert dein Gerät erst Wochen nach dem Wasserkontakt nicht mehr, ist oft Korrosion schuld – wir reinigen und reparieren die Platine.' },
      { kategorie: 'wasserschaden', titel: 'Kein Ton, kein Netz oder Kamera ausgefallen', text: 'Einzelne Funktionen fallen nach Nässe häufig aus. Wir prüfen Lautsprecher, Mikrofon, Kamera und Platine.' },
      { kategorie: 'wasserschaden', titel: 'Daten retten nach Wasserschaden', text: 'Lässt sich das Gerät nicht mehr retten, versuchen wir, zumindest deine Fotos und Daten zu sichern.' },
    ],
    faqs: [
      {
        frage: 'Was soll ich bei einem Wasserschaden sofort tun?',
        antwort:
          'Schalte das Gerät sofort aus, lade es nicht und drücke keine Tasten. Trockne es außen ab und bring es so schnell wie möglich vorbei – je früher wir die Platine reinigen, desto besser die Chancen.',
      },
      {
        frage: 'Hilft es, das Handy in Reis zu legen?',
        antwort:
          'Nein. Reis zieht die Feuchtigkeit nicht aus dem Inneren, und währenddessen arbeitet die Korrosion auf der Platine weiter. Besser: ausschalten und direkt zu uns bringen.',
      },
      {
        frage: 'Kann man ein Handy nach einem Wasserschaden noch retten?',
        antwort:
          'Häufig ja. Wir reinigen die Platine professionell und reparieren beschädigte Bauteile per Mikrolöten. Wie gut die Chancen stehen, sagen wir dir ehrlich, nachdem wir das Gerät geöffnet und geprüft haben.',
      },
      {
        frage: 'Was kostet eine Wasserschaden-Reparatur?',
        antwort:
          'Das hängt davon ab, welche Bauteile betroffen sind. Wir prüfen dein Gerät und nennen dir den Preis, bevor wir reparieren – erst nach deiner Zustimmung fangen wir an.',
      },
      {
        frage: 'Repariert ihr auch Laptops und MacBooks mit Wasserschaden?',
        antwort:
          'Ja. Gerade bei verschütteten Getränken auf der Tastatur ist schnelles Handeln wichtig. Wir reinigen das Mainboard, tauschen beschädigte Bauteile und bei Bedarf Tastatur oder Trackpad.',
      },
      {
        frage: 'Sind meine Daten nach einem Wasserschaden verloren?',
        antwort:
          'Nicht unbedingt. Auch wenn sich das Gerät nicht mehr dauerhaft retten lässt, können wir es oft so weit reparieren, dass wir deine Daten sichern können.',
      },
      ALLGEMEINE_FAQS[0],
    ],
    modelle: () => false,
    ohnePreise: true,
  },
  {
    slug: 'platinen-reparatur-frankfurt',
    kurzname: 'Platinen-Reparatur & Mikrolöten',
    geraet: 'Gerät',
    beimGeraet: 'bei der Platinen-Reparatur',
    titel: 'Platinen-Reparatur & Mikrolöten Frankfurt | Phone Doctor',
    h1: 'Platinen-Reparatur und Mikrolöten in Frankfurt',
    beschreibung:
      'Handy oder Laptop geht nicht an oder lädt nicht? Platinen-Reparatur in Frankfurt: Mikrolöten und Chip-Reparatur für iPhone, Android, MacBook & Laptop.',
    intro: [
      'Viele Fehler lassen sich nicht mit einem neuen Display oder Akku beheben, weil sie direkt auf der Platine liegen: Das Gerät geht nicht mehr an, startet ständig neu, lädt trotz neuer Ladebuchse nicht oder hat kein Netz mehr. Genau hier sind wir stark.',
      'Bei Phone Doctor in Frankfurt reparieren wir Platinen auf Chip-Ebene: Mit Mikrolöten tauschen wir einzelne Chips, Bauteile und Anschlüsse und reparieren beschädigte Leiterbahnen. Wo andere Werkstätten nur noch zum Neukauf raten, finden wir oft noch eine Lösung. Wir suchen zuerst die Ursache und sagen dir dann ehrlich, ob sich die Reparatur lohnt und was sie kostet.',
    ],
    marken:
      'Wir reparieren Platinen von iPhone, Samsung Galaxy und anderen Android-Handys, iPad und Tablets, MacBook Air und MacBook Pro sowie Windows-Laptops und Notebooks.',
    probleme: [
      { kategorie: 'platine', titel: 'Gerät geht nicht mehr an', text: 'Kein Lebenszeichen trotz geladenem Akku? Oft ist ein Bauteil auf der Platine durchgebrannt oder ein Kurzschluss die Ursache.' },
      { kategorie: 'platine', titel: 'Startet ständig neu', text: 'Bootschleifen und Neustarts entstehen häufig durch defekte Bauteile oder Lötstellen – wir finden und reparieren den Fehler.' },
      { kategorie: 'platine', titel: 'Lädt trotz neuer Ladebuchse nicht', text: 'Wenn eine neue Ladebuchse nicht hilft, liegt der Fehler meist im Ladechip auf der Platine. Den tauschen wir per Mikrolöten.' },
      { kategorie: 'platine', titel: 'Kein Netz, WLAN oder Bluetooth', text: 'Funkmodule und Antennenanschlüsse sitzen auf der Platine – wir prüfen und reparieren sie.' },
      { kategorie: 'platine', titel: 'Kein Bild trotz neuem Display', text: 'Bleibt der Bildschirm trotz neuem Display dunkel, ist oft die Schaltung für Bild oder Hintergrundbeleuchtung auf der Platine defekt.' },
      { kategorie: 'platine', titel: 'Laptop oder MacBook startet nicht', text: 'Mainboard-Fehler nach Sturz, Überhitzung oder Wasserschaden reparieren wir auf Bauteil-Ebene – oft günstiger als ein neues Mainboard.' },
    ],
    faqs: [
      {
        frage: 'Was ist Mikrolöten?',
        antwort:
          'Beim Mikrolöten tauschen oder reparieren wir winzige Bauteile, Chips und Leiterbahnen direkt auf der Platine eines Geräts. So lassen sich Fehler beheben, für die es kein einfaches Ersatzteil gibt.',
      },
      {
        frage: 'Welche Geräte repariert ihr auf Platinen-Ebene?',
        antwort:
          'iPhones, Samsung- und andere Android-Handys, iPads und Tablets, MacBooks sowie Windows-Laptops und Notebooks.',
      },
      {
        frage: 'Eine andere Werkstatt sagt, mein Gerät ist nicht mehr zu reparieren – könnt ihr helfen?',
        antwort:
          'Oft ja. Viele Werkstätten tauschen nur Ersatzteile. Wir reparieren direkt auf der Platine und finden deshalb häufig noch eine Lösung. Bring das Gerät einfach vorbei, wir prüfen es.',
      },
      {
        frage: 'Was kostet eine Platinen-Reparatur?',
        antwort:
          'Das hängt vom Fehler ab. Wir suchen zuerst die Ursache und nennen dir dann den Preis – erst nach deiner Zustimmung reparieren wir.',
      },
      {
        frage: 'Lohnt sich eine Platinen-Reparatur?',
        antwort:
          'In vielen Fällen ja, denn sie ist meist deutlich günstiger als ein neues Gerät oder ein neues Mainboard – und deine Daten bleiben in der Regel erhalten. Wenn es sich nicht lohnt, sagen wir dir das ehrlich.',
      },
      {
        frage: 'Wie lange dauert eine Platinen-Reparatur?',
        antwort:
          'Das hängt vom Fehler und den benötigten Bauteilen ab. Nach der Prüfung sagen wir dir, wann dein Gerät fertig ist.',
      },
      ALLGEMEINE_FAQS[0],
    ],
    modelle: () => false,
    ohnePreise: true,
  },
];

export function findeSeite(slug: string): ReparaturSeite | undefined {
  return REPARATUR_SEITEN.find((s) => s.slug === slug);
}

export function seiteFuerModell(m: DeviceModel): ReparaturSeite {
  const typ = geraeteTyp(m);
  const slug =
    typ === 'handy'
      ? m.brand === 'Apple'
        ? 'iphone-reparatur-frankfurt'
        : m.brand === 'Samsung'
          ? 'samsung-reparatur-frankfurt'
          : 'handy-reparatur-frankfurt'
      : typ === 'tablet'
        ? 'tablet-reparatur-frankfurt'
        : typ === 'mac'
          ? 'macbook-reparatur-frankfurt'
          : typ === 'konsole' || typ === 'controller'
            ? 'konsolen-reparatur-frankfurt'
            : typ === 'pc'
              ? 'pc-reparatur-frankfurt'
          : typ === 'notebook'
            ? 'laptop-reparatur-frankfurt'
            : 'smartwatch-reparatur-frankfurt';
  return findeSeite(slug)!;
}

export function modelleFuer(seite: ReparaturSeite): DeviceModel[] {
  return PRICE_DATA.filter(seite.modelle);
}

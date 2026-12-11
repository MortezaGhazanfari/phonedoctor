// Seiten für Orte im Umkreis der Werkstatt. Wichtig: Phone Doctor hat NUR die Werkstatt in der
// Borsigallee 37 (Frankfurt-Bergen-Enkheim). Die Seiten beschreiben ehrlich den Weg dorthin –
// keine Filialen, keine erfundenen Adressen. Fahrzeiten: Google Maps, gemessen am 11.12.2026
// (Donnerstag, ca. 16 Uhr). Entfernungen Luftlinie: berechnet aus den Koordinaten.

export interface Weg {
  von: string;
  mittel: 'oepnv' | 'auto';
  text: string;
}

export interface Region {
  slug: string;
  /** Kurzname für Links und Überschriften, z. B. „Maintal“. */
  ort: string;
  /** „aus Maintal“, „aus dem Frankfurter Osten“ */
  aus: string;
  /** „in Maintal“, „im Frankfurter Osten“ */
  in: string;
  titel: string;
  beschreibung: string;
  luftlinie: string;
  intro: string;
  ortsteile?: string;
  wege: Weg[];
  /** Startpunkt für den Google-Maps-Routenlink. */
  routeVon: string;
  /** schema.org areaServed */
  gebiet: { typ: 'City' | 'Place'; name: string }[];
}

export const MESSUNG = 'Fahrzeiten laut Google Maps, gemessen am 11.12.2026 (Donnerstagnachmittag). Je nach Uhrzeit, Verkehr und Fahrplan kann es länger oder kürzer dauern.';

export const REGIONEN: Region[] = [
  {
    slug: 'handy-reparatur-frankfurter-osten',
    ort: 'Frankfurter Osten',
    aus: 'aus dem Frankfurter Osten',
    in: 'im Frankfurter Osten',
    titel: 'Handy Reparatur Frankfurter Osten – Bergen-Enkheim | Phone Doctor',
    beschreibung:
      'Handy-Reparatur für Bergen-Enkheim, Seckbach, Fechenheim, Riederwald und Bornheim: Phone Doctor, Borsigallee 37, gegenüber dem Hessen-Center. Ohne Termin.',
    luftlinie: 'Seckbach ca. 2 km, Fechenheim ca. 2 km, Riederwald ca. 2 km, Bornheim ca. 3 km (Luftlinie)',
    intro:
      'Unsere Werkstatt liegt mitten im Frankfurter Osten: in der Borsigallee 37 in Bergen-Enkheim, direkt gegenüber dem Hessen-Center. Aus Seckbach, Fechenheim, Riederwald und Bornheim bist du mit der U-Bahn oder dem Bus schnell bei uns – ohne Termin.',
    ortsteile: 'Bergen-Enkheim, Seckbach, Fechenheim, Riederwald, Bornheim und Ostend',
    wege: [
      { von: 'Bornheim Mitte', mittel: 'oepnv', text: 'U4 ohne Umsteigen, ca. 14 Min.' },
      { von: 'Riederwald (Schäfflestraße)', mittel: 'oepnv', text: 'U4 oder U7 ohne Umsteigen, ca. 15 Min.' },
      { von: 'Seckbach', mittel: 'oepnv', text: 'Bus 44 ohne Umsteigen oder Bus und U4, ca. 25–30 Min.' },
      { von: 'Fechenheim', mittel: 'oepnv', text: 'Bus 551 ohne Umsteigen oder Bus 41 und 25, ca. 30 Min.' },
    ],
    routeVon: 'Frankfurt-Seckbach',
    gebiet: [
      { typ: 'Place', name: 'Bergen-Enkheim' },
      { typ: 'Place', name: 'Seckbach' },
      { typ: 'Place', name: 'Fechenheim' },
      { typ: 'Place', name: 'Riederwald' },
      { typ: 'Place', name: 'Bornheim' },
    ],
  },
  {
    slug: 'handy-reparatur-maintal',
    ort: 'Maintal',
    aus: 'aus Maintal',
    in: 'in Maintal',
    titel: 'Handy Reparatur für Maintal – direkt an der A66 | Phone Doctor',
    beschreibung:
      'Handy-Reparatur für Maintal: Phone Doctor in Frankfurt-Bergen-Enkheim, ca. 6 km von Bischofsheim über die A66 oder mit Bus 23/25. Ohne Termin, mit Garantie.',
    luftlinie: 'je nach Ortsteil ca. 3 bis 7 km Luftlinie',
    intro:
      'Wir haben keine Filiale in Maintal – aber unsere Werkstatt in Frankfurt-Bergen-Enkheim liegt direkt an der Stadtgrenze. Von Bischofsheim sind es nur rund 6 Straßenkilometer, von Dörnigheim gut 8.',
    ortsteile: 'Bischofsheim, Dörnigheim, Hochstadt und Wachenbuchen',
    wege: [
      { von: 'Maintal-Bischofsheim', mittel: 'auto', text: '5,7 km über die A66, ca. 7 Min. bei normalem Verkehr' },
      { von: 'Maintal-Bischofsheim (Hochstraße)', mittel: 'oepnv', text: 'Bus 23 oder 25 ohne Umsteigen, ca. 21 Min.' },
      { von: 'Maintal-Dörnigheim', mittel: 'auto', text: '8,3 km über die A66, ca. 10 Min.' },
      { von: 'Maintal-Dörnigheim (Frankfurter Straße)', mittel: 'oepnv', text: 'Bus X57 ohne Umsteigen, ca. 27 Min.' },
    ],
    routeVon: 'Maintal-Bischofsheim',
    gebiet: [{ typ: 'City', name: 'Maintal' }],
  },
  {
    slug: 'handy-reparatur-bad-vilbel',
    ort: 'Bad Vilbel',
    aus: 'aus Bad Vilbel',
    in: 'in Bad Vilbel',
    titel: 'Handy Reparatur für Bad Vilbel – Bus 551 direkt | Phone Doctor',
    beschreibung:
      'Handy-Reparatur für Bad Vilbel: Phone Doctor in Frankfurt-Bergen-Enkheim, mit Bus 551 ohne Umsteigen oder über die A66 erreichbar. Ohne Termin, mit Garantie.',
    luftlinie: 'ca. 4 km Luftlinie',
    intro:
      'Wir haben keine Filiale in Bad Vilbel. Unsere einzige Werkstatt liegt in Frankfurt-Bergen-Enkheim, gegenüber dem Hessen-Center – mit dem Bus 551 kommst du ohne Umsteigen zu uns.',
    wege: [
      { von: 'Bad Vilbel Bahnhof', mittel: 'oepnv', text: 'Bus 551 ohne Umsteigen, ca. 34 Min.; alternativ S6 und U7, ca. 50 Min.' },
      { von: 'Bad Vilbel Bahnhof', mittel: 'auto', text: '14,8 km über die A66, ca. 19 Min. im Feierabendverkehr' },
    ],
    routeVon: 'Bad Vilbel Bahnhof',
    gebiet: [{ typ: 'City', name: 'Bad Vilbel' }],
  },
  {
    slug: 'handy-reparatur-offenbach',
    ort: 'Offenbach',
    aus: 'aus Offenbach',
    in: 'in Offenbach',
    titel: 'Handy Reparatur für Offenbach – Bus 551 direkt | Phone Doctor',
    beschreibung:
      'Handy-Reparatur für Offenbach: Phone Doctor in Frankfurt-Bergen-Enkheim, ca. 8 km vom Marktplatz, mit Bus 551 ohne Umsteigen. Ohne Termin, 6 Monate Garantie.',
    luftlinie: 'ca. 5 km Luftlinie',
    intro:
      'Wir haben keine Filiale in Offenbach. Unsere einzige Werkstatt liegt auf der anderen Mainseite in Frankfurt-Bergen-Enkheim, gegenüber dem Hessen-Center – vom Offenbacher Marktplatz sind es rund 8 Straßenkilometer.',
    wege: [
      { von: 'Offenbach Marktplatz', mittel: 'oepnv', text: 'Bus 551 ohne Umsteigen, ca. 36 Min.; alternativ S-Bahn und U4/U7, ca. 37 Min.' },
      { von: 'Offenbach Marktplatz', mittel: 'auto', text: '7,6 km über Alt-Fechenheim, ca. 26 Min. im Feierabendverkehr' },
    ],
    routeVon: 'Offenbach am Main Marktplatz',
    gebiet: [{ typ: 'City', name: 'Offenbach am Main' }],
  },
  {
    slug: 'handy-reparatur-hanau',
    ort: 'Hanau',
    aus: 'aus Hanau',
    in: 'in Hanau',
    titel: 'Handy Reparatur für Hanau – über die A66 | Phone Doctor',
    beschreibung:
      'Handy-Reparatur für Hanau: Phone Doctor in Frankfurt-Bergen-Enkheim, über die A66 oder per Bahn erreichbar. Ersatzteil vorab per WhatsApp prüfen lassen.',
    luftlinie: 'ca. 12 km Luftlinie',
    intro:
      'Wir haben keine Filiale in Hanau. Unsere einzige Werkstatt liegt in Frankfurt-Bergen-Enkheim, gegenüber dem Hessen-Center, gut über die A66 erreichbar. Weil der Weg etwas weiter ist, lohnt sich vorher eine kurze WhatsApp: Dann wissen wir, ob das Ersatzteil für dein Modell vorrätig ist.',
    wege: [
      { von: 'Hanau Hauptbahnhof', mittel: 'auto', text: 'ca. 16–25 km über die A66, ca. 22 Min.' },
      { von: 'Hanau Hauptbahnhof', mittel: 'oepnv', text: 'RE59 und Bus 25, ca. 34 Min.; alternativ S8 oder RE85 und U7, ca. 46–50 Min.' },
    ],
    routeVon: 'Hanau Hauptbahnhof',
    gebiet: [{ typ: 'City', name: 'Hanau' }],
  },
];

export function findeRegion(slug: string): Region | undefined {
  return REGIONEN.find((r) => r.slug === slug);
}

export function routeLink(r: Region): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(r.routeVon)}&destination=${encodeURIComponent('Phone Doctor, Borsigallee 37, 60388 Frankfurt am Main')}`;
}

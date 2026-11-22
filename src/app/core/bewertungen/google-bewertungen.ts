// Echte Google-Rezensionen von Phone Doctor (Google Maps, Stand 22.11.2026), wörtlich übernommen.
// Keine Texte erfinden oder umschreiben. Sterne und Anzahl beim Aktualisieren aus Google Maps abschreiben.
// Bewusst kein aggregateRating im JSON-LD: Google wertet selbst eingebundene Bewertungen nicht aus.

export const GOOGLE_BEWERTUNG = {
  sterne: '4,7',
  anzahl: 'über 250', // bewusst gerundet, damit die Angabe nicht veraltet (Stand 22.11.2026: 252)
  stand: 'November 2026',
  url: 'https://maps.google.com/?cid=3590818545737842092',
};

export interface Rezension {
  name: string;
  text: string;
}

export const GOOGLE_REZENSIONEN: Rezension[] = [
  {
    name: 'Py Ta',
    text: 'Mehr als zufrieden, die Mitarbeiter sehr freundlich und kompetent. Reparatur hat weniger gekostet als ich dachte und zeitlich am selben Tag das Gerät wieder abgeholt. Kann die Jungs nur weiter empfehlen 🙂 macht weiter so !',
  },
  {
    name: 'K. Kaplan',
    text: 'Top Service! Inklusive Teile bestellen und Bildschirm austauschen hat alles zusammen nicht mal 24 Stunden gedauert. Ich komme gerne wieder und kann den Laden nur wärmstens empfehlen.',
  },
  {
    name: 'Farayola Omonojo',
    text: 'Dachte mit meinem iPad wäre es vorüber, nachdem ich mit dem Knie drauf gekommen bin, aber Gott sei Dank ist dem nicht so. Die Bearbeitung verlief genau so wie besprochen, das iPad ist wieder heil und ganz und das Preis-Leistungs-Verhältnis hat auch gestimmt. Bin beruhigt, dass ich bei künftigen Problemen immer einen Ort in der Nähe habe an den ich mich wenden kann.',
  },
  {
    name: 'MB. Y.',
    text: 'Top Service! War am Vortag kurz vor Ladenschluss da, das benötigte Ersatzteil wurde direkt bestellt. Schon am nächsten Tag war die Reparatur erledigt und mein Smartphone funktioniert einwandfrei. Kann den Service nur weiterempfehlen!',
  },
  {
    name: 'Mathias',
    text: 'Kompetenter Service und sehr freundlich. Würde ich weiter empfehlen. Die Preis-Leistung ist auch top.',
  },
  {
    name: 'Andreas Schomann',
    text: 'Die Jungs haben ordentliche Arbeit geleistet! Waren schnell und Kompetent. Würde ich immer wieder hin gehen!!',
  },
];

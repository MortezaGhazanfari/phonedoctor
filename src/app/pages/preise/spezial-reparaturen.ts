// Spezialreparaturen ohne Festpreis: Datenrettung, Wasserschaden und Platinen-/Chip-Reparatur.
// Erscheinen im Preisrechner bei jedem Gerät als Auswahl; der Preis wird nach dem Anschauen genannt.

export interface SpezialReparatur {
  id: string; // gleiche ID wie in der Preisliste, damit vorhandene Preise zusätzlich angezeigt werden
  label: string;
  titel: string;
  absaetze: string[];
  tipp: string;
  keywords: string[];
  seite: string; // Slug der ausführlichen Seite unter /reparatur/
}

export const SPEZIAL_REPARATUREN: SpezialReparatur[] = [
  {
    id: 'datenrettung',
    label: 'Datenrettung',
    titel: 'Datenrettung – auch wenn dein Gerät nicht mehr angeht',
    absaetze: [
      'Fotos, Chats, Kontakte und Dokumente sind oft wertvoller als das Gerät selbst. Datenrettung ist unsere Spezialität – seit über 10 Jahren und mit mehr als 1.000 erfolgreichen Datenrettungen: Wir arbeiten direkt auf der Platine und bringen defekte Geräte mit Mikrolöten und Reparaturen auf Chip-Ebene so weit zum Laufen, dass wir deine Daten sichern können – auch nach Sturz-, Wasser- oder Platinenschäden und wenn das Gerät kein Lebenszeichen mehr zeigt.',
      'Wie gut die Chancen stehen, sagen wir dir ehrlich, nachdem wir uns dein Gerät angeschaut haben. Auch den Preis nennen wir dir vorher – ohne deine Zustimmung machen wir nichts. Können wir keine Daten retten, zahlst du nur die Diagnose – beim Handy 30 €, bei Tablets, iPads, Notebooks und MacBooks 49 €. Deine Daten behandeln wir selbstverständlich vertraulich.',
    ],
    tipp: 'Wichtig: Setze das Gerät nicht selbst zurück und öffne es nicht – das kann die Chancen auf deine Daten verringern.',
    seite: 'datenrettung-frankfurt',
    keywords: ['datenrettung', 'daten retten', 'daten sichern', 'fotos retten', 'bilder retten', 'daten wichtig', 'daten weg', 'fotos weg'],
  },
  {
    id: 'wasserschaden',
    label: 'Wasserschaden',
    titel: 'Wasserschaden – schnell handeln lohnt sich',
    absaetze: [
      'Ist dein Gerät nass geworden, zählt jede Stunde: Schalte es aus, lade es nicht und bring es so schnell wie möglich vorbei – Reis oder Föhn helfen nicht, sondern verzögern nur. Wir öffnen das Gerät, reinigen die Platine professionell von Feuchtigkeit und Korrosion und prüfen die Bauteile einzeln.',
      'Beschädigte Bauteile, Anschlüsse und Leiterbahnen reparieren wir mit Mikrolöten direkt auf der Platine. So lässt sich das Gerät häufig noch retten – und wenn nicht, versuchen wir, zumindest deine Daten zu sichern. Den Preis nennen wir dir, nachdem wir das Gerät geprüft haben.',
    ],
    tipp: 'Tipp: Je schneller du kommst, desto besser die Chancen – am besten noch am selben Tag.',
    seite: 'wasserschaden-reparatur-frankfurt',
    keywords: ['wasser', 'nass', 'flüssigkeit', 'pool', 'meer', 'waschmaschine', 'toilette', 'regen', 'getränk', 'kaffee', 'korrosion'],
  },
  {
    id: 'platine',
    label: 'Platine / Mikrolöten',
    titel: 'Platinen-Reparatur und Mikrolöten',
    absaetze: [
      'Viele Fehler liegen nicht an einem Ersatzteil, sondern direkt auf der Platine: Das Gerät geht nicht mehr an, startet ständig neu, lädt trotz neuer Ladebuchse nicht oder hat kein Netz mehr. Genau hier sind wir stark – mit Mikrolöten und Arbeiten auf Chip-Ebene tauschen wir einzelne Chips, Bauteile und Anschlüsse und reparieren beschädigte Leiterbahnen.',
      'Wo andere Werkstätten nur noch zum Neukauf raten, finden wir oft noch eine Lösung. Wir suchen zuerst die Ursache und sagen dir dann ehrlich, ob sich die Reparatur lohnt und was sie kostet.',
    ],
    tipp: 'Bring dein Gerät einfach ohne Termin vorbei oder beschreib uns den Fehler kurz per WhatsApp.',
    seite: 'platinen-reparatur-frankfurt',
    keywords: ['platine', 'mainboard', 'mikrolöten', 'mikroloeten', 'löten', 'chip', 'geht nicht an', 'geht nicht mehr an', 'startet nicht', 'startet neu', 'bootloop', 'bleibt aus', 'ist tot', 'kein netz', 'kein empfang', 'kein wlan'],
  },
];

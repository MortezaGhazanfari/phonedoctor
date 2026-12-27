// Texte und FAQs für Konsolen, Controller, Notebooks, MacBooks (Reparaturen ohne Festpreis), iMacs und PCs.
// Die Fragen orientieren sich an den „Weitere Fragen“ der Google-Suche (Stand Dezember 2026).
// Regeln wie in detail-texte.ts: Diagnose-Preis nur aus preise/diagnose.ts (Handy 30 €, Tablet/Notebook 49 €), keine Reparaturzeiten nennen, Garantie nur
// bei Reparaturen mit Ersatzteil (nicht bei Wasserschaden, Datenrettung, Reinigung und Software).
import { diagnosePreisFuer } from '../preise/diagnose';
import type { DetailInhalt, Faq } from './detail-texte';
import { DetailKontext, preisText } from './detail-seiten';

const ORT = 'in der Borsigallee 37 in Frankfurt-Bergen-Enkheim (direkt gegenüber dem Hessen-Center)';

/** Reparaturen, für die wir keine Garantie-Aussage machen (keine Ersatzteile bzw. Wasserschaden). */
export const OHNE_GARANTIE = ['wasserschaden', 'datenrettung', 'luefter', 'waermeleitpaste', 'windows', 'macos', 'datenuebertragung'];
/** Reparaturen, bei denen Daten gelöscht werden können oder um die es gerade geht. */
export const DATEN_NICHT_SICHER = ['datenrettung', 'windows', 'macos', 'datenuebertragung'];

type Familie = 'konsole' | 'controller' | 'computer';

// --- kleine Grammatik- und Satzhelfer ---
const der = (k: DetailKontext) => k.reparatur.artikel;
const Der = (k: DetailKontext) => (k.reparatur.artikel === 'der' ? 'Der' : 'Die');
const den = (k: DetailKontext) => (k.reparatur.artikel === 'der' ? 'den' : 'die');
const beim = (k: DetailKontext) => (k.reparatur.artikel === 'der' ? 'beim' : 'bei der');

function familie(k: DetailKontext): Familie {
  if (k.typ === 'konsole') return 'konsole';
  if (k.typ === 'controller') return 'controller';
  return 'computer';
}

const istApple = (k: DetailKontext) => k.marke === 'Apple';
const istPlayStation = (k: DetailKontext) => k.marke === 'PlayStation';
const istPs5 = (k: DetailKontext) => /PlayStation 5/.test(k.name) && k.typ === 'konsole';
const istXbox = (k: DetailKontext) => k.marke === 'Xbox';
const istNintendo = (k: DetailKontext) => k.marke === 'Nintendo';
const istJoyCon = (k: DetailKontext) => /Joy-Con/.test(k.name);
const istImac = (k: DetailKontext) => /iMac/.test(k.name);
const istLaptop = (k: DetailKontext) => k.typ === 'notebook' || k.typ === 'mac';

/** „dein iMac“, „deine PlayStation 5“ … */
const dein = (k: DetailKontext) => `${k.sp.dein} ${k.name}`;
const deinAkk = (k: DetailKontext) => `${k.sp.deinAkk} ${k.name}`;
const deines = (k: DetailKontext) => `${k.sp.deines} ${k.name}`;
const deinem = (k: DetailKontext) => `${k.sp.deinem} ${k.name}`;
const deinemAkk = (k: DetailKontext) => `${k.sp.deinAkk} ${k.name}`;
const beimGeraet = (k: DetailKontext) => `${k.sp.beim} ${k.name}`;
const fuerGeraet = (k: DetailKontext) => `für ${k.sp.das} ${k.name}`;

function system(k: DetailKontext): string {
  return istApple(k) ? 'macOS' : 'Windows';
}

function backupComputer(k: DetailKontext): string {
  return istApple(k) ? 'mit Time Machine oder in der iCloud' : 'auf einer externen Festplatte oder in OneDrive';
}

function cloud(k: DetailKontext): string {
  if (istPlayStation(k)) return 'im Cloud-Speicher von PlayStation Plus';
  if (istNintendo(k)) return 'mit der Spielstand-Cloud von Nintendo Switch Online';
  if (istXbox(k)) return 'in der Xbox-Cloud – das passiert bei den meisten Spielen automatisch';
  return 'in der Steam Cloud';
}

function preisSatz(k: DetailKontext): string {
  if (!k.eintraege.length) {
    return `Den Preis für ${den(k)} ${k.reparatur.label} nennen wir dir, nachdem wir uns ${deinAkk(k)} angeschaut haben – ohne deine Zustimmung machen wir nichts`;
  }
  const preis = k.eintraege.length > 1 ? `ab ${k.ab} € (${preisText(k.eintraege)})` : preisText(k.eintraege);
  return `${Der(k)} ${k.reparatur.label} ${fuerGeraet(k)} kostet bei uns ${preis}`;
}

const mitGarantie = (k: DetailKontext) => !OHNE_GARANTIE.includes(k.reparatur.id);

function abschluss(k: DetailKontext): string {
  return mitGarantie(k) ? 'Ohne Termin und mit 6 Monaten Garantie auf Ersatzteil und Arbeit.' : 'Komm einfach ohne Termin vorbei.';
}

function intro(k: DetailKontext, problem: string, leistung: string): string[] {
  const satz = problem.charAt(0).toUpperCase() + problem.slice(1);
  return [`${satz} Bei Phone Doctor ${ORT} ${leistung}`, `${preisSatz(k)}. ${abschluss(k)}`];
}

function ablauf(k: DetailKontext, mitte: string, test: string): string[] {
  return [
    `Du bringst ${deinAkk(k)} ohne Termin vorbei. Wir schauen ${k.sp.es} uns an und nennen dir den Preis – ohne deine Zustimmung reparieren wir nichts.`,
    mitte,
    test,
    mitGarantie(k)
      ? `Du holst ${deinAkk(k)} ab – mit 6 Monaten Garantie auf Ersatzteil und Arbeit.`
      : `Du holst ${deinAkk(k)} ab, und wir erklären dir kurz, was wir gemacht haben.`,
  ];
}

// --- Fragen, die überall passen ---

function preisFaq(k: DetailKontext): Faq {
  return {
    frage: `Was kostet ${der(k)} ${k.reparatur.label} ${beimGeraet(k)}?`,
    antwort: k.eintraege.length
      ? `${preisSatz(k)}. Der Richtpreis gilt für die komplette Reparatur – Ersatzteil und Arbeit. Den genauen Preis bestätigen wir dir vor der Reparatur, ohne deine Zustimmung reparieren wir nichts.`
      : `Einen Festpreis gibt es dafür nicht, weil der Aufwand stark vom Gerät und vom Schaden abhängt. ${preisSatz(k)}. Eine erste Einschätzung bekommst du oft schon per WhatsApp, wenn du uns ein Foto oder eine kurze Beschreibung schickst.`,
  };
}

function garantieFaq(k: DetailKontext): Faq | null {
  if (!mitGarantie(k)) return null;
  return {
    frage: `Bekomme ich Garantie auf ${den(k)} ${k.reparatur.label}?`,
    antwort: `Ja. Auf ${den(k)} ${k.reparatur.label} ${beimGeraet(k)} bekommst du 6 Monate Garantie – auf das Ersatzteil und auf unsere Arbeit. Deine gesetzlichen Gewährleistungsrechte bleiben davon unberührt.`,
  };
}

function datenFaq(k: DetailKontext): Faq | null {
  if (DATEN_NICHT_SICHER.includes(k.reparatur.id)) return null;
  const f = familie(k);
  if (f === 'controller') {
    return {
      frage: `Muss ich ${deinAkk(k)} nach der Reparatur neu verbinden?`,
      antwort: istJoyCon(k)
        ? 'Meist nicht. Falls doch, steck den Joy-Con einfach seitlich an die Konsole – dann ist er sofort wieder gekoppelt.'
        : istXbox(k)
          ? 'Manchmal. Drück dazu die Verbindungstaste an der Konsole und danach die kleine Koppeltaste oben am Controller, oder verbinde ihn einmal per USB-Kabel.'
          : 'Manchmal. Verbinde den Controller dann einmal per USB-Kabel mit der Konsole und drück die PS-Taste – danach funktioniert er wieder kabellos.',
    };
  }
  if (f === 'konsole') {
    return {
      frage: `Bleiben meine Spiele und Spielstände erhalten?`,
      antwort: `In der Regel ja: Wir setzen ${deinAkk(k)} nicht zurück, Spiele, Spielstände und Einstellungen bleiben auf der Konsole. Sicherer ist es trotzdem, wichtige Spielstände vorher ${cloud(k)} zu sichern.`,
    };
  }
  return {
    frage: `Werden ${beim(k)} ${k.reparatur.label} meine Daten gelöscht?`,
    antwort: `Nein, in der Regel nicht: Wir setzen ${deinAkk(k)} nicht zurück, deine Dateien und Programme bleiben erhalten. Ein Backup vorab – zum Beispiel ${backupComputer(k)} – empfehlen wir trotzdem, wenn das noch möglich ist.`,
  };
}

function terminFaq(k: DetailKontext): Faq {
  return {
    frage: `Brauche ich für ${den(k)} ${k.reparatur.label} einen Termin?`,
    antwort: `Nein. Komm einfach während der Öffnungszeiten vorbei: Montag bis Freitag 09:30–17:30 Uhr, Samstag 11:00–17:00 Uhr. Wenn ein Ersatzteil nötig ist, schreib uns vorher kurz per WhatsApp – dann prüfen wir, ob es für ${deinAkk(k)} vorrätig ist.`,
  };
}

function ortFaq(k: DetailKontext): Faq {
  return {
    frage: `Wo kann ich in Frankfurt ${beimGeraet(k)} ${k.reparatur.verb} lassen?`,
    antwort:
      'Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main – in Bergen-Enkheim, direkt gegenüber dem Hessen-Center (nicht im Einkaufszentrum). Mit der U7 fährst du bis „Hessen-Center“, mit dem Auto über die A66. Auch aus Seckbach, Fechenheim, Bornheim, Maintal und Bad Vilbel bist du schnell bei uns. Einschicken musst du nichts.',
  };
}

function dauerFaq(k: DetailKontext): Faq {
  return {
    frage: `Wie lange dauert ${der(k)} ${k.reparatur.label} ${beimGeraet(k)}?`,
    antwort: `Das hängt vom Schaden ab und davon, ob ein Ersatzteil bestellt werden muss. Wir sagen dir vorab, wann ${dein(k)} fertig ist – frag am besten vorher kurz per WhatsApp nach. Einschicken und tagelang auf die Post warten musst du bei uns nicht.`,
  };
}

function versicherungFaq(k: DetailKontext): Faq {
  return {
    frage: `Zahlt meine Versicherung ${den(k)} ${k.reparatur.label}?`,
    antwort: `Das hängt von deinem Vertrag ab – etwa bei einer Elektronik- oder Geräteversicherung. Ist ${dein(k)} versichert, erstellen wir dir einen Kostenvoranschlag, den du bei deiner Versicherung einreichen kannst.`,
  };
}

function lohntFaq(k: DetailKontext): Faq {
  return {
    frage: `Lohnt sich ${der(k)} ${k.reparatur.label} ${beimGeraet(k)} noch?`,
    antwort: `Meistens ja – eine Reparatur kostet in der Regel deutlich weniger als ein neues Gerät, und du behältst ${deinAkk(k)} mit allen Daten und Einstellungen. Lohnt es sich bei deinem Gerät nicht mehr, sagen wir dir das ehrlich, bevor du etwas bezahlst.`,
  };
}

function marktFaq(k: DetailKontext): Faq {
  return {
    frage: `Kann ich ${deinAkk(k)} nicht einfach beim Elektronikmarkt oder Hersteller reparieren lassen?`,
    antwort: `Kannst du – dort wird das Gerät aber meist eingeschickt, und du wartest oft einige Wochen. Bei uns bringst du ${deinAkk(k)} direkt in die Werkstatt in Frankfurt, siehst den Preis vorher und sprichst mit den Leuten, die ${k.sp.es} reparieren.`,
  };
}

function sammeln(teile: (Faq | null)[]): Faq[] {
  const gesehen = new Set<string>();
  return teile.filter((f): f is Faq => {
    if (!f || gesehen.has(f.frage)) return false;
    gesehen.add(f.frage);
    return true;
  });
}

/** Gemeinsamer Schluss jeder FAQ-Liste. */
function schluss(k: DetailKontext, mitVersicherung = false): (Faq | null)[] {
  return [dauerFaq(k), datenFaq(k), garantieFaq(k), terminFaq(k), ortFaq(k), mitVersicherung ? versicherungFaq(k) : null];
}

// --- Konsolen ---

function hdmi(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(
      k,
      `${dein(k)} läuft, aber der Fernseher bleibt schwarz oder zeigt „Kein Signal“? Oft ist die HDMI-Buchse beschädigt – zum Beispiel, weil die Konsole mit eingestecktem Kabel umgefallen ist.`,
      `tauschen wir die HDMI-Buchse ${deines(k)}. Die Buchse ist auf die Hauptplatine gelötet – dafür braucht es Erfahrung mit Mikrolöten.`,
    ),
    anzeichenTitel: `Woran erkennst du eine defekte HDMI-Buchse?`,
    anzeichen: [
      'Kein Bild oder „Kein Signal“, obwohl die Konsole hörbar läuft',
      'Das Bild flackert, fällt kurz aus oder kommt nur, wenn du am Kabel wackelst',
      'Der HDMI-Stecker sitzt locker oder lässt sich nur schwer einstecken',
      'In der Buchse sind verbogene oder fehlende Kontakte zu sehen',
      'Mit einem anderen Kabel und Fernseher bleibt das Bild trotzdem schwarz',
    ],
    ablauf: ablauf(
      k,
      'Wir öffnen die Konsole, löten die defekte Buchse von der Hauptplatine und setzen eine neue ein. Dabei prüfen wir auch die Bauteile rund um die Buchse.',
      'Danach testen wir Bild und Ton an einem Fernseher – auch in hoher Auflösung.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: `Was tun, wenn HDMI ${beimGeraet(k)} nicht funktioniert?`,
        antwort:
          'Teste zuerst ein anderes HDMI-Kabel und einen anderen Eingang oder Fernseher. Bleibt das Bild schwarz, obwohl die Konsole hörbar startet, ist meist die HDMI-Buchse oder ein Bauteil dahinter defekt. Dann hilft nur die Reparatur.',
      },
      {
        frage: 'Kann man einen HDMI-Anschluss reparieren?',
        antwort: `Ja. Die HDMI-Buchse ${deines(k)} ist auf die Hauptplatine gelötet. Wir löten die beschädigte Buchse aus und eine neue ein – die Konsole muss also nicht ersetzt werden.`,
      },
      {
        frage: 'Welche Symptome zeigt ein defekter HDMI-Port?',
        antwort:
          'Typisch sind kein Bild oder „Kein Signal“, ein flackerndes Bild, Aussetzer beim Bewegen des Kabels und ein Stecker, der locker sitzt. Schau mit einer Taschenlampe in die Buchse: Verbogene oder fehlende Kontakte sind ein klares Zeichen.',
      },
      {
        frage: 'Wie merke ich, ob nur das HDMI-Kabel defekt ist?',
        antwort:
          'Probier ein anderes Kabel aus, das an einem anderen Gerät sicher funktioniert. Klappt es damit, war das Kabel schuld. Bleibt das Bild auch mit einem neuen Kabel und an einem anderen Fernseher schwarz, liegt es an der Konsole.',
      },
      {
        frage: `Warum hat ${dein(k)} auf einmal kein Bild mehr?`,
        antwort: `Häufig ist die HDMI-Buchse nach einem Sturz oder durch Ziehen am Kabel beschädigt. Seltener steckt ein Fehler auf der Platine dahinter, etwa am Chip, der das Bildsignal ausgibt. Wir schauen uns ${deinAkk(k)} an und sagen dir, was es ist.`,
      },
      {
        frage: 'Kann ich ohne HDMI-Kabel spielen?',
        antwort: istPs5(k)
          ? 'Über die PS-Remote-Play-App kannst du auf Handy, Tablet oder PC streamen – aber nur, wenn die Konsole bereits eingerichtet ist. Ein Ersatz für die Buchse ist das nicht.'
          : 'Nur eingeschränkt, etwa per Streaming auf Handy oder PC, wenn die Konsole bereits eingerichtet ist. Ein dauerhafter Ersatz für die Buchse ist das nicht.',
      },
      {
        frage: 'Wie verhindere ich, dass die HDMI-Buchse wieder kaputtgeht?',
        antwort:
          'Stell die Konsole so, dass sie nicht kippen kann, und lass das Kabel locker hängen. Zieh das Kabel immer gerade heraus und nie, wenn die Konsole bewegt wird.',
      },
      ...schluss(k),
    ]),
  };
}

function luefter(k: DetailKontext): DetailInhalt {
  const f = familie(k);
  const laut = f === 'konsole' ? 'Die Konsole' : `${k.sp.Es === 'Er' ? 'Der' : k.sp.Es === 'Sie' ? 'Die' : 'Das'} ${k.geraet}`;
  return {
    intro: intro(
      k,
      `${dein(k)} wird laut, heiß oder schaltet sich beim Spielen oder Arbeiten einfach ab? Meist sitzen Staub und Tierhaare im Lüfter und in den Kühlrippen.`,
      `reinigen wir Lüfter und Kühlsystem ${deines(k)} von innen – gründlicher, als es mit Druckluft von außen geht.`,
    ),
    anzeichenTitel: `Wann solltest du den Lüfter reinigen lassen?`,
    anzeichen: [
      `${laut} ist deutlich lauter als früher, vor allem unter Last`,
      'Die Luft, die hinten herauskommt, ist sehr heiß, oder das Gehäuse wird ungewöhnlich warm',
      f === 'konsole' ? 'Die Konsole schaltet sich beim Spielen ab oder zeigt eine Überhitzungswarnung' : 'Das Gerät wird langsam oder schaltet sich unter Last einfach ab',
      'In den Lüftungsschlitzen ist Staub zu sehen',
      'Der Lüfter klackert, schleift oder läuft gar nicht mehr an',
    ],
    ablauf: ablauf(
      k,
      'Wir öffnen das Gehäuse, bauen den Lüfter aus und reinigen Lüfter, Kühlrippen und Luftwege. Auf Wunsch erneuern wir dabei auch die Wärmeleitpaste.',
      'Danach prüfen wir Lüfter und Temperaturen unter Last.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: `Wie reinigt man den Lüfter ${deines(k)}?`,
        antwort:
          f === 'konsole' && istPs5(k)
            ? 'Von außen kannst du die Lüftungsschlitze vorsichtig aussaugen; bei der PS5 gibt es unter den Seitenabdeckungen außerdem zwei Staubfänger-Öffnungen. Für eine gründliche Reinigung muss die Konsole geöffnet werden – das übernehmen wir.'
            : 'Von außen kannst du die Lüftungsschlitze vorsichtig aussaugen oder mit Druckluft ausblasen – halte den Lüfter dabei fest, damit er nicht überdreht. Für eine gründliche Reinigung muss das Gehäuse geöffnet werden, das übernehmen wir.',
      },
      {
        frage: 'Kann ich den Lüfter ohne Ausbau reinigen?',
        antwort:
          'Teilweise: Druckluft oder ein Staubsauger an den Lüftungsschlitzen entfernt losen Staub. Festgesetzter Staub in den Kühlrippen bleibt dabei aber meist drin – dafür muss das Gerät geöffnet werden.',
      },
      {
        frage: `Was tun, wenn ${dein(k)} ständig überhitzt?`,
        antwort: `Stell ${k.sp.deinAkk} ${k.geraet} frei auf, mit Platz zu allen Seiten und nicht in einen geschlossenen Schrank. Hilft das nicht, ist das Kühlsystem meist verstaubt oder die Wärmeleitpaste ausgetrocknet. Beides beheben wir.`,
      },
      {
        frage: 'Wie oft sollte man den Lüfter reinigen lassen?',
        antwort:
          'Das hängt von der Umgebung ab: Mit Haustieren, Teppich oder Rauch setzt sich schneller Staub fest. Spätestens wenn das Gerät lauter oder heißer wird als früher, lohnt sich eine Reinigung.',
      },
      {
        frage: 'Was tun, wenn der Lüfter laut ist oder gar nicht mehr läuft?',
        antwort:
          'Ein lauter Lüfter ist meist verstaubt, ein klackernder oder schleifender oft verschlissen. Läuft der Lüfter gar nicht, solltest du das Gerät nicht weiter unter Last nutzen, damit es nicht überhitzt. Wir reinigen den Lüfter oder tauschen ihn, wenn er defekt ist.',
      },
      f === 'konsole'
        ? {
            frage: `Soll ${dein(k)} lieber liegen oder stehen?`,
            antwort:
              'Beides ist in Ordnung, solange die Lüftungsöffnungen frei bleiben. Wichtig sind ein paar Zentimeter Abstand zu Wand und Möbeln und kein Platz in einem geschlossenen Fach.',
          }
        : {
            frage: 'Wie lange halten Laptop- und PC-Lüfter?',
            antwort:
              'Oft viele Jahre. Staub verkürzt die Lebensdauer aber deutlich, weil der Lüfter schneller drehen muss. Eine Reinigung hält ihn leiser und schützt die anderen Bauteile vor Hitze.',
          },
      ...schluss(k),
    ]),
  };
}

function waermeleitpaste(k: DetailKontext): DetailInhalt {
  const ps5 = istPs5(k);
  return {
    intro: intro(
      k,
      `${dein(k)} wird trotz sauberem Lüfter sehr heiß, laut oder schaltet sich unter Last ab? Dann ist oft das Wärmeleitmittel zwischen Chip und Kühler ausgetrocknet.`,
      `erneuern wir die Wärmeleitpaste ${deines(k)} und reinigen dabei das Kühlsystem.`,
    ),
    anzeichenTitel: 'Wann sollte die Wärmeleitpaste erneuert werden?',
    anzeichen: [
      'Das Gerät wird unter Last sehr heiß und der Lüfter dreht ständig hoch',
      'Es schaltet sich beim Spielen oder bei rechenintensiven Aufgaben plötzlich ab',
      'Spiele oder Programme ruckeln, weil der Chip wegen Hitze heruntertaktet',
      'Eine Lüfter-Reinigung allein hat nicht geholfen',
    ],
    ablauf: ablauf(
      k,
      ps5
        ? 'Wir öffnen die Konsole, nehmen den Kühler ab, entfernen das alte Wärmeleitmittel sorgfältig und tragen neues auf. Dabei reinigen wir auch Lüfter und Kühlrippen.'
        : 'Wir öffnen das Gehäuse, nehmen den Kühler ab, entfernen die alte Wärmeleitpaste und tragen neue auf. Dabei reinigen wir auch Lüfter und Kühlrippen.',
      'Danach prüfen wir die Temperaturen unter Last.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: 'Wann muss man die Wärmeleitpaste wechseln?',
        antwort:
          'Es gibt keinen festen Zeitpunkt. Wird das Gerät deutlich heißer und lauter als früher, obwohl Lüfter und Luftwege sauber sind, ist die Wärmeleitpaste wahrscheinlich ausgetrocknet und sollte erneuert werden.',
      },
      {
        frage: 'Was passiert, wenn man die Wärmeleitpaste nicht erneuert?',
        antwort:
          'Die Wärme wird schlechter vom Chip zum Kühler geleitet. Das Gerät wird heißer und lauter, wird langsamer und schaltet sich im schlimmsten Fall zum Schutz ab. Dauerhafte Hitze belastet außerdem Bauteile und Lötstellen.',
      },
      {
        frage: 'Wie lange hält Wärmeleitpaste?',
        antwort:
          'Meist mehrere Jahre. Wie schnell sie austrocknet, hängt von der Paste, den Temperaturen und der Nutzung ab – Geräte, die oft unter Volllast laufen, brauchen eher eine Erneuerung.',
      },
      ps5
        ? {
            frage: 'Wärmeleitpaste oder Flüssigmetall – was ist bei der PS5 drin?',
            antwort:
              'Sony setzt bei der PS5 zwischen Chip und Kühler ab Werk Flüssigmetall ein. Das leitet Wärme sehr gut, ist aber elektrisch leitfähig – gerät es auf die Platine, kann es Bauteile beschädigen. Deshalb sollte das nur jemand mit Erfahrung erneuern.',
          }
        : {
            frage: 'Kann ich die Wärmeleitpaste selbst wechseln?',
            antwort: `Mit Erfahrung ja, aber dafür muss ${dein(k)} weit zerlegt werden. Zu viel oder zu wenig Paste, ein schief sitzender Kühler oder ein abgerissenes Kabel führen schnell zu neuen Problemen. Bei uns ist es in sicheren Händen.`,
          },
      {
        frage: 'Reicht nicht eine Lüfter-Reinigung?',
        antwort:
          'Oft hilft schon die Reinigung. Wird das Gerät danach immer noch sehr heiß, liegt es meist an ausgetrockneter Wärmeleitpaste. Wir schauen es uns an und sagen dir, was sinnvoll ist.',
      },
      ...schluss(k),
    ]),
  };
}

function laufwerk(k: DetailKontext): DetailInhalt {
  const ps5 = istPs5(k);
  return {
    intro: intro(
      k,
      `${dein(k)} erkennt keine Discs mehr, zieht sie nicht ein, wirft sie nicht aus oder macht dabei laute Geräusche?`,
      `reinigen oder reparieren wir das Laufwerk ${deines(k)}.`,
    ),
    anzeichenTitel: 'Woran erkennst du ein defektes Laufwerk?',
    anzeichen: [
      'Discs werden nicht oder nur manchmal erkannt',
      'Die Disc wird nicht eingezogen oder nicht mehr ausgeworfen',
      'Das Laufwerk klackert, rattert oder surrt laut',
      'Spiele laden sehr langsam oder brechen beim Lesen ab',
    ],
    ablauf: ablauf(
      k,
      ps5
        ? 'Wir öffnen die Konsole und prüfen Mechanik und Laser. Je nach Schaden reinigen wir das Laufwerk oder reparieren es. Das Laufwerk der PS5 ist an die Konsole gekoppelt – deshalb arbeiten wir mit der Laufwerkselektronik deiner Konsole weiter.'
        : 'Wir öffnen die Konsole und prüfen Mechanik und Laser. Je nach Schaden reinigen wir das Laufwerk oder reparieren es.',
      'Danach testen wir das Einziehen, Lesen und Auswerfen mit mehreren Discs.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: `Was kann ich tun, wenn das Laufwerk ${deines(k)} kaputt ist?`,
        antwort:
          'Probier zuerst eine andere, saubere Disc und starte die Konsole komplett neu. Wird weiterhin keine Disc erkannt oder wird sie nicht ausgeworfen, solltest du keine Gewalt anwenden. Bring die Konsole vorbei – oft reicht schon eine Reinigung.',
      },
      {
        frage: 'Reicht eine Reinigung oder muss das Laufwerk repariert werden?',
        antwort:
          'Werden Discs nur manchmal erkannt oder laden sie langsam, hilft oft eine Reinigung von Linse und Mechanik. Klemmt die Mechanik oder ist der Laser verschlissen, muss das Laufwerk repariert werden. Wir sagen dir vorher, was nötig ist.',
      },
      {
        frage: 'Meine Disc steckt fest – was soll ich tun?',
        antwort:
          'Nicht mit Werkzeug hineingreifen. Viele Konsolen haben eine Möglichkeit, die Disc manuell auszuwerfen, dafür muss aber meist das Gehäuse geöffnet werden. Bring die Konsole lieber vorbei, bevor Disc oder Mechanik beschädigt werden.',
      },
      {
        frage: 'Woran liegt es, dass Discs nicht gelesen werden?',
        antwort:
          'Häufig sind verschmutzte Linsen, Staub in der Mechanik oder ein verschlissener Laser schuld. Auch zerkratzte Discs oder ein Sturz der Konsole können dazu führen.',
      },
      ps5
        ? {
            frage: 'Kann man das Laufwerk der PS5 einfach austauschen?',
            antwort:
              'Nicht ohne Weiteres: Das Laufwerk ist bei der PS5 an die Hauptplatine gekoppelt. Ein anderes Laufwerk funktioniert nur, wenn die Elektronik deines Original-Laufwerks weiterverwendet wird. Darum kümmern wir uns.',
          }
        : null,
      ...schluss(k),
    ]),
  };
}

function netzteil(k: DetailKontext): DetailInhalt {
  const f = familie(k);
  return {
    intro: intro(
      k,
      `${dein(k)} geht gar nicht mehr an, schaltet sich plötzlich aus oder startet immer wieder neu? Häufig ist das Netzteil schuld.`,
      `prüfen wir das Netzteil ${deines(k)} und reparieren oder tauschen es.`,
    ),
    anzeichenTitel: 'Woran erkennst du ein defektes Netzteil?',
    anzeichen: [
      'Das Gerät zeigt gar keine Reaktion, keine Lampe leuchtet',
      'Es geht kurz an und sofort wieder aus',
      'Es startet unter Last neu oder schaltet sich ab',
      'Brummen, Pfeifen, Knacken oder ein verbrannter Geruch',
    ],
    ablauf: ablauf(
      k,
      'Wir prüfen Stromversorgung und Netzteil. Ist das Netzteil defekt, reparieren oder tauschen wir es.',
      f === 'konsole' ? 'Danach testen wir die Konsole unter Last, damit sie auch beim Spielen stabil läuft.' : 'Danach testen wir das Gerät unter Last, damit es auch bei voller Leistung stabil läuft.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: 'Wie äußert sich ein defektes Netzteil?',
        antwort:
          'Typisch sind: Das Gerät geht gar nicht an, startet kurz und geht wieder aus, schaltet sich unter Last ab oder startet immer wieder neu. Manchmal hört man ein Brummen oder Knacken oder riecht etwas Verbranntes – dann sofort den Stecker ziehen.',
      },
      {
        frage: f === 'konsole' ? `Was tun, wenn ${dein(k)} nicht mehr angeht?` : `Was tun, wenn ${dein(k)} nicht mehr startet?`,
        antwort:
          'Prüf zuerst Steckdose und Stromkabel, zieh den Stecker für ein paar Minuten und versuch es erneut. Geht das Gerät trotzdem nicht an, ist häufig das Netzteil defekt – manchmal auch ein Bauteil auf der Platine. Wir finden heraus, woran es liegt.',
      },
      {
        frage: 'Kann man Netzteile reparieren?',
        antwort:
          'Oft ja: Häufig sind einzelne Bauteile wie Kondensatoren oder Sicherungen defekt. Lohnt sich die Reparatur nicht, tauschen wir das Netzteil komplett.',
      },
      {
        frage: 'Was kann an einem Netzteil kaputtgehen?',
        antwort:
          'Meist altern Kondensatoren, Sicherungen brennen durch oder Bauteile werden durch Überspannung, Hitze oder Staub beschädigt. Auch ein Wasserschaden kann das Netzteil treffen.',
      },
      f === 'computer'
        ? {
            frage: 'Kann ich jedes Netzteil in jeden PC einbauen?',
            antwort:
              'Nein. Leistung, Anschlüsse für Mainboard und Grafikkarte sowie die Bauform müssen passen. Wir wählen ein passendes Netzteil aus – mit genug Reserven für deine Hardware.',
          }
        : {
            frage: 'Kann ich das Netzteil der Konsole selbst tauschen?',
            antwort:
              'Davon raten wir ab: Im Netzteil liegen auch nach dem Ausstecken noch gefährliche Spannungen an. Zudem muss das richtige Ersatzteil für dein Modell verbaut werden. Bei uns ist es sicher erledigt.',
          },
      {
        frage: 'Ist ein defektes Netzteil gefährlich?',
        antwort:
          'Es kann gefährlich werden, wenn es schmort, knackt oder verbrannt riecht. Dann den Stecker ziehen und das Gerät nicht mehr einschalten.',
      },
      ...schluss(k),
    ]),
  };
}

// --- Controller und Handheld-Sticks ---

function stickdrift(k: DetailKontext): DetailInhalt {
  const nintendo = istNintendo(k);
  return {
    intro: intro(
      k,
      `Deine Spielfigur läuft von allein, die Kamera dreht sich oder der Stick reagiert ungenau? Das ist Stick-Drift – der Analogstick ist verschlissen.`,
      `tauschen wir den verschlissenen Analogstick ${deines(k)}.`,
    ),
    anzeichenTitel: 'Woran erkennst du Stick-Drift?',
    anzeichen: [
      'Figur oder Kamera bewegen sich, obwohl du den Stick nicht berührst',
      'Der Stick reagiert ungenau, hakt oder springt',
      'In Menüs springt die Auswahl von allein',
      'Der Stick fühlt sich locker an oder federt nicht mehr richtig zurück',
    ],
    ablauf: ablauf(
      k,
      'Wir öffnen das Gerät, löten den alten Analogstick aus und setzen einen neuen ein.',
      'Danach testen wir beide Sticks in alle Richtungen und kalibrieren sie bei Bedarf.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: 'Kann man Stick-Drift reparieren?',
        antwort: `Ja. Meist ist das Stick-Modul verschlissen. Wir tauschen es gegen ein neues – danach funktioniert ${dein(k)} wieder präzise, und du musst keinen neuen kaufen.`,
      },
      {
        frage: 'Warum bekommt ein Controller Stick-Drift?',
        antwort:
          'In den meisten Analogsticks messen kleine Schleifkontakte die Position. Mit der Zeit nutzen sie sich ab, und Staub oder Schmutz setzen sich fest. Dann meldet der Stick eine Bewegung, obwohl du ihn nicht berührst.',
      },
      {
        frage: 'Wie teste ich, ob ich Stick-Drift habe?',
        antwort: nintendo
          ? 'Öffne an der Switch die Systemeinstellungen › Controller und Sensoren › Control-Sticks kalibrieren. Bewegt sich der Punkt, obwohl du den Stick nicht berührst, hast du Stick-Drift.'
          : 'Lass den Stick los und beobachte Menü oder Spiel: Bewegt sich die Auswahl oder die Kamera von allein, hast du Stick-Drift. Am PC kannst du den Controller zusätzlich mit einem Gamepad-Tester prüfen.',
      },
      {
        frage: 'Kann man Stick-Drift selbst reparieren?',
        antwort:
          'Reinigen mit Kontaktspray hilft manchmal kurzfristig, löst das Problem aber selten dauerhaft. Für einen Tausch muss der Stick ausgelötet werden – ohne Lötstation und Erfahrung wird dabei schnell die Platine beschädigt.',
      },
      nintendo
        ? {
            frage: 'Repariert Nintendo Joy-Con-Drift kostenlos?',
            antwort:
              'Nintendo bietet über seinen eigenen Reparaturservice für Joy-Con mit Drift teilweise eine kostenlose Reparatur an. Die Bedingungen und wie lange du auf das Gerät verzichten musst, erfährst du direkt bei Nintendo. Willst du nicht einschicken, tauschen wir den Stick bei uns vor Ort.',
          }
        : {
            frage: 'Ist Stick-Drift ein Garantiefall?',
            antwort:
              'Ist dein Controller noch recht neu, frag zuerst beim Händler oder Hersteller nach – innerhalb der gesetzlichen Gewährleistung kann Stick-Drift ein Mangel sein. Ist die Frist vorbei oder willst du nicht einschicken und warten, reparieren wir ihn bei uns.',
          },
      {
        frage: 'Hilft es, den Stick neu zu kalibrieren?',
        antwort:
          'Bei leichter Abweichung kann eine Kalibrierung oder eine größere Totzone im Spiel kurz helfen. Ist der Stick verschlissen, kommt der Drift aber zurück – dann hilft nur ein neuer Stick.',
      },
      {
        frage: 'Lohnt sich die Reparatur oder soll ich neu kaufen?',
        antwort: `Ein neuer ${k.typ === 'controller' ? 'Controller' : 'Stick'} ist meist deutlich teurer als der Tausch des Analogsticks. Zudem bleibt ${dein(k)} mit allem Zubehör erhalten.`,
      },
      ...schluss(k),
    ]),
  };
}

function tasten(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(
      k,
      `Eine Taste klemmt, reagiert nicht mehr oder ein Trigger hängt fest?`,
      `reparieren wir Tasten und Trigger ${deines(k)}.`,
    ),
    anzeichenTitel: 'Wann sollten Tasten oder Trigger repariert werden?',
    anzeichen: [
      'Eine Taste reagiert nicht oder nur bei festem Druck',
      'Tasten klemmen, kleben oder lösen doppelt aus',
      'Ein Trigger bleibt hängen oder federt nicht zurück',
      'Nach verschüttetem Getränk sind Tasten klebrig',
    ],
    ablauf: ablauf(
      k,
      'Wir öffnen das Gerät, reinigen die Kontakte und tauschen defekte Tasten, Federn oder Kontaktfolien.',
      'Danach testen wir alle Tasten und Trigger.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: 'Warum reagiert eine Taste nicht mehr?',
        antwort:
          'Meist sind die Kontakte unter der Taste verschmutzt oder abgenutzt. Auch klebrige Getränkereste oder eine gebrochene Feder können schuld sein.',
      },
      {
        frage: 'Kann man klebrige Tasten reinigen?',
        antwort:
          'Oberflächlich ja, mit einem leicht angefeuchteten Tuch. Ist Flüssigkeit ins Innere gelaufen, muss das Gerät geöffnet und gereinigt werden, sonst korrodieren die Kontakte.',
      },
      {
        frage: 'Mein Trigger bleibt hängen – was tun?',
        antwort: istPlayStation(k)
          ? 'Beim DualSense steckt hinter den Triggern eine Mechanik für die adaptiven Trigger. Klemmt sie, ist oft eine Feder gebrochen oder ein Zahnrad verrutscht. Wir öffnen den Controller und reparieren die Mechanik.'
          : 'Häufig ist eine Feder gebrochen oder herausgesprungen. Wir öffnen den Controller und setzen eine neue Feder ein.',
      },
      {
        frage: 'Kann ich den Controller selbst öffnen?',
        antwort:
          'Möglich, aber die Clips brechen leicht, und die Flachbandkabel im Inneren sind empfindlich. Wir haben passendes Werkzeug und Ersatzteile.',
      },
      lohntFaq(k),
      ...schluss(k),
    ]),
  };
}

// --- Display, Akku, Ladebuchse, Rückseite, Kopfhörerbuchse bei Konsolen und Controllern ---

function konsolenDisplay(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(
      k,
      `Gesprungenes Display, Streifen, schwarzes Bild oder ein Touchscreen, der nicht mehr reagiert?`,
      `tauschen wir das Display ${deines(k)}.`,
    ),
    anzeichenTitel: `Wann muss das Display ${deines(k)} getauscht werden?`,
    anzeichen: [
      'Risse oder Splitter im Glas',
      'Streifen, Flecken oder Pixelfehler',
      'Das Bild bleibt schwarz, obwohl die Konsole läuft',
      'Der Touchscreen reagiert nicht oder nur an manchen Stellen',
    ],
    ablauf: ablauf(k, 'Wir öffnen die Konsole, lösen das defekte Display und setzen das neue ein.', 'Danach testen wir Bild, Helligkeit und Touch.'),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: `Was kann ich tun, wenn der Bildschirm ${deines(k)} kaputt ist?`,
        antwort:
          'Funktioniert die Konsole im Dock noch, kannst du übergangsweise am Fernseher spielen. Ein gesprungenes Display solltest du bald tauschen lassen, damit keine Splitter herausbrechen und kein Staub eindringt.',
      },
      {
        frage: 'Kann man nur das Glas tauschen?',
        antwort:
          'Ist nur die äußere Scheibe gesprungen und das Bild darunter in Ordnung, kann je nach Modell das Glas allein getauscht werden. Sind Streifen oder Flecken zu sehen, muss das Display getauscht werden. Wir schauen es uns an.',
      },
      {
        frage: 'Wann lohnt sich eine Display-Reparatur?',
        antwort: `Fast immer, wenn die Konsole sonst funktioniert: Der Tausch kostet deutlich weniger als eine neue Konsole, und deine Spiele und Spielstände bleiben erhalten.`,
      },
      {
        frage: 'Kann ich das Display selbst tauschen?',
        antwort:
          'Davon raten wir ab: Das Display ist verklebt, die Flachbandkabel sind sehr empfindlich, und beim Öffnen kann der Akku beschädigt werden. Bei uns ist es sicher erledigt.',
      },
      {
        frage: 'Kann ich mit gesprungenem Display weiterspielen?',
        antwort:
          'Kurzfristig oft ja, aber Splitter können dich verletzen, und Risse werden größer. Eine Schutzfolie über dem Riss hilft übergangsweise.',
      },
      ...schluss(k, true),
    ]),
  };
}

function konsolenAkku(k: DetailKontext): DetailInhalt {
  const controller = k.typ === 'controller';
  return {
    intro: intro(
      k,
      `${dein(k)} ist schnell leer, schaltet sich plötzlich aus oder lädt nicht mehr richtig? Dann ist meist der Akku verschlissen.`,
      `tauschen wir den Akku ${deines(k)}.`,
    ),
    anzeichenTitel: `Wann braucht ${dein(k)} einen neuen Akku?`,
    anzeichen: [
      controller ? 'Der Controller ist nach kurzer Spielzeit leer' : 'Die Konsole hält im Handheld-Modus nur noch kurz durch',
      'Das Gerät schaltet sich bei Restladung plötzlich aus',
      'Der Ladestand springt oder das Laden dauert ewig',
      'Das Gehäuse wölbt sich – ein Zeichen für einen aufgeblähten Akku',
    ],
    ablauf: ablauf(k, 'Wir öffnen das Gerät, lösen den alten Akku und setzen einen neuen ein.', 'Danach testen wir Laden und Laufzeit.'),
    faqs: sammeln([
      preisFaq(k),
      controller && istPlayStation(k)
        ? {
            frage: `Wie lange hält der Akku im ${k.name}?`,
            antwort:
              'Ein neuer Controller-Akku hält je nach Spiel etwa einige bis gut zehn Stunden. Vibration, adaptive Trigger und eine helle Lichtleiste kosten viel Strom. Hält er nach einer vollen Ladung nur noch kurz, lohnt sich ein neuer Akku.',
          }
        : istNintendo(k)
          ? {
              frage: 'Wie lange hält der Akku einer Switch?',
              antwort:
                'Nintendo gibt je nach Modell und Spiel einige Stunden Akkulaufzeit an. Hält deine Switch deutlich kürzer als früher oder geht sie bei Restladung aus, ist der Akku verschlissen.',
            }
          : {
              frage: 'Wie lange hält ein Akku?',
              antwort: 'Meist einige Jahre. Häufiges Laden, Hitze und Tiefentladung lassen ihn schneller altern.',
            },
      {
        frage: 'Kann man den Akku selbst wechseln?',
        antwort:
          'Möglich, aber riskant: Das Gerät muss geöffnet werden, Kabel und Clips sind empfindlich, und ein beschädigter Lithium-Akku kann sich entzünden. Bei uns ist der Tausch sicher erledigt.',
      },
      {
        frage: `Warum geht der Akku ${deines(k)} so schnell leer?`,
        antwort:
          'Akkus verlieren mit jedem Ladezyklus etwas Kapazität. Nach einigen Jahren reicht eine Ladung deutlich kürzer – das ist normaler Verschleiß und lässt sich mit einem neuen Akku beheben.',
      },
      {
        frage: `Was tun, wenn ${dein(k)} nicht mehr lädt?`,
        antwort: istNintendo(k)
          ? 'Lade die Switch mindestens 30 Minuten mit dem Original-Netzteil. Halte dann die POWER-Taste etwa 12 Sekunden gedrückt und schalte sie wieder ein. Lädt sie dann immer noch nicht, sind Akku oder Ladebuchse defekt.'
          : 'Probier ein anderes Kabel und Netzteil. Lädt das Gerät weiterhin nicht, sind Akku oder Ladebuchse defekt – wir finden heraus, was es ist.',
      },
      {
        frage: 'Ist ein aufgeblähter Akku gefährlich?',
        antwort: 'Ja. Lade das Gerät dann nicht mehr, drück nicht auf das Gehäuse und bring es möglichst schnell zu uns.',
      },
      ...schluss(k),
    ]),
  };
}

function konsolenLadebuchse(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(
      k,
      `${dein(k)} lädt nur noch mit Wackeln, gar nicht mehr oder wird im Dock nicht erkannt?`,
      `reinigen oder tauschen wir die USB-C-Ladebuchse ${deines(k)}.`,
    ),
    anzeichenTitel: 'Woran erkennst du eine defekte Ladebuchse?',
    anzeichen: [
      'Das Gerät lädt nur in einer bestimmten Kabelposition',
      'Das Ladekabel sitzt locker oder fällt heraus',
      istNintendo(k) ? 'Die Switch wird im Dock nicht erkannt oder zeigt kein Bild am Fernseher' : 'Das Gerät wird per Kabel nicht mehr erkannt',
      'Die Buchse ist verschmutzt oder Kontakte sind verbogen',
    ],
    ablauf: ablauf(k, 'Wir öffnen das Gerät und prüfen die Buchse. Je nach Schaden reinigen wir sie oder löten eine neue ein.', 'Danach testen wir Laden und Datenverbindung.'),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: 'Wie erkenne ich, ob die Ladebuchse kaputt ist?',
        antwort:
          'Probier ein anderes Kabel und Netzteil. Lädt das Gerät nur bei bestimmten Kabelpositionen oder gar nicht, ist meist die Buchse defekt oder verschmutzt.',
      },
      istNintendo(k)
        ? {
            frage: 'Kann ich die Switch mit dem Handy-Ladekabel aufladen?',
            antwort:
              'Ja, über ein USB-C-Kabel lädt die Switch auch am Handy-Netzteil, aber meist langsamer. Für den Betrieb im Dock brauchst du das Original-Netzteil.',
          }
        : null,
      istNintendo(k)
        ? {
            frage: 'Warum lädt meine Switch, geht aber nicht an?',
            antwort:
              'Nach einer Tiefentladung braucht sie oft etwas länger am Netzteil. Halte dann die POWER-Taste etwa 12 Sekunden gedrückt und schalte sie neu ein. Geht sie trotzdem nicht an, kann ein Bauteil auf der Platine defekt sein, etwa der Ladechip.',
          }
        : null,
      {
        frage: 'Warum geht eine Ladebuchse kaputt?',
        antwort:
          'Durch Ziehen am Kabel, Stürze mit eingestecktem Kabel, Schmutz und Fusseln oder schlechte Ladekabel. Auch Feuchtigkeit kann die Kontakte angreifen.',
      },
      {
        frage: 'Was tun bei Wackelkontakt?',
        antwort:
          'Nicht weiter am Kabel wackeln – das kann Buchse und Platine weiter beschädigen. Oft reicht eine Reinigung; ist die Buchse ausgeleiert, tauschen wir sie.',
      },
      {
        frage: 'Kann ich die Buchse selbst reinigen?',
        antwort:
          'Vorsichtig mit einem Holzzahnstocher kannst du Fusseln entfernen – bitte nichts aus Metall verwenden. Hilft das nicht, reinigen wir die Buchse fachgerecht.',
      },
      lohntFaq(k),
      ...schluss(k),
    ]),
  };
}

function rueckseiteKonsole(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(k, `Gehäuse oder Rückseite ${deines(k)} gebrochen oder gesprungen?`, `tauschen wir die Rückseite ${deines(k)}.`),
    anzeichenTitel: 'Wann sollte die Rückseite getauscht werden?',
    anzeichen: ['Risse oder Brüche im Gehäuse', 'Abgebrochene Halterungen oder Clips', 'Lüftungsgitter beschädigt', 'Das Gehäuse schließt nicht mehr richtig'],
    ablauf: ablauf(k, 'Wir bauen alle Teile in die neue Rückschale um.', 'Danach prüfen wir Funktionen, Lüfter und Tasten.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Muss ich eine gebrochene Rückseite tauschen?', antwort: 'Ein Riss im Gehäuse lässt Staub und Feuchtigkeit hinein und kann Halterungen schwächen. Der Tausch schützt die Technik im Inneren.' },
      { frage: 'Kann ich die Rückseite selbst tauschen?', antwort: 'Möglich, aber im Inneren sitzen Akku und empfindliche Kabel. Wir erledigen das sicher.' },
      { frage: 'Bleibt alles andere gleich?', antwort: 'Ja, wir bauen nur die Schale um. Display, Speicher und deine Daten bleiben unverändert.' },
      lohntFaq(k),
      marktFaq(k),
      ...schluss(k),
    ]),
  };
}

function kopfhoererbuchse(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(k, `Kopfhörer werden nicht erkannt, der Ton knackt oder kommt nur auf einer Seite?`, `tauschen wir die Kopfhörerbuchse ${deines(k)}.`),
    anzeichenTitel: 'Woran erkennst du eine defekte Kopfhörerbuchse?',
    anzeichen: ['Kopfhörer werden nicht erkannt', 'Ton knackt oder kommt nur auf einer Seite', 'Der Stecker sitzt locker', 'Ton kommt weiter aus dem Lautsprecher, obwohl Kopfhörer stecken'],
    ablauf: ablauf(k, 'Wir öffnen das Gerät und tauschen die Buchse.', 'Danach testen wir den Ton mit Kopfhörern.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Liegt es wirklich an der Buchse?', antwort: 'Probier andere Kopfhörer. Klappt es damit auch nicht, ist meist die Buchse verschmutzt oder defekt.' },
      { frage: 'Kann man die Buchse reinigen?', antwort: 'Vorsichtig mit Druckluft oder einem Holzzahnstocher. Sind die Kontakte ausgeleiert, hilft nur der Tausch.' },
      { frage: 'Kann ich Bluetooth-Kopfhörer nutzen?', antwort: 'Bei vielen Konsolen ja – an der Switch Lite etwa über die Bluetooth-Audio-Einstellung. Die Buchse ist dann aber weiter defekt.' },
      lohntFaq(k),
      marktFaq(k),
      ...schluss(k),
    ]),
  };
}

// --- Notebooks, MacBooks, iMacs und PCs ---

function computerDisplay(k: DetailKontext): DetailInhalt {
  const imac = istImac(k);
  return {
    intro: intro(
      k,
      imac
        ? `Risse, Streifen, Flecken oder ein dunkles Bild am ${k.name}?`
        : `Gesprungenes Display, Streifen, Flecken oder ein schwarzes Bild?`,
      `tauschen wir das Display ${deines(k)}.`,
    ),
    anzeichenTitel: `Wann muss das Display ${deines(k)} getauscht werden?`,
    anzeichen: [
      'Risse, Splitter oder ein Fleck nach einem Stoß',
      'Streifen, Flecken, Farbfehler oder Pixelfehler',
      'Das Bild bleibt dunkel, obwohl das Gerät läuft',
      istLaptop(k) ? 'Das Bild flackert oder ist nur bei einem bestimmten Öffnungswinkel zu sehen' : 'Das Bild flackert oder fällt zeitweise aus',
    ],
    ablauf: ablauf(
      k,
      imac
        ? 'Wir lösen das verklebte Display vorsichtig vom Gehäuse, setzen das neue ein und verkleben es wieder.'
        : 'Wir öffnen das Gerät, bauen das defekte Display aus und setzen das neue ein.',
      'Danach testen wir Bild, Helligkeit und Kamera.',
    ),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: istLaptop(k) ? 'Kann man ein Laptop-Display reparieren?' : `Kann man das Display ${deines(k)} reparieren?`,
        antwort: `Ja. Bei Rissen, Streifen oder Flecken tauschen wir das Display ${deines(k)} gegen ein passendes Ersatzteil – der Rest des Geräts bleibt, wie er ist.`,
      },
      {
        frage: 'Wann lohnt sich eine Display-Reparatur?',
        antwort: `Wenn ${dein(k)} sonst gut läuft, fast immer. Bei sehr alten Geräten vergleichen wir den Preis ehrlich mit einem Neukauf und sagen dir, was sinnvoll ist.`,
      },
      {
        frage: 'Das Bild ist dunkel oder flackert – liegt es am Display?',
        antwort: istLaptop(k)
          ? 'Nicht immer: Auch ein beschädigtes Displaykabel im Scharnier oder ein Fehler auf der Platine kann schuld sein. Wir prüfen es und sagen dir, was es ist.'
          : 'Nicht immer: Auch Kabel, Hintergrundbeleuchtung oder die Grafikeinheit können schuld sein. Wir prüfen es und sagen dir, was es ist.',
      },
      istLaptop(k)
        ? {
            frage: 'Kann ich übergangsweise einen Monitor anschließen?',
            antwort: 'Ja. Über HDMI oder USB-C kannst du einen externen Bildschirm anschließen und so weiterarbeiten oder deine Daten sichern, bis das Display getauscht ist.',
          }
        : null,
      {
        frage: 'Kann man ein kaputtes LCD-Display reparieren?',
        antwort: 'Ein gebrochenes oder ausgelaufenes Panel lässt sich nicht reparieren – es wird getauscht. Liegt der Fehler an Kabel oder Beleuchtung, reicht manchmal eine kleinere Reparatur.',
      },
      {
        frage: 'Kann ich das Display selbst tauschen?',
        antwort: imac
          ? 'Davon raten wir ab: Das iMac-Display ist rundum verklebt und bricht beim Lösen leicht. Bei uns ist es sicher erledigt.'
          : 'Bei manchen Laptops ist es möglich, bei vielen sind Displays aber verklebt und die Kabel sehr empfindlich. Bei uns ist es sicher erledigt.',
      },
      ...schluss(k, true),
    ]),
  };
}

function computerAkku(k: DetailKontext): DetailInhalt {
  const mac = istApple(k);
  return {
    intro: intro(
      k,
      `${dein(k)} hält ohne Netzteil kaum noch durch, geht bei Restladung aus oder der Akku ist aufgebläht?`,
      `tauschen wir den Akku ${deines(k)}.`,
    ),
    anzeichenTitel: `Wann braucht ${dein(k)} einen neuen Akku?`,
    anzeichen: [
      'Die Laufzeit ist deutlich kürzer als früher',
      'Das Gerät schaltet sich bei Restladung plötzlich aus',
      mac ? 'macOS zeigt beim Batteriezustand „Service empfohlen“' : 'Windows meldet „Akku ersetzen“ oder lädt nicht mehr über einen bestimmten Wert',
      'Trackpad oder Gehäuse wölben sich – ein Zeichen für einen aufgeblähten Akku',
    ],
    ablauf: ablauf(k, 'Wir öffnen das Gehäuse, lösen den alten Akku und setzen einen neuen ein.', 'Danach prüfen wir Laden, Akkuanzeige und Laufzeit.'),
    faqs: sammeln([
      preisFaq(k),
      {
        frage: 'Wie erkenne ich, ob mein Laptop-Akku kaputt ist?',
        antwort: mac
          ? 'Öffne Apple-Menü › Systemeinstellungen › Batterie und schau beim Batteriezustand nach. Steht dort „Service empfohlen“, ist der Akku verschlissen.'
          : 'Öffne die Eingabeaufforderung und gib „powercfg /batteryreport“ ein. Der Bericht zeigt die ursprüngliche und die aktuelle Kapazität – liegt die aktuelle weit darunter, ist der Akku verschlissen.',
      },
      {
        frage: 'Wie viele Jahre hält ein Laptop-Akku?',
        antwort: 'Meist einige Jahre, je nach Nutzung und Ladezyklen. Hitze und dauerhaft 100 % Ladung lassen ihn schneller altern.',
      },
      {
        frage: 'Kann ich den Laptop-Akku selbst wechseln?',
        antwort: 'Bei älteren Modellen war der Akku oft herausnehmbar. Bei den meisten aktuellen Laptops ist er verschraubt oder verklebt – dann muss das Gehäuse geöffnet werden. Das erledigen wir sicher.',
      },
      {
        frage: 'Kann ich den Laptop mit defektem Akku weiter benutzen?',
        antwort: 'Am Netzteil oft ja. Ist der Akku aber aufgebläht, solltest du das Gerät nicht mehr benutzen und nicht laden – der Akku kann Gehäuse und Trackpad beschädigen und im schlimmsten Fall Feuer fangen.',
      },
      {
        frage: 'Werden beim Akkutausch die Daten gelöscht?',
        antwort: 'Nein. Der Akku hat mit deinen Daten nichts zu tun – Dateien und Programme bleiben erhalten.',
      },
      ...schluss(k),
    ]),
  };
}

function computerTastatur(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(k, `Tasten klemmen, reagieren nicht mehr oder lösen doppelt aus?`, `tauschen wir die Tastatur ${deines(k)}.`),
    anzeichenTitel: 'Wann muss die Tastatur getauscht werden?',
    anzeichen: ['Einzelne Tasten reagieren nicht oder nur schwer', 'Tasten lösen doppelt aus oder schreiben von selbst', 'Nach verschüttetem Getränk kleben oder klemmen Tasten', 'Tasten sind abgebrochen oder fehlen'],
    ablauf: ablauf(k, 'Wir bauen die alte Tastatur aus und setzen eine passende neue ein.', 'Danach testen wir alle Tasten und die Beleuchtung.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Kann man eine Laptop-Tastatur austauschen?', antwort: `Ja. Bei vielen Laptops ist die Tastatur mit dem Gehäuse verbunden oder vernietet – dann tauschen wir das ganze Oberteil. Wir sagen dir vorher, was bei ${deinem(k)} nötig ist.` },
      { frage: 'Was tun, wenn die Tastatur nicht mehr funktioniert?', antwort: 'Starte das Gerät neu und prüfe, ob es an der Software liegt. Funktioniert eine externe USB-Tastatur, die eingebaute aber nicht, ist die Tastatur oder ihr Kabel defekt.' },
      { frage: 'Kann man einzelne Tasten tauschen?', antwort: 'Manchmal: Sind nur Kappe oder Halterung abgebrochen, lässt sich die einzelne Taste ersetzen. Reagiert sie elektrisch nicht mehr, muss meist die Tastatur getauscht werden.' },
      { frage: 'Ich habe etwas über die Tastatur gekippt – was tun?', antwort: 'Sofort ausschalten, Netzteil abziehen und das Gerät zeltförmig aufstellen, damit die Flüssigkeit abläuft. Nicht föhnen und nicht einschalten – bring es schnell zu uns.' },
      lohntFaq(k),
      ...schluss(k),
    ]),
  };
}

function computerLadebuchse(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(k, `${dein(k)} lädt nur noch mit Wackeln oder gar nicht mehr?`, `reparieren oder tauschen wir die Ladebuchse ${deines(k)}.`),
    anzeichenTitel: 'Woran erkennst du eine defekte Ladebuchse?',
    anzeichen: ['Das Gerät lädt nur in einer bestimmten Steckerposition', 'Der Stecker sitzt locker', 'Die Ladeanzeige springt an und aus', 'Der Akku wird trotz Netzteil leer'],
    ablauf: ablauf(k, 'Wir öffnen das Gerät, prüfen Buchse und Ladeelektronik und tauschen die Buchse.', 'Danach testen wir das Laden mit dem Netzteil.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Was soll man machen, wenn der Laptop nicht mehr lädt?', antwort: 'Probier ein anderes Netzteil oder Kabel und eine andere Steckdose. Lädt er weiterhin nicht, sind Ladebuchse, Akku oder Ladeelektronik defekt – wir finden heraus, was es ist.' },
      { frage: 'Wie erkenne ich, ob die Ladebuchse kaputt ist?', antwort: 'Wenn das Laden vom Winkel des Steckers abhängt, der Stecker locker sitzt oder die Ladeanzeige flackert, ist meist die Buchse schuld.' },
      { frage: 'Warum geht die Ladebuchse kaputt?', antwort: 'Durch Ziehen am Kabel, Stolpern über das Kabel, Stürze mit eingestecktem Stecker oder ausgeleierte Kontakte nach vielen Jahren.' },
      { frage: 'Was tun bei Wackelkontakt?', antwort: 'Nicht weiter am Stecker wackeln – das kann Lötstellen auf der Platine beschädigen. Bring das Gerät lieber zeitnah vorbei.' },
      { frage: 'Kann man eine USB-C-Buchse ersetzen?', antwort: 'Ja. Je nach Modell sitzt sie auf einer kleinen Zusatzplatine oder ist auf die Hauptplatine gelötet. Beides können wir.' },
      ...schluss(k),
    ]),
  };
}

function scharnier(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(k, `Der Deckel wackelt, knackt beim Öffnen oder das Scharnier ist gebrochen?`, `reparieren wir das Scharnier ${deines(k)}.`),
    anzeichenTitel: 'Woran erkennst du ein defektes Scharnier?',
    anzeichen: ['Der Bildschirm kippt nach hinten oder bleibt nicht stehen', 'Knacken oder Knirschen beim Auf- und Zuklappen', 'Das Gehäuse wölbt sich oder reißt am Scharnier auf', 'Das Display flackert beim Bewegen des Deckels'],
    ablauf: ablauf(k, 'Wir öffnen das Gehäuse, tauschen die Scharniere und reparieren oder ersetzen die Halterungen im Gehäuse.', 'Danach prüfen wir Öffnungswinkel, Display und Kabel.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Was kann ich tun, wenn das Scharnier meines Laptops kaputt ist?', antwort: 'Klapp das Gerät so wenig wie möglich auf und zu und schließ es lieber an einen Monitor an. Jede Bewegung kann Gehäuse und Displaykabel weiter beschädigen.' },
      { frage: 'Kann man ein kaputtes Scharnier reparieren?', antwort: 'Ja. Meist brechen die Halterungen im Kunststoffgehäuse aus. Wir tauschen die Scharniere und reparieren oder ersetzen die Halterungen.' },
      { frage: 'Warum geht ein Scharnier kaputt?', antwort: 'Durch häufiges einseitiges Öffnen an einer Ecke, Stürze oder schwergängige Scharniere, die das Gehäuse mit der Zeit aufbrechen.' },
      { frage: 'Ist das Displaykabel dabei auch betroffen?', antwort: 'Manchmal. Das Kabel läuft durch das Scharnier und kann bei einem Defekt beschädigt werden. Flackert das Bild, prüfen wir das Kabel mit.' },
      lohntFaq(k),
      ...schluss(k),
    ]),
  };
}

function ssd(k: DetailKontext): DetailInhalt {
  const imac = istImac(k);
  return {
    intro: intro(
      k,
      imac
        ? `Dein ${k.name} braucht ewig zum Starten und Programme laden quälend langsam? Ältere iMacs haben oft noch eine Festplatte oder ein Fusion Drive.`
        : `${dein(k)} ist langsam, der Speicher voll oder die alte Festplatte macht Probleme?`,
      `bauen wir eine schnelle SSD in ${deinAkk(k)} ein und übertragen auf Wunsch dein System und deine Daten.`,
    ),
    anzeichenTitel: 'Wann lohnt sich eine neue SSD?',
    anzeichen: ['Das Starten dauert mehrere Minuten', 'Programme öffnen sich langsam, alles hängt', 'Der Speicher ist ständig voll', 'Die alte Festplatte klackert oder meldet Fehler'],
    ablauf: ablauf(
      k,
      'Wir bauen eine passende SSD ein und übertragen dein bisheriges System mit allen Daten – oder installieren das System neu, wenn du das möchtest.',
      'Danach prüfen wir Start, Geschwindigkeit und deine Daten.',
    ),
    faqs: sammeln([
      preisFaq(k),
      { frage: imac ? 'Kann man beim iMac eine SSD nachrüsten?' : 'Kann man eine SSD nachrüsten?', antwort: imac ? 'Bei iMacs mit Intel-Prozessor meist ja – dafür muss das verklebte Display abgenommen werden. Bei iMacs mit Apple-Chip ist der Speicher fest verbaut.' : 'Bei den meisten Laptops und PCs ja. Bei manchen sehr dünnen Geräten ist der Speicher fest verlötet – das prüfen wir vorher.' },
      { frage: 'Bleiben meine Daten beim SSD-Einbau erhalten?', antwort: 'Ja, wenn du möchtest: Wir übertragen dein bisheriges System mit allen Dateien und Programmen auf die neue SSD. Die alte Festplatte bekommst du zurück.' },
      { frage: 'Wie viel schneller wird das Gerät mit SSD?', antwort: 'Gegenüber einer klassischen Festplatte deutlich: Start, Programme und Dateien öffnen sich oft um ein Vielfaches schneller. Gerade ältere Geräte fühlen sich danach wie neu an.' },
      { frage: 'Wie viele Jahre hält eine SSD?', antwort: 'Bei normaler Nutzung in der Regel viele Jahre. Moderne SSDs sind für sehr viele Schreibvorgänge ausgelegt – im Alltag wird diese Grenze selten erreicht.' },
      { frage: 'Hat eine SSD Nachteile?', antwort: 'Pro Gigabyte ist sie teurer als eine Festplatte, und bei einem Defekt ist eine Datenrettung oft schwieriger. Deshalb gilt auch mit SSD: regelmäßig ein Backup machen.' },
      { frage: 'Wie groß sollte die neue SSD sein?', antwort: 'Das hängt davon ab, wie viel du speicherst. Wir schauen, wie voll dein bisheriger Speicher ist, und empfehlen dir eine Größe mit genug Reserve.' },
      ...schluss(k),
    ]),
  };
}

function ram(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(
      k,
      `${dein(k)} wird langsam, sobald mehrere Programme oder Browser-Tabs offen sind?`,
      `rüsten wir den Arbeitsspeicher ${deines(k)} auf – sofern er nicht fest verlötet ist.`,
    ),
    anzeichenTitel: 'Wann lohnt sich mehr Arbeitsspeicher?',
    anzeichen: ['Das Gerät wird mit mehreren offenen Programmen zäh', 'Der Arbeitsspeicher ist im Task-Manager oft fast voll', 'Programme stürzen ab oder laden ständig neu', 'Spiele oder Bildbearbeitung ruckeln'],
    ablauf: ablauf(k, 'Wir prüfen, welcher Arbeitsspeicher passt und wie viele Steckplätze frei sind, und setzen die neuen Module ein.', 'Danach prüfen wir, ob der gesamte Speicher erkannt wird und stabil läuft.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Ist es sinnvoll, den Arbeitsspeicher zu erweitern?', antwort: 'Ja, wenn der Speicher im Alltag oft voll ist. Dann wird das Gerät spürbar flüssiger. Ist dagegen eine alte Festplatte die Bremse, bringt eine SSD mehr.' },
      { frage: 'Kann man RAM einfach aufrüsten?', antwort: 'Bei den meisten PCs und vielen Laptops ja. Bei vielen dünnen Laptops und allen Macs mit Apple-Chip ist der Arbeitsspeicher aber fest verlötet. Wir prüfen das vorher.' },
      { frage: 'Wie viel RAM braucht man für Windows 11?', antwort: 'Microsoft verlangt mindestens 4 GB. Für flüssiges Arbeiten empfehlen wir 8 GB, für Spiele, Bild- und Videobearbeitung eher 16 GB oder mehr.' },
      { frage: 'Kann ich unterschiedliche RAM-Module mischen?', antwort: 'Oft funktioniert es, aber nicht immer optimal: Am besten laufen gleiche Module paarweise. Wir wählen passende Riegel aus.' },
      { frage: 'Was bringt 32 GB RAM statt 16 GB?', antwort: 'Für Büro, Surfen und die meisten Spiele reichen 16 GB. 32 GB lohnen sich vor allem bei Videoschnitt, großen Projekten oder vielen gleichzeitig laufenden Programmen.' },
      { frage: 'Warum ist Arbeitsspeicher gerade so teuer?', antwort: 'Die Preise für Speicherchips schwanken stark und sind zuletzt deutlich gestiegen. Deshalb nennen wir dir den aktuellen Preis, bevor wir bestellen.' },
      ...schluss(k),
    ]),
  };
}

function grafikkarte(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(
      k,
      `Bildfehler, Abstürze in Spielen oder einfach mehr Leistung gewünscht?`,
      `tauschen wir die Grafikkarte ${deines(k)} oder bauen deine neue Karte ein.`,
    ),
    anzeichenTitel: 'Woran erkennst du eine defekte Grafikkarte?',
    anzeichen: ['Bildfehler, bunte Pixel oder Streifen', 'Abstürze oder schwarzer Bildschirm in Spielen', 'Der Lüfter der Grafikkarte dreht laut hoch oder gar nicht', 'Kein Bild, obwohl der PC hörbar läuft'],
    ablauf: ablauf(k, 'Wir prüfen Netzteil, Anschlüsse und Platz im Gehäuse, bauen die Karte ein und installieren die Treiber.', 'Danach testen wir die Karte unter Last.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Kann man eine Grafikkarte nachrüsten?', antwort: 'Bei Desktop-PCs meist ja. Wichtig sind ein freier Steckplatz, genug Platz im Gehäuse und ein Netzteil mit ausreichend Leistung und passenden Steckern. Bei Laptops ist die Grafik fest verbaut.' },
      { frage: 'Passt jede Grafikkarte in jeden PC?', antwort: 'Nein. Länge der Karte, Netzteil-Leistung, Stromanschlüsse und Prozessor müssen passen. Wir prüfen das vorher, damit nichts bremst oder überlastet wird.' },
      { frage: 'Ist der Einbau einer Grafikkarte schwer?', antwort: 'Mechanisch nicht, aber Netzteil, Treiber und Kühlung müssen stimmen. Wir übernehmen den Einbau und testen die Karte unter Last.' },
      { frage: 'Wie äußert sich eine kaputte Grafikkarte?', antwort: 'Typisch sind Bildfehler, Abstürze bei Spielen, ein schwarzer Bildschirm oder ein PC, der zwar läuft, aber kein Bild ausgibt.' },
      { frage: 'Was ist wichtiger – Prozessor oder Grafikkarte?', antwort: 'Für Spiele meist die Grafikkarte, für viele andere Aufgaben der Prozessor. Am besten passen beide zueinander – wir beraten dich.' },
      ...schluss(k),
    ]),
  };
}

function betriebssystem(k: DetailKontext): DetailInhalt {
  const mac = k.reparatur.id === 'macos';
  return {
    intro: intro(
      k,
      mac
        ? `${dein(k)} ist langsam, startet nicht mehr richtig oder soll für einen neuen Besitzer frisch eingerichtet werden?`
        : `${dein(k)} ist langsam, voller Fehlermeldungen, hat einen Virus oder startet nicht mehr richtig?`,
      `installieren wir ${mac ? 'macOS' : 'Windows'} auf ${deinemAkk(k)} neu – auf Wunsch mit Sicherung und Rückspielen deiner Daten.`,
    ),
    anzeichenTitel: `Wann lohnt sich eine Neuinstallation von ${mac ? 'macOS' : 'Windows'}?`,
    anzeichen: mac
      ? ['Der Mac ist sehr langsam, obwohl die Hardware in Ordnung ist', 'Der Mac startet nicht mehr oder bleibt beim Apfel hängen', 'Updates schlagen immer wieder fehl', 'Du willst den Mac verkaufen oder weitergeben']
      : ['Windows startet sehr langsam oder hängt sich auf', 'Bluescreens, Fehlermeldungen oder Updates, die nicht durchlaufen', 'Viren, Werbung oder unbekannte Programme', 'Die automatische Reparatur läuft in einer Schleife'],
    ablauf: [
      `Du bringst ${deinAkk(k)} ohne Termin vorbei. Wir besprechen, welche Daten und Programme du brauchst, und nennen dir den Preis.`,
      'Wir sichern deine Daten, installieren das System neu und richten es ein.',
      'Danach spielen wir deine Dateien zurück und installieren auf Wunsch deine wichtigsten Programme.',
      'Du holst dein Gerät ab und wir erklären dir kurz, was wir gemacht haben.',
    ],
    faqs: sammeln([
      preisFaq(k),
      mac
        ? { frage: 'Was passiert, wenn ich macOS neu installiere?', antwort: 'Über die macOS-Wiederherstellung wird nur das System neu aufgespielt – deine Dateien bleiben dabei normalerweise erhalten. Willst du den Mac komplett zurücksetzen, wird vorher alles gelöscht. Wir besprechen vorher, was du möchtest.' }
        : { frage: 'Wird alles gelöscht, wenn ich Windows neu installiere?', antwort: 'Bei einer sauberen Neuinstallation ja. Deshalb sichern wir deine Daten vorher und spielen sie danach zurück. Programme müssen neu installiert werden.' },
      mac
        ? { frage: 'Wie kann ich macOS komplett neu installieren?', antwort: 'Über die macOS-Wiederherstellung: Bei Macs mit Apple-Chip hältst du beim Start den Einschaltknopf gedrückt und wählst „Optionen“, bei Intel-Macs drückst du beim Start Befehl + R. Dort kannst du macOS neu installieren – vorher unbedingt ein Backup machen.' }
        : { frage: 'Kann man Windows neu installieren, ohne Daten zu verlieren?', antwort: 'Mit „Diesen PC zurücksetzen“ und der Option „Eigene Dateien beibehalten“ bleiben deine Dateien erhalten, Programme aber nicht. Sicherer ist ein Backup vorher – das übernehmen wir für dich.' },
      mac
        ? { frage: 'Warum kann ich macOS nicht neu installieren?', antwort: 'Häufige Gründe sind eine fehlende Internetverbindung, eine defekte SSD, eine Apple-ID-Sperre oder ein zu altes Wiederherstellungssystem. Wir finden heraus, woran es liegt.' }
        : { frage: 'Brauche ich einen neuen Lizenzschlüssel?', antwort: 'Meist nicht: Bei den meisten Geräten ist die Windows-Lizenz digital an die Hardware gebunden und wird nach der Neuinstallation automatisch wieder aktiviert.' },
      mac
        ? { frage: 'Soll ich meinen Mac neu aufsetzen oder die Daten migrieren?', antwort: 'Läuft der alte Mac fehlerfrei, ist die Migration bequemer. Hatte er Probleme, ist ein frisches System mit gezielt zurückgespielten Dateien oft die bessere Wahl. Wir beraten dich.' }
        : { frage: 'Kann ich Windows 11 als Laie selbst installieren?', antwort: 'Grundsätzlich ja, mit dem Installationsmedium von Microsoft. Schwieriger sind Datensicherung, Treiber und die Einrichtung danach – das übernehmen wir gern.' },
      mac
        ? null
        : { frage: 'Wie oft sollte man Windows neu installieren?', antwort: 'Nicht regelmäßig. Eine Neuinstallation lohnt sich, wenn das System trotz Aufräumen langsam bleibt, voller Fehler ist oder ein Virus darauf war.' },
      {
        frage: 'Werden meine Daten bei der Neuinstallation gesichert?',
        antwort: 'Ja, wenn du das möchtest: Wir sichern deine Dateien vorher und spielen sie danach zurück. Sag uns, welche Ordner und Programme dir wichtig sind.',
      },
      {
        frage: 'Ist mein Gerät danach schneller?',
        antwort: 'Meist deutlich, weil alte Programmreste, Autostarts und Fehler verschwinden. Ist eine alte Festplatte die Bremse, empfehlen wir zusätzlich eine SSD.',
      },
      dauerFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function datenuebertragung(k: DetailKontext): DetailInhalt {
  const mac = istApple(k);
  return {
    intro: intro(
      k,
      `Neues Gerät gekauft und alles soll mit? Dateien, Fotos, E-Mails und Einstellungen vom alten auf ${deinAkk(k)} zu übertragen, kostet Zeit und Nerven.`,
      `übertragen wir deine Daten auf ${deinAkk(k)} – auch von Geräten, die nicht mehr richtig starten.`,
    ),
    anzeichenTitel: 'Wann hilft dir die Datenübertragung?',
    anzeichen: ['Du hast einen neuen Laptop, PC oder Mac gekauft', 'Das alte Gerät ist defekt, aber die Daten sollen mit', 'Du wechselst von Windows auf Mac oder umgekehrt', 'Du willst nicht selbst mit Kabeln, Clouds und Backups hantieren'],
    ablauf: [
      'Du bringst altes und neues Gerät ohne Termin vorbei. Wir besprechen, was übertragen werden soll, und nennen dir den Preis.',
      mac ? 'Wir übertragen deine Daten, zum Beispiel mit dem Migrationsassistenten.' : 'Wir übertragen Dateien, Fotos, Dokumente und Einstellungen auf das neue Gerät.',
      'Danach prüfen wir mit dir, ob alles angekommen ist.',
      'Du holst beide Geräte ab – dein altes Gerät bleibt unverändert.',
    ],
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Wie bekomme ich alle Daten vom alten Laptop auf den neuen?', antwort: mac ? 'Zwischen Macs geht das mit dem Migrationsassistenten, auch von einem Windows-PC aus. Wir übernehmen das für dich und prüfen danach, ob alles da ist.' : 'Über eine externe Festplatte, ein Netzwerk oder die Cloud. Programme müssen auf dem neuen Gerät meist neu installiert werden. Wir übertragen deine Daten und richten das neue Gerät ein.' },
      { frage: 'Kann ich auch Programme übertragen?', antwort: 'Meist nicht direkt: Programme müssen neu installiert werden, ihre Einstellungen und Dateien können wir aber oft mitnehmen. Halte Lizenzschlüssel und Zugangsdaten bereit.' },
      { frage: 'Wie lange dauert es, 2 TB zu kopieren?', antwort: 'Das hängt stark von den Datenträgern ab: Von einer schnellen SSD dauert es gut eine Stunde, von einer alten Festplatte oder über WLAN deutlich länger.' },
      { frage: 'Geht das auch, wenn das alte Gerät defekt ist?', antwort: 'Oft ja: Ist der Speicher noch in Ordnung, lesen wir ihn direkt aus. Ist er beschädigt, hilft unsere Datenrettung.' },
      { frage: 'Bleiben die Daten auf dem alten Gerät?', antwort: 'Ja, wir kopieren nur. Willst du das alte Gerät verkaufen, löschen wir es auf Wunsch danach sicher.' },
      { frage: 'Kann ich von Windows auf Mac wechseln?', antwort: 'Ja. Dokumente, Fotos, Musik und viele Einstellungen lassen sich übertragen. Programme brauchst du in der Mac-Version.' },
      dauerFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function wasserschaden(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(
      k,
      `Getränk über ${deinAkk(k)} gekippt oder Wasser hineingelaufen? Jetzt zählt jede Stunde: Feuchtigkeit lässt die Platine korrodieren.`,
      `reinigen wir die Platine ${deines(k)} professionell und reparieren beschädigte Bauteile per Mikrolöten.`,
    ),
    anzeichenTitel: 'Was tun direkt nach dem Wasserschaden?',
    anzeichen: ['Sofort ausschalten und Netzteil abziehen', 'Nicht wieder einschalten, auch wenn es noch zu funktionieren scheint', istLaptop(k) ? 'Den Laptop zeltförmig aufstellen, damit die Flüssigkeit ablaufen kann' : 'Das Gerät nicht kippen oder schütteln', 'Nicht föhnen und nicht in Reis legen – bring es schnell vorbei'],
    ablauf: ablauf(k, 'Wir öffnen das Gerät, reinigen die Platine von Flüssigkeit und Korrosion und reparieren beschädigte Bauteile.', 'Danach testen wir alle Funktionen.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Kann man einen Wasserschaden am Laptop reparieren?', antwort: 'Oft ja, vor allem wenn das Gerät schnell zu uns kommt und nicht mehr eingeschaltet wurde. Wir reinigen die Platine und tauschen beschädigte Bauteile. Ob es klappt, hängt vom Schaden ab – das sagen wir dir ehrlich.' },
      { frage: 'Wie lange muss ein Laptop nach einem Wasserschaden trocknen?', antwort: 'Trocknen allein reicht nicht: Rückstände von Getränken bleiben auf der Platine und korrodieren weiter. Das Gerät sollte geöffnet und gereinigt werden – je früher, desto besser.' },
      { frage: 'Was tun, wenn der Laptop nass wurde und nicht mehr angeht?', antwort: 'Nicht weiter versuchen einzuschalten, Netzteil abziehen und das Gerät schnell vorbeibringen. Jeder Startversuch kann weitere Bauteile beschädigen.' },
      { frage: 'Ist ein Laptop in der Hausratversicherung mitversichert?', antwort: 'Das hängt vom Vertrag ab. Die Hausrat zahlt oft nur bei bestimmten Schäden wie Leitungswasser – ein umgekipptes Glas deckt eher eine Elektronik- oder Geräteversicherung ab. Wir erstellen dir einen Kostenvoranschlag für die Versicherung.' },
      { frage: 'Ist es schlimm, wenn Wasser auf die Tastatur kommt?', antwort: 'Schon wenige Tropfen können durch die Tastatur auf die Platine laufen. Schalte das Gerät aus und lass es prüfen, auch wenn es noch funktioniert.' },
      { frage: 'Gibt es Garantie bei Wasserschaden?', antwort: 'Wasserschäden sind von unserer 6-Monats-Garantie ausgenommen. Wie die Chancen bei deinem Gerät stehen, sagen wir dir vorher ehrlich.' },
      { frage: 'Kann man die Daten retten, wenn das Gerät nicht mehr angeht?', antwort: 'Oft ja – Datenrettung ist eine unserer Spezialitäten. Ist der Speicher unbeschädigt, kommen wir meist an deine Dateien.' },
      dauerFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function datenrettung(k: DetailKontext): DetailInhalt {
  const mac = istApple(k);
  return {
    intro: intro(
      k,
      `${dein(k)} startet nicht mehr, hängt beim Logo oder ist nach einem Wasserschaden tot?`,
      `retten wir deine Daten – Datenrettung ist eine unserer Spezialitäten, auch per Mikrolöten auf Chip-Ebene.`,
    ),
    anzeichenTitel: 'Wann brauchst du eine Datenrettung?',
    anzeichen: ['Das Gerät startet nicht mehr, aber die Daten sind wichtig', 'Boot-Loop: Das Logo erscheint, das Gerät geht aus und wieder an', 'Nach einem Update startet das Gerät nicht mehr', 'Nach Sturz oder Wasserschaden geht nichts mehr'],
    ablauf: [
      `Du bringst ${deinAkk(k)} ohne Termin vorbei. Wir besprechen, welche Daten du brauchst.`,
      `Diagnose${diagnosePreisFuer(k.typ) ? ` (${diagnosePreisFuer(k.typ)} €)` : ''}: Wir suchen den Fehler und nennen dir Chancen und Preis. Können wir keine Daten retten, zahlst du nur die Diagnose.`,
      'Wir reparieren das Gerät so weit, dass wir an die Daten kommen, und sichern sie.',
      'Du bekommst deine Daten zurück – auf Wunsch gleich auf deinem neuen Gerät.',
    ],
    faqs: sammeln([
      preisFaq(k),
      { frage: 'Wie kann ich Daten retten, wenn mein Laptop nicht mehr funktioniert?', antwort: mac ? 'Bei Macs mit Apple-Chip ist der Speicher fest auf der Platine verlötet – dann muss der Mac so weit repariert werden, dass er wieder startet. Genau das machen wir per Mikrolöten.' : 'Wir suchen den Fehler und reparieren das Gerät so weit, dass es wieder startet und wir deine Daten sichern können – bei fest verlötetem Speicher direkt auf der Platine.' },
      { frage: 'Wie kann ich meine Daten sichern, wenn der Laptop nicht mehr hochfährt?', antwort: 'Nicht immer wieder neu starten und keine Reparatur-Programme laufen lassen, die auf den Speicher schreiben. Bring das Gerät vorbei – wir sichern die Daten, bevor wir etwas reparieren.' },
      { frage: 'Was kostet eine Datenrettung?', antwort: `Das hängt vom Schaden ab – wir nennen dir den Preis nach der Diagnose${diagnosePreisFuer(k.typ) ? ` (${diagnosePreisFuer(k.typ)} €)` : ''}. Können wir keine Daten retten, zahlst du nur die Diagnose.` },
      { frage: 'Warum ist Datenrettung oft so teuer?', antwort: 'Bei schweren Schäden braucht es Spezialwerkzeug, Ersatzteile und viel Zeit. Wir sagen dir vorher, was es kostet und wie die Chancen stehen.' },
      { frage: 'Sind kostenlose Datenrettungs-Programme eine Alternative?', antwort: 'Startet das Gerät nicht mehr, helfen solche Programme nicht – sie brauchen ein funktionierendes Gerät. Manche schreiben sogar auf den Speicher und können die Chancen verschlechtern.' },
      { frage: 'Wie viel Erfahrung habt ihr mit Datenrettung?', antwort: 'Wir retten seit über 10 Jahren Daten und haben schon mehr als 1.000 Datenrettungen erfolgreich abgeschlossen.' },
      { frage: 'Bleiben meine Daten vertraulich?', antwort: 'Ja. Wir sehen uns nur an, was für die Rettung nötig ist, und geben deine Daten nicht weiter.' },
      dauerFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

/** Allgemeine Seite für alles andere (z. B. Glas-Tausch beim Surface Book). */
function allgemein(k: DetailKontext): DetailInhalt {
  return {
    intro: intro(k, `${dein(k)} braucht ${der(k) === 'der' ? 'einen' : 'eine'} ${k.reparatur.label}?`, `kümmern wir uns darum – mit passenden Ersatzteilen und ehrlicher Beratung.`),
    anzeichenTitel: `Wann ${der(k) === 'der' ? 'ist ein' : 'ist eine'} ${k.reparatur.label} nötig?`,
    anzeichen: ['Sichtbare Schäden nach einem Sturz', 'Funktionen fallen aus oder reagieren nur noch zeitweise', 'Das Gerät zeigt Fehlermeldungen'],
    ablauf: ablauf(k, 'Wir öffnen das Gerät und tauschen das defekte Teil.', 'Danach testen wir alle Funktionen.'),
    faqs: sammeln([
      preisFaq(k),
      { frage: `Kann ich ${den(k)} ${k.reparatur.label} selbst machen?`, antwort: 'Davon raten wir ab: Beim Öffnen werden leicht Kabel, Clips oder der Akku beschädigt. Bei uns ist es sicher erledigt.' },
      lohntFaq(k),
      marktFaq(k),
      ...schluss(k, true),
    ]),
  };
}

export function weitereInhalt(k: DetailKontext): DetailInhalt {
  const f = familie(k);
  switch (k.reparatur.id) {
    case 'hdmi':
      return hdmi(k);
    case 'luefter':
      return luefter(k);
    case 'waermeleitpaste':
      return waermeleitpaste(k);
    case 'laufwerk':
      return laufwerk(k);
    case 'netzteil':
      return netzteil(k);
    case 'stickdrift':
      return stickdrift(k);
    case 'tasten':
      return tasten(k);
    case 'display':
      return f === 'computer' ? computerDisplay(k) : konsolenDisplay(k);
    case 'akku':
      return f === 'computer' ? computerAkku(k) : konsolenAkku(k);
    case 'ladebuchse':
      return f === 'computer' ? computerLadebuchse(k) : konsolenLadebuchse(k);
    case 'tastatur':
      return computerTastatur(k);
    case 'scharnier':
      return scharnier(k);
    case 'ssd':
      return ssd(k);
    case 'ram':
      return ram(k);
    case 'grafikkarte':
      return grafikkarte(k);
    case 'windows':
    case 'macos':
      return betriebssystem(k);
    case 'datenuebertragung':
      return datenuebertragung(k);
    case 'wasserschaden':
      return wasserschaden(k);
    case 'datenrettung':
      return datenrettung(k);
    case 'backcover':
      return rueckseiteKonsole(k);
    case 'kopfhoererbuchse':
      return kopfhoererbuchse(k);
    default:
      return allgemein(k);
  }
}

// Texte und FAQs für die Seiten je Modell und Reparatur (/preise/<modell>/<reparatur>/).
// Die Fragen orientieren sich an den „Weitere Fragen“ der Google-Suche (Stand Dezember 2026).
// Regeln: Diagnose-Preis nur aus preise/diagnose.ts (Handy 30 €, Tablet/Notebook 49 €), keine Garantie-Aussagen über die Wasserschaden-Ausnahme hinaus,
// keine Reparaturzeiten außer „30 bis 90 Minuten“ für Display und Akku beim Handy.
import { diagnosePreisFuer } from '../preise/diagnose';
import { DetailKontext, preisText, qualitaetLabel } from './detail-seiten';
import { abPreis } from '../preise/geraete';
import { QUALITAET_INFO } from '../preise/qualitaeten';
import { weitereInhalt } from './detail-texte-weitere';

export interface Faq {
  frage: string;
  antwort: string;
}

export interface DetailInhalt {
  intro: string[];
  anzeichenTitel: string;
  anzeichen: string[];
  ablauf: string[];
  faqs: Faq[];
}

const ORT = 'in der Borsigallee 37 in Frankfurt-Bergen-Enkheim (direkt gegenüber dem Hessen-Center)';

type Teil = (k: DetailKontext) => Faq | null;

// --- kleine Grammatik- und Satzhelfer ---
const der = (k: DetailKontext) => k.reparatur.artikel;
const Der = (k: DetailKontext) => (k.reparatur.artikel === 'der' ? 'Der' : 'Die');
const den = (k: DetailKontext) => (k.reparatur.artikel === 'der' ? 'den' : 'die');
const beim = (k: DetailKontext) => (k.reparatur.artikel === 'der' ? 'beim' : 'bei der');
const istHandy = (k: DetailKontext) => k.typ === 'handy';
const istMac = (k: DetailKontext) => k.typ === 'mac';
const istIphone = (k: DetailKontext) => k.iphone !== null;
const istIpad = (k: DetailKontext) => k.marke === 'Apple' && k.typ === 'tablet';
const hatFaceId = (k: DetailKontext) => k.iphone !== null && k.iphone >= 10 && !/SE/.test(k.name);
const hatTouchId = (k: DetailKontext) => /iPhone (5s|6|7|8|SE)/.test(k.name);
const andererPreis = (k: DetailKontext, id: string) => abPreis(k.modell.repairs[id]);

function preisSatz(k: DetailKontext): string {
  const preis = k.eintraege.length > 1 ? `ab ${k.ab} € (${preisText(k.eintraege)})` : preisText(k.eintraege);
  return `${Der(k)} ${k.reparatur.label} für das ${k.name} kostet bei uns ${preis}`;
}

function backup(k: DetailKontext): string {
  if (istMac(k)) return 'mit Time Machine';
  if (k.marke === 'Apple') return 'in der iCloud oder auf deinem Computer';
  return 'in der Samsung Cloud, bei Google oder mit Smart Switch';
}

function schnell(k: DetailKontext): string {
  return istHandy(k) ? 'meist in 30 bis 90 Minuten' : 'oft noch am selben Tag';
}

function abschluss(_k: DetailKontext): string {
  return `Ohne Termin, deine Daten bleiben erhalten, und du bekommst 6 Monate Garantie.`;
}

// --- Fragen, die auf jeder Seite passen ---

const preisFaq: Teil = (k) => ({
  frage: `Was kostet ${der(k)} ${k.reparatur.label} beim ${k.name}?`,
  antwort:
    k.eintraege[0].q === 'ab'
      ? `${preisSatz(k)}. Den genauen Preis nennen wir dir, nachdem wir uns dein Gerät angeschaut haben – ohne deine Zustimmung machen wir nichts.`
      : `${preisSatz(k)}. Der Richtpreis gilt für die komplette Reparatur – Ersatzteil und Arbeit. Den genauen Preis bestätigen wir dir vor der Reparatur, ohne deine Zustimmung reparieren wir nichts.`,
});

const garantieFaq: Teil = (k) => ({
  frage: `Bekomme ich Garantie auf ${den(k)} ${k.reparatur.label}?`,
  antwort: `Ja. Auf ${den(k)} ${k.reparatur.label} beim ${k.name} bekommst du 6 Monate Garantie – auf das Ersatzteil und auf unsere Arbeit. Deine gesetzlichen Gewährleistungsrechte bleiben davon unberührt.`,
});

const datenFaq: Teil = (k) => ({
  frage: `Werden ${beim(k)} ${k.reparatur.label} meine Daten gelöscht?`,
  antwort: `Nein, in der Regel nicht: Wir setzen dein ${k.name} nicht zurück, Fotos, Apps und Nachrichten bleiben auf dem Gerät. Ein Backup vorab – zum Beispiel ${backup(k)} – empfehlen wir trotzdem, wenn das noch möglich ist.`,
});

const terminFaq: Teil = (k) => ({
  frage: `Brauche ich für ${den(k)} ${k.reparatur.label} einen Termin?`,
  antwort: `Nein. Komm einfach während der Öffnungszeiten vorbei: Montag bis Freitag 09:30–17:30 Uhr, Samstag 11:00–17:00 Uhr. Wenn du sichergehen willst, dass das Ersatzteil für dein ${k.name} vorrätig ist, schreib uns vorher kurz per WhatsApp.`,
});

const ortFaq: Teil = (k) => ({
  frage: `Wo kann ich in Frankfurt beim ${k.name} ${k.reparatur.verb} lassen?`,
  antwort: `Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main – in Bergen-Enkheim, direkt gegenüber dem Hessen-Center (nicht im Einkaufszentrum). Mit der U7 fährst du bis „Hessen-Center“, mit dem Auto über die A66. Auch aus Seckbach, Fechenheim, Bornheim, Maintal und Bad Vilbel bist du schnell bei uns.`,
});

const versicherungFaq: Teil = (k) => ({
  frage: `Zahlt meine ${istHandy(k) ? 'Handyversicherung' : 'Geräteversicherung'} ${den(k)} ${k.reparatur.label}?`,
  antwort: `Das hängt von deinem Vertrag ab. Ist dein ${k.name} versichert, erstellen wir dir einen Kostenvoranschlag, den du bei deiner Versicherung einreichen kannst.`,
});

function dauerFaq(k: DetailKontext, mitZeit: boolean): Faq {
  return {
    frage: `Wie lange dauert ${der(k)} ${k.reparatur.label} beim ${k.name}?`,
    antwort:
      mitZeit && istHandy(k)
        ? `Ist das Ersatzteil vorrätig, ist ${der(k)} ${k.reparatur.label} meist in 30 bis 90 Minuten erledigt – du kannst warten oder in der Zwischenzeit ins Hessen-Center gegenüber gehen. Frag am besten vorher kurz per WhatsApp, ob das Teil da ist.`
        : `Viele Reparaturen erledigen wir noch am selben Tag. Wie lange ${der(k)} ${k.reparatur.label} bei deinem ${k.name} dauert, hängt vom Schaden und von der Verfügbarkeit des Ersatzteils ab – wir sagen es dir vorab. Frag am besten kurz per WhatsApp nach.`,
  };
}

const ablaufStandard = (k: DetailKontext, mitte: string, test: string): string[] => [
  'Du bringst dein Gerät ohne Termin vorbei, wir schauen es uns an und bestätigen dir den Preis – ohne deine Zustimmung reparieren wir nichts.',
  mitte,
  test,
  'Du holst dein Gerät ab – mit 6 Monaten Garantie auf Ersatzteil und Arbeit.',
];

function sammeln(k: DetailKontext, teile: (Faq | null)[]): Faq[] {
  return teile.filter((f): f is Faq => f !== null);
}

// --- Inhalte je Reparatur ---

function akku(k: DetailKontext): DetailInhalt {
  const zyklen = k.iphone !== null ? (k.iphone >= 15 ? '1.000' : '500') : null;
  const meldung = k.iphone !== null && (k.iphone >= 11 || /XR|XS/.test(k.name));
  const original = k.eintraege.some((e) => e.q === 'Originalteil');
  return {
    intro: [
      `Dein ${k.name} ist schnell leer, schaltet sich plötzlich aus oder lädt nur noch langsam? Dann ist meist der Akku verschlissen. Bei Phone Doctor ${ORT} tauschen wir den Akku deines ${k.name} – ${schnell(k)}.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: `Wann braucht dein ${k.name} einen neuen Akku?`,
    anzeichen: [
      'Der Akku ist schon am Nachmittag leer, obwohl du kaum etwas gemacht hast.',
      `Dein ${k.geraet} schaltet sich plötzlich aus – oft schon bei 20 oder 30 %, bei Kälte oder unter Last.`,
      istIphone(k)
        ? 'In den Einstellungen unter „Batterie“ liegt der Batteriezustand unter 80 % oder iOS zeigt einen Service-Hinweis.'
        : istMac(k)
          ? 'In den Systemeinstellungen unter „Batterie“ steht beim Batteriezustand „Service empfohlen“.'
          : 'Der Akku lädt sehr langsam oder der Ladestand springt plötzlich, zum Beispiel von 40 auf 10 %.',
      'Das Gerät wird langsamer oder beim Laden ungewöhnlich warm.',
      istMac(k)
        ? 'Das Trackpad klickt schwer oder das Gehäuse wölbt sich – ein Zeichen für einen aufgeblähten Akku. Dann bitte nicht mehr laden und schnell vorbeibringen.'
        : 'Der Akku ist aufgebläht: Das Display hebt sich an oder die Rückseite wölbt sich. Dann bitte nicht mehr laden und schnell vorbeibringen.',
    ],
    ablauf: ablaufStandard(
      k,
      istMac(k)
        ? `Wir öffnen das Gehäuse deines ${k.name}, lösen den alten Akku und setzen einen neuen ein.`
        : `Wir öffnen dein ${k.name} vorsichtig, lösen den verklebten alten Akku und setzen einen neuen ein.`,
      'Danach testen wir Laden, Akkuanzeige und alle Funktionen.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: `Wann lohnt sich ein Akku-Tausch beim ${k.name}?`,
        antwort: istIphone(k)
          ? `Spätestens, wenn der Batteriezustand unter 80 % liegt, der Akku nicht mehr durch den Tag hält oder sich dein iPhone unerwartet ausschaltet. Ein neuer Akku kostet nur einen Bruchteil eines neuen Geräts und macht dein ${k.name} wieder alltagstauglich.`
          : `Wenn der Akku nicht mehr durch den Tag hält oder sich das Gerät unerwartet ausschaltet. Ein neuer Akku kostet nur einen Bruchteil eines neuen Geräts und macht dein ${k.name} wieder alltagstauglich.`,
      },
      istIphone(k)
        ? {
            frage: 'Ist ein Batteriezustand von 84 % oder 77 % noch gut?',
            antwort: `Apple gibt an, dass ein iPhone-Akku wie der des ${k.name} bei normaler Nutzung nach ${zyklen} vollständigen Ladezyklen noch rund 80 % seiner ursprünglichen Kapazität haben soll. Bei 84 % ist der Akku also schon gealtert, aber oft noch brauchbar. Liegt der Wert unter 80 % – etwa bei 77 % –, gilt der Akku als verbraucht, und iOS empfiehlt einen Service. Dann lohnt sich der Tausch.`,
          }
        : istMac(k)
          ? {
              frage: 'Wie sehe ich, ob der Akku meines MacBooks verbraucht ist?',
              antwort:
                'Öffne Apple-Menü › Systemeinstellungen › Batterie und klicke beim Batteriezustand auf das Info-Symbol. Steht dort „Service empfohlen“, solltest du den Akku tauschen lassen. Bei älteren macOS-Versionen siehst du den Zustand, wenn du mit gedrückter Wahltaste auf das Batteriesymbol in der Menüleiste klickst.',
            }
          : istIpad(k)
            ? {
                frage: `Wie erkenne ich, dass der Akku meines ${k.name} verschlissen ist?`,
                antwort:
                  'Bei vielen iPads zeigt iPadOS keinen Batteriezustand an. Typische Zeichen sind eine deutlich kürzere Laufzeit, plötzliches Ausschalten trotz Restladung oder ein sehr langsamer Ladevorgang. Wir prüfen den Akku bei uns im Laden und sagen dir, ob sich der Tausch lohnt.',
              }
            : {
                frage: `Wie prüfe ich den Akkuzustand meines ${k.name}?`,
                antwort:
                  'Öffne die Samsung-Members-App und starte unter „Diagnose“ den Akkustatus-Test. Zeigt er keinen normalen Zustand mehr an oder hält der Akku spürbar kürzer als früher, lohnt sich ein Tausch. Wir prüfen den Akku auch gern bei uns im Laden.',
              },
      meldung
        ? {
            frage: `Zeigt mein ${k.name} nach dem Akku-Tausch eine Meldung an?`,
            antwort: `Das ist möglich: Erkennt iOS keinen Original-Apple-Akku, erscheint in den Einstellungen ein Hinweis wie „Unbekanntes Teil“, und der Batteriezustand wird nicht mehr in Prozent angezeigt. Der Akku funktioniert trotzdem ganz normal.${original ? ' Ist dir die Anzeige wichtig, frag nach der Originalteil-Option.' : ''} Wir erklären dir vor der Reparatur, was dein ${k.name} danach anzeigt.`,
          }
        : null,
      {
        frage: 'Wie lange hält ein neuer Akku?',
        antwort: `Bei normaler Nutzung meist wieder zwei bis drei Jahre, bevor die Kapazität spürbar nachlässt${zyklen ? ` – Apple rechnet beim ${k.name} mit rund 80 % Kapazität nach ${zyklen} vollen Ladezyklen` : ''}. Am längsten hält er, wenn du Hitze vermeidest und das Gerät nicht ständig ganz leer werden lässt.`,
      },
      {
        frage: 'Ist ein aufgeblähter Akku gefährlich?',
        antwort: `Ja. Ein aufgeblähter Lithium-Ionen-Akku kann ${istMac(k) ? 'Trackpad und Gehäuse' : 'Display oder Rückseite'} aufdrücken und im schlimmsten Fall überhitzen oder Feuer fangen. Lade dein ${k.name} dann nicht mehr, drück nicht darauf und bring es möglichst schnell zu uns.`,
      },
      {
        frage: `Kann ich den Akku beim ${k.name} selbst wechseln?`,
        antwort: istIpad(k)
          ? 'Davon raten wir ab: Beim iPad ist das Display fest verklebt und bricht beim Öffnen leicht, außerdem ist der Akku selbst verklebt. Ein beschädigter Akku kann sich entzünden. Bei uns ist der Tausch sicher und mit 6 Monaten Garantie erledigt.'
          : istMac(k)
            ? 'Davon raten wir ab: Bei vielen MacBooks ist der Akku fest verklebt und muss mit Spezialwerkzeug gelöst werden. Wird eine Zelle dabei beschädigt, kann sie sich entzünden. Bei uns ist der Tausch sicher und mit 6 Monaten Garantie erledigt.'
            : `Möglich ist es, aber riskant: Das Gerät muss geöffnet werden, der Akku ist verklebt, und dabei können Display, Flexkabel oder der Akku selbst beschädigt werden – ein beschädigter Akku kann sich entzünden. Bei uns ist der Tausch ab ${k.ab} € sicher und mit 6 Monaten Garantie erledigt.`,
      },
      {
        frage: `Wie bereite ich mein ${k.geraet} auf den Akku-Tausch vor?`,
        antwort: `Mach am besten vorher ein Backup ${backup(k)}. Mehr ist in der Regel nicht nötig – bring dein ${k.name} einfach vorbei.`,
      },
      dauerFaq(k, true),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function display(k: DetailKontext): DetailInhalt {
  const glas = andererPreis(k, 'glas');
  const qualitaeten = k.eintraege.filter((e) => QUALITAET_INFO[e.q]);
  return {
    intro: [
      istMac(k)
        ? `Risse, Streifen, Flecken oder ein dunkles Bild? Bei Phone Doctor ${ORT} tauschen wir das Display deines ${k.name} – ${schnell(k)}.`
        : `Gesprungenes Glas, Streifen, schwarzes Bild oder ein Touchscreen, der nicht mehr reagiert? Bei Phone Doctor ${ORT} tauschen wir das Display deines ${k.name} – ${schnell(k)}.`,
      `${preisSatz(k)}.${qualitaeten.length > 1 ? ' Welche Qualität zu dir passt, besprechen wir vorher.' : ''} ${abschluss(k)}`,
    ],
    anzeichenTitel: `Wann muss das Display deines ${k.name} getauscht werden?`,
    anzeichen: istMac(k)
      ? [
          'Risse oder Splitter im Display',
          'Streifen, Flecken, Farbfehler oder Pixelfehler',
          'Das Bild bleibt dunkel, obwohl der Mac läuft',
          'Das Bild flackert oder ist nur bei einem bestimmten Öffnungswinkel zu sehen',
        ]
      : [
          'Risse oder Splitter im Glas',
          'Streifen, Flecken, grüne Linien oder Pixelfehler',
          'Schwarzes Bild, obwohl das Gerät klingelt oder vibriert',
          'Der Touchscreen reagiert nicht, nur teilweise oder tippt von selbst („Geisterberührungen“)',
          'Das Display flackert oder löst sich vom Rahmen',
        ],
    ablauf: ablaufStandard(
      k,
      `Wir öffnen dein ${k.name}, lösen das defekte Display und setzen das neue ein.`,
      hatFaceId(k)
        ? 'Danach testen wir Bild, Touch, Helligkeit, Frontkamera und Face ID.'
        : hatTouchId(k)
          ? 'Danach testen wir Bild, Touch, Helligkeit, Frontkamera und Touch ID.'
          : istMac(k)
            ? 'Danach testen wir Bild, Helligkeit, Kamera und den Öffnungswinkel.'
            : 'Danach testen wir Bild, Touch, Helligkeit und Frontkamera.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      qualitaeten.length > 1
        ? {
            frage: `Welche Display-Qualität soll ich für mein ${k.name} nehmen?`,
            antwort: `Für das ${k.name} bieten wir ${qualitaeten.length} Qualitäten an. ${qualitaeten
              .map((e) => `${e.q} (ca. ${e.p} €) ist ${QUALITAET_INFO[e.q]}`)
              .join(' ')} Wir beraten dich vor der Reparatur ehrlich, welche Option für dich sinnvoll ist.`,
          }
        : {
            frage: `Welches Display verbaut ihr beim ${k.name}?`,
            antwort:
              k.eintraege[0].q === 'Originalteil'
                ? `Beim ${k.name} verbauen wir ein Original-Ersatzteil des Herstellers – die beste Qualität.`
                : `Wir verbauen beim ${k.name} ein hochwertiges, geprüftes Ersatzteil und testen es vor der Rückgabe gründlich.`,
          },
      glas !== null
        ? {
            frage: 'Muss das ganze Display getauscht werden oder reicht das Glas?',
            antwort: `Ist nur das Glas gesprungen und Bild und Touch funktionieren einwandfrei, reicht beim ${k.name} oft der Glas-Tausch für ca. ${glas} €. Sind Streifen, Flecken oder ein schwarzes Bild zu sehen oder reagiert der Touch nicht, muss das komplette Display getauscht werden. Wir schauen es uns an und sagen dir, was nötig ist.`,
          }
        : {
            frage: `Kann man beim ${k.name} nur das Glas tauschen?`,
            antwort: `Beim ${k.name} bieten wir den Tausch der kompletten Displayeinheit an – Glas, Bildschirm und Touch sind dabei neu. Das ist die sichere und dauerhafte Lösung.`,
          },
      istMac(k)
        ? {
            frage: 'Das Bild meines MacBooks flackert oder ist dunkel – liegt es am Display?',
            antwort: `Nicht immer: Auch ein beschädigtes Displaykabel oder ein Fehler auf der Platine kann der Grund sein. Wir prüfen dein ${k.name} und sagen dir, was es ist und was die Reparatur kostet.`,
          }
        : {
            frage: `Kann ich mein ${k.name} mit gesprungenem Display weiter benutzen?`,
            antwort:
              'Kurzfristig oft ja, aber es ist riskant: Splitter können dich verletzen, durch die Risse dringen Staub und Feuchtigkeit ein, und Risse werden mit der Zeit größer – bis der Touch ausfällt oder das Bild ausgeht. Kleb zur Not eine Schutzfolie darüber und lass das Display bald tauschen.',
          },
      istMac(k)
        ? null
        : {
            frage: 'Kann man einen Riss im Display kleben?',
            antwort:
              'Nein. Kleber, Reparatursets und Folien verdecken einen Riss höchstens optisch – das Glas bleibt gebrochen, und der Riss wird größer. Dauerhaft hilft nur der Tausch.',
          },
      istMac(k)
        ? null
        : {
            frage: 'Mein Display ist schwarz, aber das Gerät klingelt – liegt es am Display?',
            antwort: `Sehr wahrscheinlich: Nach einem Sturz fällt oft nur das Bild aus, während das ${k.geraet} weiterläuft. Manchmal hat sich auch nur ein Stecker gelöst. Wir schauen es uns an und sagen dir, was es ist.`,
          },
      hatFaceId(k)
        ? {
            frage: 'Funktioniert Face ID nach dem Display-Tausch noch?',
            antwort:
              'Ja. Face ID sitzt nicht im Display selbst, sondern im Kamerasystem oben im iPhone – das bleibt beim Display-Tausch im Gerät. Wir arbeiten dort besonders vorsichtig und testen Face ID nach der Reparatur.',
          }
        : hatTouchId(k)
          ? {
              frage: 'Funktioniert Touch ID nach dem Display-Tausch noch?',
              antwort: `Ja. Der Home-Button ist fest mit deinem ${k.name} gekoppelt – Touch ID funktioniert nur mit dem Original. Deshalb bauen wir deinen Home-Button in das neue Display um.`,
            }
          : null,
      k.iphone !== null && k.iphone >= 11
        ? {
            frage: `Zeigt mein ${k.name} nach dem Display-Tausch eine Meldung an?`,
            antwort:
              'Bei einem Display, das kein Original-Apple-Teil ist, zeigt iOS in den Einstellungen einen Hinweis wie „Unbekanntes Teil“. Das Display funktioniert trotzdem normal. Welche Option für dich passt, besprechen wir vor der Reparatur.',
          }
        : null,
      {
        frage: `Lohnt sich die Display-Reparatur beim ${k.name}?`,
        antwort: `In den meisten Fällen ja: Ab ${k.ab} € ist dein ${k.name} wieder voll nutzbar – deutlich günstiger als ein neues Gerät, und du behältst alle Daten. Wenn sich eine Reparatur bei deinem Gerät nicht mehr lohnt, sagen wir dir das ehrlich.`,
      },
      {
        frage: `Kann ich das Display beim ${k.name} selbst tauschen?`,
        antwort: `Davon raten wir ab: Das Display ist verklebt, die Flexkabel sind sehr empfindlich${hatFaceId(k) ? ', und bei Fehlern kann Face ID ausfallen' : hatTouchId(k) ? ', und bei Fehlern kann Touch ID ausfallen' : ''}. Bei uns ist es sicher und mit 6 Monaten Garantie erledigt.`,
      },
      dauerFaq(k, true),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
      versicherungFaq(k),
    ]),
  };
}

function glas(k: DetailKontext): DetailInhalt {
  const display = andererPreis(k, 'display');
  return {
    intro: [
      `Ist beim ${k.name} nur das Glas gesprungen, Bild und Touch funktionieren aber noch? Dann reicht oft der Tausch des Frontglases bzw. Touchscreens – günstiger als ein komplettes Display. Bei Phone Doctor ${ORT} erledigen wir das ohne Termin.`,
      `${preisSatz(k)}${display !== null ? `, ein komplettes Display ab ${display} €` : ''}. Deine Daten bleiben erhalten, und du bekommst 6 Monate Garantie.`,
    ],
    anzeichenTitel: 'Wann reicht der Glas-Tausch?',
    anzeichen: [
      'Risse oder Splitter im Glas – das Bild darunter ist aber klar',
      'Keine Streifen, Flecken, dunklen Stellen oder Farbfehler',
      'Der Touch reagiert noch überall',
      'Splitter am Rand oder ein Spinnennetz-Riss nach einem Sturz',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir prüfen, ob das Display darunter in Ordnung ist, entfernen das gesprungene Glas und setzen neues ein.',
      'Danach testen wir Bild und Touch auf der ganzen Fläche.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Glas oder Display – was brauche ich?',
        antwort: `Funktionieren Bild und Touch einwandfrei und ist nur das Glas gesprungen, reicht der Glas-Tausch. Zeigt das Bild Streifen, Flecken oder schwarze Stellen oder reagiert der Touch nicht mehr, ist auch das Display darunter beschädigt${display !== null ? ` – dann tauschen wir das komplette Display ab ${display} €` : ''}. Wir schauen es uns an und sagen dir, was nötig ist.`,
      },
      {
        frage: 'Woran erkenne ich, dass nur das Glas kaputt ist?',
        antwort:
          'Wenn das Bild unter den Rissen klar ist – ohne Streifen, Flecken, dunkle Stellen oder Farbfehler – und der Touch überall reagiert, ist meist nur das Glas betroffen.',
      },
      {
        frage: 'Ist ein Glas-Tausch genauso gut wie ein neues Display?',
        antwort:
          'Ja, wenn das Display darunter intakt ist: Bild und Farben bleiben wie vorher, nur das gesprungene Glas wird ersetzt. Dafür ist der Glas-Tausch günstiger.',
      },
      {
        frage: `Kann ich mein ${k.name} mit gesprungenem Glas weiter benutzen?`,
        antwort:
          'Kurzfristig ja, aber Splitter können dich verletzen, und durch die Risse gelangen Staub und Feuchtigkeit ins Gerät. Risse werden mit der Zeit größer, bis auch das Display darunter Schaden nimmt. Deshalb lohnt sich der Tausch bald.',
      },
      {
        frage: 'Kann man einen Riss im Glas kleben?',
        antwort:
          'Nein. Kleber und Folien verdecken einen Riss höchstens optisch – das Glas bleibt gebrochen und reißt weiter. Dauerhaft hilft nur der Tausch.',
      },
      {
        frage: 'Bringt ihr nach der Reparatur auch Panzerglas an?',
        antwort:
          'Ja. Bei uns bekommst du auch Panzerglas und Hüllen – auf Wunsch bringen wir den Displayschutz direkt nach der Reparatur an.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
      versicherungFaq(k),
    ]),
  };
}

function ladebuchse(k: DetailKontext): DetailInhalt {
  const kabellos = k.iphone !== null ? k.iphone >= 8 && !/iPhone SE$/.test(k.name) : null;
  // Feuchtigkeitserkennung im Ladeanschluss: iPhone ab XR/XS, bei Samsung die wassergeschützten Reihen
  const meldung = (k.iphone !== null && (k.iphone >= 11 || /XR|XS/.test(k.name))) || (k.marke === 'Samsung' && istHandy(k) && /Galaxy (S|Note|Z|A5)/.test(k.name));
  return {
    intro: [
      istMac(k)
        ? `Dein ${k.name} lädt nicht mehr oder nur, wenn das Kabel in einem bestimmten Winkel steckt? Dann ist oft der Ladeanschluss defekt. Bei Phone Doctor ${ORT} reparieren oder tauschen wir ihn.`
        : `Dein ${k.name} lädt nur noch mit Wackeln, gar nicht mehr, oder der Stecker sitzt locker? Oft sind Staub und Flusen in der Buchse schuld – dann reicht eine gründliche Reinigung. Ist die Ladebuchse defekt, tauschen wir sie bei Phone Doctor ${ORT} aus.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du eine defekte Ladebuchse?',
    anzeichen: [
      'Das Gerät lädt nur, wenn das Kabel in einer bestimmten Position liegt',
      'Der Stecker sitzt locker oder rastet nicht mehr richtig ein',
      'Das Gerät zeigt an, dass es lädt, aber der Akkustand steigt kaum',
      ...(meldung ? ['Hinweis auf Feuchtigkeit im Anschluss, obwohl alles trocken ist'] : []),
      ...(istMac(k) ? [] : ['Die Verbindung zum Computer bricht ab oder klappt gar nicht']),
    ],
    ablauf: ablaufStandard(
      k,
      istMac(k)
        ? 'Wir prüfen Netzteil, Kabel und Ladeanschluss und tauschen den defekten Anschluss aus.'
        : 'Wir prüfen die Buchse mit unseren Kabeln und reinigen sie. Reicht das nicht, tauschen wir die Ladebuchse aus.',
      'Danach testen wir das Laden und die Datenverbindung.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Woran erkenne ich, dass die Ladebuchse kaputt ist?',
        antwort: `Teste zuerst ein anderes Kabel und ein anderes Netzteil. Lädt dein ${k.name} damit immer noch nur mit Wackeln oder gar nicht, liegt es sehr wahrscheinlich an der Ladebuchse – manchmal auch am Akku. Wir prüfen das und sagen dir, was es ist.`,
      },
      {
        frage: `Mein ${k.name} lädt plötzlich nicht mehr – was kann ich selbst prüfen?`,
        antwort: istMac(k)
          ? 'Probier ein anderes Netzteil und Kabel, eine andere Steckdose und – falls vorhanden – einen anderen Ladeanschluss. Starte den Mac neu. Lädt er danach immer noch nicht, bring ihn vorbei: Wir prüfen, ob es am Anschluss, am Akku oder an der Platine liegt.'
          : `Probier zuerst ein anderes Kabel und Netzteil und starte das Gerät neu. Schau mit einer Taschenlampe in die Buchse: Sitzen dort Flusen oder Staub, ist oft das der Grund. Lädt es danach immer noch nicht, bring es vorbei – wir prüfen, ob es an der Buchse, am Akku oder an der Platine liegt.`,
      },
      istMac(k)
        ? null
        : {
            frage: 'Wie bekomme ich Dreck aus der Ladebuchse?',
            antwort:
              'Schalte das Gerät aus und löse den Schmutz vorsichtig mit einem Holzzahnstocher oder einer weichen, trockenen Bürste. Niemals Metall wie Nadeln oder Büroklammern verwenden – das kann die Kontakte verbiegen oder einen Kurzschluss auslösen. Wenn du unsicher bist, reinigen wir die Buchse für dich.',
          },
      {
        frage: 'Reicht eine Reinigung oder muss die Ladebuchse getauscht werden?',
        antwort:
          'Das sehen wir beim Prüfen: Oft lädt das Gerät nach einer gründlichen Reinigung wieder normal. Sind die Kontakte verbogen, korrodiert oder ist die Buchse gebrochen, tauschen wir sie. Den Preis sagen wir dir vorher.',
      },
      {
        frage: `Kann ich mein ${k.name} mit defekter Ladebuchse trotzdem laden?`,
        antwort:
          kabellos === true
            ? `Ja, übergangsweise kabellos: Dein ${k.name} unterstützt kabelloses Laden. Mit einer Ladematte kannst du es laden, bis die Buchse repariert ist. Ständiges Wackeln am Kabel solltest du vermeiden.`
            : kabellos === false
              ? `Das ${k.name} kann nicht kabellos geladen werden. Bitte nicht mit Gewalt am Kabel wackeln – das kann Buchse und Platine weiter beschädigen. Bring es lieber bald vorbei.`
              : istIpad(k)
                ? 'Leider nicht kabellos – iPads unterstützen kein kabelloses Laden. Bitte nicht mit Gewalt am Kabel wackeln, das kann Buchse und Platine weiter beschädigen. Bring es lieber bald vorbei.'
                : istMac(k)
                  ? 'Hat dein MacBook mehrere Ladeanschlüsse, probier einen anderen. Sonst bring es bald vorbei, bevor sich der Akku tiefentlädt.'
                  : 'Nur wenn dein Gerät kabelloses Laden unterstützt – dann geht es übergangsweise mit einer Ladematte. Ständiges Wackeln am Kabel solltest du vermeiden, das kann Buchse und Platine weiter beschädigen.',
      },
      meldung
        ? {
            frage: `Was bedeutet die Meldung „${istIphone(k) ? 'Flüssigkeit erkannt' : 'Feuchtigkeit erkannt'}“?`,
            antwort:
              'Dein Handy hat Feuchtigkeit im Ladeanschluss erkannt und lädt per Kabel vorübergehend nicht. Lass es an einem trockenen Ort trocknen und steck kein Kabel ein. Erscheint der Hinweis auch nach Stunden noch, obwohl alles trocken ist, sind oft Korrosion oder Schmutz in der Buchse die Ursache – dann prüfen wir die Ladebuchse.',
          }
        : null,
      {
        frage: 'Was passiert, wenn ich die Ladebuchse nicht reparieren lasse?',
        antwort:
          'Der Akku kann sich tiefentladen, und ständiges Wackeln am Kabel kann die Kontakte auf der Platine beschädigen – dann wird die Reparatur aufwendiger. Lass die Buchse deshalb früh prüfen.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function rueckseite(k: DetailKontext): DetailInhalt {
  const rahmen = k.eintraege.find((e) => e.q === 'inkl. Rahmen');
  const kameraglas = andererPreis(k, 'kameraglas');
  const kabellos = k.iphone !== null && k.iphone >= 8 && !/iPhone SE$/.test(k.name);
  return {
    intro: [
      `Die Rückseite deines ${k.name} ist gesprungen oder gesplittert? Bei Phone Doctor ${ORT} tauschen wir das Rückglas bzw. Backcover, damit keine Splitter, kein Staub und keine Feuchtigkeit ins Gerät gelangen.`,
      `${preisSatz(k)}.${rahmen ? ` Mit „inkl. Rahmen“ bekommt dein ${k.name} zusätzlich einen neuen Rahmen.` : ''} ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Wann solltest du die Rückseite tauschen lassen?',
    anzeichen: [
      'Risse oder Splitter in der Rückseite',
      'Splitter an der Kamera oder an den Kanten',
      'Die Rückseite löst sich oder wölbt sich – dann bitte auch den Akku prüfen lassen',
      'Verbogener, verkratzter oder eingedellter Rahmen',
    ],
    ablauf: ablaufStandard(
      k,
      `Wir entfernen die beschädigte Rückseite samt Glasresten und setzen eine neue ein${rahmen ? ' – auf Wunsch inklusive Rahmen' : ''}.`,
      `Danach testen wir Kamera, Tasten${kabellos ? ' und kabelloses Laden' : ' und alle Funktionen'}.`,
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      rahmen
        ? {
            frage: `Was ist der Unterschied zwischen „${qualitaetLabel(k.eintraege.find((e) => e !== rahmen)?.q ?? '')}“ und „inkl. Rahmen“?`,
            antwort: `Bei der günstigeren Option tauschen wir das gesprungene Rückglas. Bei „inkl. Rahmen“ (ca. ${rahmen.p} €) bekommt dein ${k.name} zusätzlich einen neuen Rahmen – sinnvoll, wenn auch der Rahmen verbogen, verkratzt oder eingedellt ist. Dein Gerät sieht danach wieder aus wie neu.`,
          }
        : null,
      {
        frage: 'Ist es schlimm, wenn die Rückseite kaputt ist?',
        antwort:
          'Funktional oft nicht sofort – aber Splitter können dich verletzen, durch die Risse gelangen Staub und Feuchtigkeit ins Gerät, und das Glas splittert mit der Zeit weiter. Deshalb lohnt es sich, die Rückseite bald zu tauschen.',
      },
      {
        frage: `Kann man beim ${k.name} nur die Rückseite tauschen?`,
        antwort: `Ja. Wir tauschen beim ${k.name} nur die Rückseite – Display, Akku und deine Daten bleiben davon unberührt.`,
      },
      kameraglas !== null
        ? {
            frage: 'Was ist, wenn auch das Kameraglas gesprungen ist?',
            antwort: `Das passiert bei einem Sturz auf die Rückseite häufig. Sag uns einfach Bescheid, dann tauschen wir das Kameraglas gleich mit – einzeln kostet der Kameraglas-Tausch beim ${k.name} ca. ${kameraglas} €.`,
          }
        : null,
      kabellos
        ? {
            frage: 'Funktioniert kabelloses Laden nach dem Tausch noch?',
            antwort: `Ja. Die Ladespule für kabelloses Laden${k.iphone! >= 12 ? ' und MagSafe' : ''} bleibt im Gerät bzw. wird übernommen. Wir testen das kabellose Laden nach der Reparatur.`,
          }
        : null,
      {
        frage: 'Reicht übergangsweise eine Hülle?',
        antwort:
          'Eine Hülle hält Splitter übergangsweise zurück, verhindert aber nicht, dass Staub und Feuchtigkeit eindringen. Als Dauerlösung empfehlen wir den Tausch. Passende Hüllen bekommst du übrigens auch bei uns.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
      versicherungFaq(k),
    ]),
  };
}

function kameraglas(k: DetailKontext): DetailInhalt {
  const kamera = andererPreis(k, 'kamera');
  const rueck = andererPreis(k, 'backcover');
  return {
    intro: [
      `Risse oder Splitter im Kameraglas deines ${k.name}? Dann werden Fotos unscharf, milchig oder bekommen Lichtschleier. Bei Phone Doctor ${ORT} tauschen wir das Schutzglas über der Kamera – die Kamera selbst bleibt.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du ein kaputtes Kameraglas?',
    anzeichen: [
      'Sichtbare Risse oder Splitter im Glas über der Kamera',
      'Fotos sind unscharf, milchig oder haben helle Lichtflecken',
      'Staub oder Feuchtigkeit unter dem Kameraglas',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir entfernen das gesprungene Glas samt Splittern und Kleberesten, reinigen die Linse und setzen ein neues Kameraglas ein.',
      'Danach testen wir alle Kameras, den Fokus und den Blitz.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Kameraglas oder Kamera – was ist kaputt?',
        antwort: `Ist das Glas sichtbar gesprungen und die Fotos sind milchig oder haben Lichtschleier, liegt es meist am Kameraglas. Wackelt das Bild, klickt die Kamera, bleibt sie schwarz oder stellt nicht mehr scharf, ist eher das Kameramodul defekt${kamera !== null ? ` – den Kamera-Tausch bieten wir für das ${k.name} ab ${kamera} € an` : ''}. Wir schauen es uns an und sagen dir, was nötig ist.`,
      },
      {
        frage: 'Kann ich mit gesprungenem Kameraglas weiter fotografieren?',
        antwort:
          'Ja, aber die Fotos leiden, und durch die Risse gelangen Staub und Feuchtigkeit an die Linse. Scharfe Glaskanten können die Kamera darunter zerkratzen. Lass das Glas deshalb bald tauschen.',
      },
      {
        frage: 'Kann man Kratzer im Kameraglas wegpolieren?',
        antwort:
          'Leider nicht zuverlässig: Kameragläser sind sehr hart, und Polieren verändert die Oberfläche – das kann die Bildqualität sogar verschlechtern. Bei tiefen Kratzern oder Rissen hilft nur der Tausch.',
      },
      {
        frage: 'Muss dafür die Rückseite getauscht werden?',
        antwort: `In der Regel nicht – wir tauschen beim ${k.name} nur das Kameraglas.${rueck !== null ? ` Ist auch die Rückseite gesprungen, tauschen wir sie auf Wunsch mit (ab ${rueck} €).` : ''}`,
      },
      {
        frage: 'Wie schütze ich das Kameraglas in Zukunft?',
        antwort:
          'Eine Hülle mit erhöhtem Rand um die Kamera fängt die meisten Stürze ab. Hüllen und Panzerglas bekommst du auch bei uns.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
      versicherungFaq(k),
    ]),
  };
}

function kamera(k: DetailKontext): DetailInhalt {
  const kameraglas = andererPreis(k, 'kameraglas');
  return {
    intro: [
      `Die Kamera deines ${k.name} ist unscharf, zittert, klickt oder zeigt nur ein schwarzes Bild? Bei Phone Doctor ${ORT} tauschen wir das Kameramodul, damit deine Fotos wieder scharf werden.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du eine defekte Kamera?',
    anzeichen: [
      'Das Bild ist dauerhaft unscharf, die Kamera stellt nicht mehr scharf',
      'Das Bild wackelt, oder die Kamera macht Klick- oder Brummgeräusche',
      'Schwarzes Bild in der Kamera-App',
      'Flecken auf allen Fotos, die sich nicht wegwischen lassen',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir klären, welche Kamera betroffen ist, öffnen das Gerät und setzen ein neues Kameramodul ein.',
      'Danach testen wir Fokus, Bildstabilisierung, Zoom und Blitz.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: `Warum zittert oder klickt die Kamera meines ${k.name}?`,
        antwort:
          'Meist ist die Bildstabilisierung oder der Autofokus im Kameramodul beschädigt – etwa nach einem Sturz. Auch starke Vibrationen, zum Beispiel durch eine Handyhalterung am Motorrad, können die Stabilisierung beschädigen. Dann hilft nur der Tausch des Moduls.',
      },
      {
        frage: 'Kamera oder Kameraglas – was ist kaputt?',
        antwort: `Ist nur das Glas über der Linse gesprungen und die Fotos sind milchig, reicht oft der Kameraglas-Tausch${kameraglas !== null ? ` (ca. ${kameraglas} €)` : ''}. Wackelt das Bild, bleibt es schwarz oder stellt die Kamera nicht mehr scharf, muss das Kameramodul getauscht werden.`,
      },
      {
        frage: 'Die Kamera zeigt nur ein schwarzes Bild – was kann ich selbst tun?',
        antwort:
          'Schließ die Kamera-App, starte das Gerät neu und prüf, ob eine Hülle die Linse verdeckt. Teste auch die andere Kamera, also vorne und hinten. Bleibt das Bild schwarz, ist das Kameramodul oder sein Anschluss defekt – wir prüfen das.',
      },
      {
        frage: 'Werden die Fotos nach dem Tausch wieder wie vorher?',
        antwort: `Ja, mit einem passenden Kameramodul fotografiert dein ${k.name} wieder scharf. Nach dem Einbau testen wir Fokus, Bildstabilisierung, Zoom und Blitz.`,
      },
      {
        frage: 'Welche Kamera wird getauscht?',
        antwort:
          'Die, die defekt ist: Haupt-, Ultraweitwinkel-, Tele- oder Frontkamera. Welche betroffen ist und was der Tausch genau kostet, klären wir vor der Reparatur mit dir.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
      versicherungFaq(k),
    ]),
  };
}

function hoermuschel(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Du hörst deine Gesprächspartner beim Telefonieren nur noch leise, verzerrt oder gar nicht – über den Lautsprecher klappt es aber? Dann ist meist die Hörmuschel oben am Display verschmutzt oder defekt. Bei Phone Doctor ${ORT} reinigen oder tauschen wir sie.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du eine defekte Hörmuschel?',
    anzeichen: [
      'Gesprächspartner sind am Ohr kaum oder gar nicht zu hören',
      'Der Ton knackt, rauscht oder klingt verzerrt',
      'Mit Freisprechen oder Kopfhörern ist alles normal',
      'Das Gitter oben am Display ist sichtbar verschmutzt',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir prüfen die Hörmuschel, reinigen das Gitter und tauschen die Hörmuschel, wenn sie defekt ist.',
      hatFaceId(k) ? 'Danach testen wir Telefonate, Annäherungssensor und Face ID.' : 'Danach testen wir Telefonate und den Annäherungssensor.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: `Wo sitzt die Hörmuschel beim ${k.name}?`,
        antwort:
          'Oben an der Vorderseite, meist als schmaler Schlitz am oberen Displayrand – das ist der kleine Lautsprecher, den du beim Telefonieren ans Ohr hältst.',
      },
      {
        frage: 'Wie teste ich, ob die Hörmuschel kaputt ist?',
        antwort:
          'Ruf jemanden an und schalte während des Gesprächs zwischen Hörer und Lautsprecher hin und her. Hörst du über den Lautsprecher alles normal, aber am Ohr kaum etwas, liegt es an der Hörmuschel. Prüf vorher, ob Bluetooth aus ist und keine Kopfhörer verbunden sind.',
      },
      {
        frage: `Warum ist mein ${k.name} beim Telefonieren so leise?`,
        antwort:
          'Häufig verstopfen Staub, Fusseln oder Make-up das feine Gitter der Hörmuschel. Erhöhe zuerst während eines Gesprächs die Lautstärke und nimm Schutzfolie oder Hülle ab, falls sie die Öffnung verdecken. Hilft das nicht, reinigen oder tauschen wir die Hörmuschel.',
      },
      {
        frage: 'Wie reinige ich die Hörmuschel selbst?',
        antwort:
          'Vorsichtig mit einer weichen, trockenen Zahnbürste oder einem Pinsel. Keine Flüssigkeiten, keine Nadeln und keine Druckluft direkt auf die Öffnung – das kann die Membran beschädigen. Wird es nicht besser, übernehmen wir das.',
      },
      hatFaceId(k)
        ? {
            frage: 'Funktioniert Face ID nach dem Hörmuschel-Tausch noch?',
            antwort: `Ja. Beim ${k.name} sitzt die Hörmuschel direkt neben Bauteilen von Face ID. Wir arbeiten hier besonders vorsichtig und testen Face ID nach der Reparatur.`,
          }
        : null,
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function lautsprecher(k: DetailKontext, reinigung: boolean): DetailInhalt {
  const preisReinigung = andererPreis(k, 'staubnetz');
  const preisTausch = andererPreis(k, 'lautsprecher');
  return {
    intro: [
      reinigung
        ? `Klingt der Lautsprecher deines ${k.name} leise, dumpf oder kratzig? Oft sitzen Staub und Schmutz im feinen Gitter. Bei Phone Doctor ${ORT} reinigen wir den Lautsprecher professionell und tauschen das Staubnetz – danach klingt er wieder klar.`
        : `Kein Klingelton, leise oder kratzige Musik, und auch Freisprechen klappt nicht mehr? Dann ist der Lautsprecher deines ${k.name} verschmutzt oder defekt. Bei Phone Doctor ${ORT} prüfen wir ihn und tauschen ihn aus.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du ein Problem mit dem Lautsprecher?',
    anzeichen: [
      'Klingelton und Musik sind leise oder dumpf',
      'Der Ton knackt, scheppert oder klingt verzerrt',
      'Im Lautsprechergitter unten am Gerät ist Schmutz zu sehen',
      'Nach Kontakt mit Wasser klingt der Lautsprecher anders',
    ],
    ablauf: ablaufStandard(
      k,
      reinigung
        ? 'Wir reinigen den Lautsprecher und setzen ein neues Staubnetz ein.'
        : 'Wir prüfen den Lautsprecher und tauschen ihn aus, wenn er defekt ist.',
      'Danach testen wir Klingelton, Musik und Freisprechen.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Wie bekomme ich den Lautsprecher am Handy sauber?',
        antwort:
          'Vorsichtig mit einer weichen, trockenen Zahnbürste oder einem Pinsel. Keine Nadeln, keine Flüssigkeiten und keine Druckluft direkt auf das Gitter – das kann die Membran beschädigen. Für eine gründliche Reinigung mit neuem Staubnetz kommst du zu uns.',
      },
      {
        frage: 'Warum hört sich mein Lautsprecher komisch an?',
        antwort:
          'Meist sind Staub und Schmutz im Gitter schuld, manchmal auch Feuchtigkeit oder eine beschädigte Membran nach einem Sturz. Klingt der Ton kratzig oder scheppert, schauen wir uns den Lautsprecher an.',
      },
      {
        frage: `Warum ist mein ${k.name} trotz voller Lautstärke so leise?`,
        antwort: `Prüf zuerst, ob der Stummmodus aus ist, kein Bluetooth-Gerät verbunden ist und die Hülle das Lautsprechergitter nicht verdeckt. Ist alles in Ordnung und der Ton trotzdem leise, ist meist das Gitter verschmutzt – dann hilft unsere Lautsprecher-Reinigung${preisReinigung !== null ? ` für ca. ${preisReinigung} €` : ''}.`,
      },
      {
        frage: 'Wie teste ich, ob der Lautsprecher kaputt ist?',
        antwort:
          'Trenne Bluetooth-Geräte und spiel Musik oder einen Klingelton bei voller Lautstärke ab. Klingt es über Kopfhörer normal, über den Lautsprecher aber leise oder verzerrt, liegt es am Lautsprecher oder am verschmutzten Gitter.',
      },
      {
        frage: 'Reicht eine Reinigung oder muss der Lautsprecher getauscht werden?',
        antwort: `Ist nur Schmutz die Ursache, reicht die Reinigung${preisReinigung !== null ? ` (ca. ${preisReinigung} €)` : ''}. Ist die Membran beschädigt oder kommt gar kein Ton mehr, tauschen wir den Lautsprecher${preisTausch !== null ? ` (ca. ${preisTausch} €)` : ' – den Preis nennen wir dir vorher'}.`,
      },
      {
        frage: 'Mein Lautsprecher klingt nach Wasserkontakt dumpf – was tun?',
        antwort:
          'Schalte das Gerät aus, lade es nicht und lass es mit dem Lautsprecher nach unten trocknen – bitte keinen Föhn. Bleibt der Ton dumpf, kann Feuchtigkeit oder Korrosion im Gerät sein. Dann solltest du es schnell zu uns bringen.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function mikrofon(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Deine Gesprächspartner verstehen dich nicht, Sprachnachrichten sind stumm oder rauschen? Dann ist meist das Mikrofon deines ${k.name} verschmutzt oder defekt. Bei Phone Doctor ${ORT} prüfen wir es und tauschen es aus.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du ein defektes Mikrofon?',
    anzeichen: [
      'Gesprächspartner hören dich leise, abgehackt oder gar nicht',
      'Sprachnachrichten und Videos haben keinen oder rauschenden Ton',
      'Der Sprachassistent versteht dich nicht mehr',
      'Mit Headset funktioniert alles normal',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir finden heraus, welches Mikrofon betroffen ist, reinigen die Öffnung und tauschen das Mikrofon, wenn es defekt ist.',
      'Danach testen wir Telefonate, Sprachnachrichten und Videoaufnahmen.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Wie teste ich, ob das Mikrofon kaputt ist?',
        antwort:
          'Nimm eine Sprachnotiz auf und film ein kurzes Video mit der Front- und mit der Rückkamera – dabei werden verschiedene Mikrofone genutzt. Hör dir die Aufnahmen an: Ist eine davon stumm oder rauscht, ist das entsprechende Mikrofon betroffen.',
      },
      {
        frage: 'Was kann ich selbst tun, wenn das Mikrofon nicht geht?',
        antwort:
          'Starte das Gerät neu, trenne Bluetooth-Geräte und nimm die Hülle ab. Prüf in den Einstellungen, ob die App Zugriff auf das Mikrofon hat. Hilft das alles nicht, ist das Mikrofon verschmutzt oder defekt.',
      },
      {
        frage: `Wo sitzt das Mikrofon beim ${k.name}?`,
        antwort: istHandy(k)
          ? 'Smartphones haben mehrere Mikrofone: Das wichtigste zum Telefonieren sitzt meist unten neben der Ladebuchse, weitere oben am Gerät und bei der Kamera. Welches betroffen ist, finden wir beim Prüfen heraus.'
          : `Dein ${k.name} hat mehrere Mikrofone an verschiedenen Stellen des Gehäuses. Welches betroffen ist, finden wir beim Prüfen heraus.`,
      },
      {
        frage: 'Warum geht das Mikrofon beim Telefonieren nicht, bei Videos aber schon?',
        antwort:
          'Dann ist oft nur eines der Mikrofone betroffen – beim Telefonieren nutzt das Gerät ein anderes als zum Beispiel bei Videos. Auch ein verbundenes Bluetooth-Gerät kann der Grund sein.',
      },
      {
        frage: 'Kann man das Mikrofon reinigen?',
        antwort:
          'Vorsichtig mit einer weichen, trockenen Bürste. Die Öffnungen sind sehr klein – bitte keine Nadeln, die durchstechen die Schutzmembran. Ist das Mikrofon danach immer noch stumm, tauschen wir es.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function sim(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Dein ${k.name} erkennt die SIM-Karte nicht mehr oder zeigt „Keine SIM“? Liegt es nicht an der Karte selbst, ist oft der SIM-Kartenleser beschädigt. Bei Phone Doctor ${ORT} tauschen wir ihn aus.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du einen defekten SIM-Kartenleser?',
    anzeichen: [
      'Meldung „Keine SIM-Karte“ oder „SIM ungültig“',
      'Das Netz fällt immer wieder weg',
      'Die SIM wird nur erkannt, wenn du auf das Fach drückst',
      'Verbogene Kontakte, nachdem die Karte falsch eingesetzt wurde',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir testen deine SIM-Karte und den Kartenleser und tauschen den Leser, wenn er defekt ist.',
      'Danach testen wir Netz, Anrufe und mobile Daten.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Warum erkennt mein Handy die SIM-Karte plötzlich nicht mehr?',
        antwort:
          'Häufige Gründe sind eine beschädigte oder verschmutzte SIM-Karte, ein verbogenes Kartenfach oder verbogene Kontakte im Kartenleser. Auch nach einem Sturz oder Wasserschaden kann der Leser ausfallen.',
      },
      {
        frage: 'Was kann ich selbst prüfen?',
        antwort:
          'Starte das Handy neu, schalte den Flugmodus kurz ein und wieder aus und setz die SIM-Karte neu ein. Teste die Karte in einem anderen Handy: Geht sie dort, liegt es an deinem Gerät – dann prüfen wir den Kartenleser.',
      },
      {
        frage: 'Was tun, wenn sich das SIM-Kartenfach nicht öffnen lässt?',
        antwort:
          'Nicht mit Gewalt hebeln – so verbiegen Fach und Kontakte erst recht. Bring dein Handy vorbei, wir öffnen das Fach vorsichtig.',
      },
      {
        frage: 'Kann ich übergangsweise eine eSIM nutzen?',
        antwort:
          'Wenn dein Handy und dein Mobilfunkanbieter eSIM unterstützen, ja – die eSIM braucht keinen Kartenleser. Frag dafür bei deinem Anbieter nach.',
      },
      {
        frage: 'Wie reinige ich das SIM-Fach?',
        antwort:
          'Nimm die Karte heraus und reinige Karte und Fach vorsichtig mit einem trockenen, weichen Tuch oder Pinsel. Keine Flüssigkeiten und nichts Metallisches in den Schacht stecken.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function kopfhoererbuchse(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Kopfhörer werden nicht erkannt, der Ton knackt oder kommt nur auf einer Seite? Dann ist oft die Kopfhörerbuchse deines ${k.name} verschmutzt oder defekt. Bei Phone Doctor ${ORT} reinigen oder tauschen wir sie.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Woran erkennst du eine defekte Kopfhörerbuchse?',
    anzeichen: [
      'Kopfhörer werden nicht erkannt',
      'Ton nur auf einer Seite oder mit Knacken',
      'Das Gerät zeigt Kopfhörer an, obwohl keine stecken',
      'Der Stecker sitzt locker',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir testen die Buchse mit unseren Kopfhörern, reinigen sie und tauschen sie, wenn sie defekt ist.',
      'Danach testen wir Ton, Mikrofon am Headset und Lautsprecher.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Woran erkenne ich, dass die Kopfhörerbuchse kaputt ist?',
        antwort:
          'Teste andere Kopfhörer. Funktionieren auch die nicht oder nur mit Wackeln, liegt es an der Buchse – oft sind Flusen oder Schmutz darin, manchmal ist die Buchse selbst beschädigt.',
      },
      {
        frage: 'Mein Gerät zeigt Kopfhörer an, obwohl keine stecken – was tun?',
        antwort:
          'Dann erkennt die Buchse fälschlich einen Stecker, zum Beispiel wegen Schmutz oder Feuchtigkeit. Der Lautsprecher bleibt dann stumm. Steck Kopfhörer ein paar Mal ein und aus; hilft das nicht, reinigen oder tauschen wir die Buchse.',
      },
      {
        frage: 'Wie reinige ich die Kopfhörerbuchse?',
        antwort:
          'Gerät ausschalten und Flusen vorsichtig mit einem Holzzahnstocher oder einer weichen Bürste lösen. Kein Metall und keine Flüssigkeiten verwenden.',
      },
      {
        frage: 'Kann ich übergangsweise Bluetooth-Kopfhörer nutzen?',
        antwort: 'Ja, Bluetooth-Kopfhörer funktionieren unabhängig von der Buchse.',
      },
      {
        frage: 'Warum knackt der Ton in der Kopfhörerbuchse?',
        antwort:
          'Meist liegt es an Schmutz oder an einem Wackelkontakt in der Buchse, seltener am Kabel der Kopfhörer. Teste andere Kopfhörer – knackt es weiterhin, prüfen wir die Buchse.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function tastatur(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Klemmende, doppelt schreibende oder ausgefallene Tasten an deinem ${k.name}? Bei Phone Doctor ${ORT} tauschen wir die Tastatur, damit du wieder normal tippen kannst.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Wann braucht dein MacBook eine neue Tastatur?',
    anzeichen: [
      'Einzelne Tasten klemmen, schreiben doppelt oder gar nicht',
      'Tasten fühlen sich nach einem verschütteten Getränk klebrig an',
      'Die Tastaturbeleuchtung fällt aus',
      'Tastenkappen sind abgebrochen oder fehlen',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir öffnen dein MacBook und tauschen die Tastatur aus.',
      'Danach testen wir jede Taste, die Beleuchtung und das Trackpad.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Kann man beim MacBook einzelne Tasten tauschen?',
        antwort: `Manchmal: Ist nur eine Tastenkappe abgebrochen, lässt sie sich unter Umständen einzeln ersetzen. Ist der Mechanismus darunter defekt oder sind mehrere Tasten betroffen, tauschen wir die Tastatur. Bei vielen MacBooks ist sie fest mit dem Gehäuseoberteil verbunden, deshalb ist der Tausch aufwendig. Wir schauen uns dein ${k.name} an und sagen dir, welche Lösung möglich ist.`,
      },
      {
        frage: 'Was tun, wenn ich etwas über die Tastatur verschüttet habe?',
        antwort:
          'Sofort ausschalten, Netzteil trennen und das MacBook aufgeklappt umgedreht abtropfen lassen – und nicht wieder einschalten. Bring es schnell zu uns: Je früher wir es öffnen und reinigen, desto besser die Chancen.',
      },
      {
        frage: 'Meine MacBook-Tastatur reagiert nicht – was kann ich selbst tun?',
        antwort:
          'Starte den Mac neu und prüf, ob in den Bedienungshilfen „Langsame Tasten“ aktiv ist. Funktioniert eine externe Tastatur, die interne aber nicht, liegt ein Hardwarefehler vor – dann prüfen wir die Tastatur.',
      },
      {
        frage: 'Kann ich übergangsweise eine externe Tastatur nutzen?',
        antwort: 'Ja, jede USB- oder Bluetooth-Tastatur funktioniert am Mac. So kannst du weiterarbeiten, bis die Reparatur erledigt ist.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
      versicherungFaq(k),
    ]),
  };
}

function datenrettung(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Dein ${k.name} geht nicht mehr an, und darauf sind Fotos, Dokumente oder Chats, die du unbedingt brauchst? Datenrettung ist eine unserer Spezialitäten: Wir arbeiten direkt auf der Platine und bringen defekte Geräte mit Mikrolöten und Reparaturen auf Chip-Ebene so weit zum Laufen, dass wir deine Daten sichern können.`,
      `Die Datenrettung für das ${k.name} kostet ab ${k.ab} €. Wie gut die Chancen stehen und was es genau kostet, sagen wir dir ehrlich, nachdem wir uns das Gerät angeschaut haben – ohne deine Zustimmung machen wir nichts.`,
    ],
    anzeichenTitel: 'Wann wir deine Daten retten',
    anzeichen: [
      'Das Gerät geht nach einem Sturz, Wasser- oder Platinenschaden nicht mehr an',
      'Es startet ständig neu oder bleibt beim Start hängen',
      'Das Display ist kaputt, und du kommst nicht mehr an deine Daten',
      'Es gibt kein Backup, und die Daten sind wichtig',
    ],
    ablauf: [
      `Du bringst dein Gerät ohne Termin vorbei. Nach der Diagnose${diagnosePreisFuer(k.typ) ? ` (${diagnosePreisFuer(k.typ)} €)` : ''} sagen wir dir ehrlich, wie die Chancen stehen und was es kostet. Können wir keine Daten retten, zahlst du nur die Diagnose.`,
      'Wir reparieren das Gerät auf der Platine – mit Mikrolöten und Arbeiten auf Chip-Ebene – so weit, dass es wieder startet.',
      'Wir sichern deine Daten.',
      'Deine Daten behandeln wir dabei selbstverständlich vertraulich.',
    ],
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: `Wie komme ich an meine Daten, wenn mein ${k.name} nicht mehr angeht?`,
        antwort:
          'Wir bringen das Gerät per Reparatur auf der Platine so weit zum Laufen, dass wir die Daten sichern können – auch nach Sturz-, Wasser- oder Platinenschäden und wenn es kein Lebenszeichen mehr zeigt.',
      },
      {
        frage: 'Warum ist Datenrettung teurer als eine normale Reparatur?',
        antwort:
          'Weil es meist Feinarbeit unter dem Mikroskop ist: Wir suchen den Fehler auf der Platine und tauschen einzelne Chips und Bauteile per Mikrolöten. Das braucht Erfahrung, Spezialwerkzeug und Zeit.',
      },
      {
        frage: 'Helfen kostenlose Datenrettungsprogramme?',
        antwort:
          'Nur bei versehentlich gelöschten Dateien auf einem Gerät, das noch funktioniert. Ist das Gerät defekt und startet nicht mehr, helfen solche Programme nicht – dann muss zuerst die Hardware repariert werden.',
      },
      {
        frage: 'Wie viel Erfahrung habt ihr mit Datenrettung?',
        antwort: 'Wir retten seit über 10 Jahren Daten und haben schon mehr als 1.000 Datenrettungen erfolgreich abgeschlossen – zum Beispiel bei Handys im Boot-Loop oder nach Wasserschaden komplett toten Geräten.',
      },
      {
        frage: 'Wie gut sind die Chancen, meine Daten zurückzubekommen?',
        antwort:
          'Das hängt vom Schaden ab. Oft lässt sich auch bei Geräten, die kein Lebenszeichen mehr zeigen, noch viel retten. Ehrlich sagen können wir es dir, nachdem wir uns das Gerät angeschaut haben.',
      },
      {
        frage: 'Was sollte ich vorher auf keinen Fall tun?',
        antwort:
          'Setze das Gerät nicht zurück, öffne es nicht selbst und lade es nach einem Wasserschaden nicht – das kann die Chancen auf deine Daten verringern.',
      },
      istMac(k)
        ? {
            frage: 'Kann man beim MacBook nicht einfach die SSD ausbauen?',
            antwort:
              'Bei vielen neueren MacBooks ist der Speicher fest auf der Platine verlötet und verschlüsselt. Datenrettung heißt hier, die Platine so weit zu reparieren, dass der Mac wieder startet – genau das machen wir.',
          }
        : null,
      {
        frage: 'Behandelt ihr meine Daten vertraulich?',
        antwort: 'Ja, selbstverständlich. Wir sehen uns nur an, was für die Datenrettung nötig ist.',
      },
      {
        frage: 'Wie lange dauert eine Datenrettung?',
        antwort:
          'Das hängt vom Schaden ab. Nachdem wir uns das Gerät angeschaut haben, sagen wir dir, womit du rechnen kannst.',
      },
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function wasserschaden(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Ist dein ${k.name} nass geworden, zählt jede Stunde: Schalte es aus, ${istMac(k) ? 'trenn das Netzteil' : 'lade es nicht'} und bring es so schnell wie möglich vorbei – Reis oder Föhn helfen nicht. Wir öffnen das Gerät, reinigen die Platine professionell von Feuchtigkeit und Korrosion und reparieren beschädigte Bauteile per Mikrolöten.`,
      `Die Wasserschaden-Reparatur für das ${k.name} kostet ab ${k.ab} €. Den genauen Preis nennen wir dir, nachdem wir das Gerät geprüft haben.`,
    ],
    anzeichenTitel: 'Woran erkennst du einen Wasserschaden?',
    anzeichen: istMac(k)
      ? [
          'Das MacBook geht nach Kontakt mit Flüssigkeit nicht mehr an',
          'Tasten kleben oder reagieren nicht',
          'Flecken im Display oder Fehler am Trackpad',
          'Der Mac startet neu oder lädt nicht mehr',
        ]
      : [
          'Das Gerät geht nach Kontakt mit Wasser nicht mehr an',
          'Flecken oder Streifen im Display',
          'Lautsprecher klingt dumpf, Kamera beschlagen',
          'Laden funktioniert nicht mehr oder es erscheint ein Feuchtigkeitshinweis',
        ],
    ablauf: [
      'Du bringst dein Gerät so schnell wie möglich vorbei – ohne Termin.',
      'Wir öffnen es, reinigen die Platine von Feuchtigkeit und Korrosion und prüfen die Bauteile einzeln.',
      'Beschädigte Bauteile, Anschlüsse und Leiterbahnen reparieren wir per Mikrolöten. Den Preis nennen wir dir vorher.',
      'Lässt sich das Gerät nicht mehr retten, versuchen wir, zumindest deine Daten zu sichern.',
    ],
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: `Kann man ein ${k.name} mit Wasserschaden noch reparieren?`,
        antwort:
          'Oft ja – vor allem, wenn du schnell kommst. Wir reinigen die Platine professionell und reparieren beschädigte Bauteile per Mikrolöten. Wie gut die Chancen stehen, sagen wir dir ehrlich, nachdem wir das Gerät geprüft haben.',
      },
      {
        frage: 'Was sollte ich sofort tun?',
        antwort: istMac(k)
          ? 'Sofort ausschalten, Netzteil und Zubehör trennen, das MacBook aufgeklappt umgedreht abtropfen lassen und nicht wieder einschalten. Dann so schnell wie möglich zu uns bringen.'
          : 'Sofort ausschalten, nicht laden, Hülle und SIM-Karte herausnehmen und das Gerät nicht wieder einschalten. Dann so schnell wie möglich zu uns bringen.',
      },
      {
        frage: 'Hilft Reis oder ein Föhn?',
        antwort:
          'Nein. Reis zieht die Feuchtigkeit nicht aus dem Gerät, und ein Föhn kann Bauteile zusätzlich beschädigen. Beides kostet nur Zeit, in der sich Korrosion bildet.',
      },
      {
        frage: 'Mein Gerät funktioniert noch – soll ich es trotzdem bringen?',
        antwort:
          'Ja. Korrosion entsteht oft erst in den Tagen danach und kann dann Bauteile zerstören. Wenn wir das Gerät früh reinigen, verhinderst du größere Schäden.',
      },
      {
        frage: 'Kann ich meine Daten retten, wenn das Gerät nicht mehr angeht?',
        antwort:
          'Oft ja. Datenrettung ist eine unserer Spezialitäten: Wir bringen das Gerät per Mikrolöten so weit zum Laufen, dass wir die Daten sichern können.',
      },
      {
        frage: 'Gibt es Garantie auf die Wasserschaden-Reparatur?',
        antwort:
          'Unsere 6 Monate Garantie gelten für alle Reparaturen – Wasserschäden sind davon ausgenommen. Deine gesetzlichen Gewährleistungsrechte bleiben unberührt.',
      },
      {
        frage: 'Wie lange dauert die Reparatur?',
        antwort:
          'Das hängt vom Schaden ab. Nachdem wir das Gerät geöffnet und geprüft haben, sagen wir dir, womit du rechnen kannst.',
      },
      versicherungFaq(k),
      terminFaq(k),
      ortFaq(k),
    ]),
  };
}

function komplett(k: DetailKontext): DetailInhalt {
  return {
    intro: [
      `Lohnt sich beim ${k.name} keine Einzelreparatur mehr, tauschen wir die komplette Einheit. Bei Phone Doctor ${ORT} beraten wir dich vorher ehrlich, welche Lösung sinnvoll ist.`,
      `${preisSatz(k)}. ${abschluss(k)}`,
    ],
    anzeichenTitel: 'Wann ist ein Komplett-Tausch sinnvoll?',
    anzeichen: [
      'Mehrere Teile sind gleichzeitig beschädigt',
      'Eine Einzelreparatur wäre teurer oder unsicherer',
      'Ersatzteile für die Einzelreparatur sind nicht mehr erhältlich',
    ],
    ablauf: ablaufStandard(
      k,
      'Wir tauschen die komplette Einheit aus.',
      'Danach testen wir alle Funktionen.',
    ),
    faqs: sammeln(k, [
      preisFaq(k),
      {
        frage: 'Was bedeutet Komplett-Tausch?',
        antwort: `Statt einzelne Teile zu reparieren, tauschen wir beim ${k.name} die komplette Einheit aus. Das ist sinnvoll, wenn mehrere Teile beschädigt sind oder sich eine Einzelreparatur nicht lohnt.`,
      },
      {
        frage: 'Wann lohnt sich der Komplett-Tausch statt einer Einzelreparatur?',
        antwort:
          'Wenn mehrere Schäden zusammenkommen oder einzelne Ersatzteile nicht mehr zu bekommen sind. Wir schauen uns dein Gerät an und sagen dir ehrlich, welche Lösung günstiger und sinnvoller ist.',
      },
      {
        frage: `Lohnt sich das für ein älteres ${k.name} noch?`,
        antwort:
          'Das hängt vom Zustand des übrigen Geräts ab. Wenn sich die Reparatur nicht mehr lohnt, sagen wir dir das offen – du entscheidest.',
      },
      dauerFaq(k, false),
      datenFaq(k),
      garantieFaq(k),
      terminFaq(k),
      ortFaq(k),
      versicherungFaq(k),
    ]),
  };
}

/** Reparaturen mit den ursprünglichen Texten (iPhone, iPad, Samsung, MacBook mit Festpreis). */
const ALTE_IDS = ['akku', 'display', 'glas', 'ladebuchse', 'backcover', 'kameraglas', 'kamera', 'hoermuschel', 'lautsprecher', 'staubnetz', 'mikrofon', 'sim', 'kopfhoererbuchse', 'tastatur', 'datenrettung', 'wasserschaden', 'komplett'];

export function detailInhalt(k: DetailKontext): DetailInhalt {
  const alt = ['handy', 'tablet', 'mac'].includes(k.typ) && k.eintraege.length > 0 && ALTE_IDS.includes(k.reparatur.id);
  if (!alt) return weitereInhalt(k);
  switch (k.reparatur.id) {
    case 'akku':
      return akku(k);
    case 'display':
      return display(k);
    case 'glas':
      return glas(k);
    case 'ladebuchse':
      return ladebuchse(k);
    case 'backcover':
      return rueckseite(k);
    case 'kameraglas':
      return kameraglas(k);
    case 'kamera':
      return kamera(k);
    case 'hoermuschel':
      return hoermuschel(k);
    case 'lautsprecher':
      return lautsprecher(k, false);
    case 'staubnetz':
      return lautsprecher(k, true);
    case 'mikrofon':
      return mikrofon(k);
    case 'sim':
      return sim(k);
    case 'kopfhoererbuchse':
      return kopfhoererbuchse(k);
    case 'tastatur':
      return tastatur(k);
    case 'datenrettung':
      return datenrettung(k);
    case 'wasserschaden':
      return wasserschaden(k);
    default:
      return komplett(k);
  }
}

export { qualitaetLabel };

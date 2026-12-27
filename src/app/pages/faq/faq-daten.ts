export interface FaqEntry {
  frage: string;
  antwort: string;
}

export const FAQS: FaqEntry[] = [
  {
    frage: 'Was kostet eine Handy-Reparatur bei Phone Doctor in Frankfurt?',
    antwort:
      'Der Preis hängt vom Gerät und vom Schaden ab – ein Display-Tausch beim iPhone kostet anders als bei einem Samsung Galaxy oder Xiaomi. Du bekommst vor jeder Reparatur einen unverbindlichen Kostenvoranschlag. Am schnellsten geht es, wenn du uns dein Modell und den Schaden per WhatsApp schickst – dann nennen wir dir direkt einen Preis.',
  },
  {
    frage: 'Wie lange dauert eine Display- oder Akku-Reparatur?',
    antwort:
      'Viele Standardreparaturen wie Display-Tausch oder Akku-Wechsel erledigen wir noch am selben Tag, oft während du wartest. Die genaue Dauer hängt vom Modell und der Ersatzteil-Verfügbarkeit ab – ruf kurz an oder schreib uns per WhatsApp, dann sagen wir dir, wie schnell es geht.',
  },
  {
    frage: 'Brauche ich einen Termin?',
    antwort:
      'Nein, du kannst einfach während der Öffnungszeiten vorbeikommen: Montag bis Freitag 09:30–17:30 Uhr, Samstag 11:00–17:00 Uhr. Wenn du sichergehen willst, dass dein Ersatzteil vorrätig ist, melde dich am besten vorher kurz per WhatsApp oder Telefon an.',
  },
  {
    frage: 'Welche Geräte repariert ihr?',
    antwort:
      'Wir reparieren Smartphones, Tablets und iPads, Laptops und MacBooks, Smartwatches wie die Apple Watch, PCs, Spielkonsolen, Fernseher und E-Scooter. Auch bei anderen Elektronikgeräten hilft dir unser Team gern weiter – frag einfach nach.',
  },
  {
    frage: 'Welche Marken repariert ihr?',
    antwort:
      'Alle gängigen Marken: Apple (iPhone, iPad, MacBook), Samsung Galaxy, Xiaomi, Huawei, Google Pixel, OnePlus und viele mehr. Auch ältere Modelle sind kein Problem, solange Ersatzteile verfügbar sind.',
  },
  {
    frage: 'Mein Handy geht nicht mehr an – könnt ihr helfen?',
    antwort:
      'Ja, bring das Gerät einfach vorbei. Wir prüfen, woran es liegt – oft ist es nur der Akku oder die Ladebuchse. Die Diagnose kostet beim Handy 30 €, bei Tablets und Notebooks 49 €. Danach nennen wir dir den Preis, und du entscheidest, ob wir reparieren sollen.',
  },
  {
    frage: 'Was soll ich bei einem Wasserschaden tun?',
    antwort:
      'Schalte das Gerät sofort aus, lade es nicht auf und versuche nicht, es mit einem Föhn zu trocknen. Bring es so schnell wie möglich zu uns – je früher wir das Gerät öffnen und reinigen können, desto höher sind die Rettungschancen. Wir reinigen die Platine professionell und reparieren beschädigte Bauteile per Mikrolöten – mehr dazu auf unserer Seite zur Wasserschaden-Reparatur.',
  },
  {
    frage: 'Bleiben meine Daten bei der Reparatur erhalten?',
    antwort:
      'Ja, in der Regel schon: Wir setzen dein Gerät nicht zurück, Fotos, Apps und Nachrichten bleiben bei Display-, Akku- und den meisten anderen Reparaturen auf dem Gerät. Ein Backup vorab empfehlen wir trotzdem, falls das möglich ist. Deine Daten werden bei uns selbstverständlich vertraulich behandelt.',
  },
  {
    frage: 'Was kostet die Diagnose?',
    antwort:
      'Muss der Fehler erst gesucht werden – etwa wenn das Gerät nicht mehr angeht, nach einem Wasserschaden oder für eine Datenrettung –, kostet die Diagnose beim Handy 30 €, bei Tablets, iPads, Notebooks und MacBooks 49 €. Bei Reparaturen mit Festpreis wie Display- oder Akku-Tausch nennen wir dir den Preis direkt.',
  },
  {
    frage: 'Mein Handy geht nicht mehr an – sind meine Daten jetzt weg?',
    antwort:
      'In vielen Fällen nicht. Datenrettung ist unsere Spezialität: Seit über 10 Jahren und in mehr als 1.000 erfolgreichen Datenrettungen haben wir Geräte im Boot-Loop, nach Wasserschaden oder ohne jedes Lebenszeichen per Mikrolöten wieder so weit zum Laufen gebracht, dass wir die Daten sichern konnten. Können wir keine Daten retten, zahlst du nur die Diagnose.',
  },
  {
    frage: 'Kann man Fotos und WhatsApp-Chats ohne Backup retten?',
    antwort:
      'Oft ja. Ohne Backup liegen die Daten nur auf dem Gerät selbst – deshalb bringen wir es wieder zum Laufen und sichern Fotos, WhatsApp-Chats und Kontakte direkt vom Gerät. Setze es vorher auf keinen Fall zurück, das würde diese Daten endgültig löschen.',
  },
  {
    frage: 'Mein Laptop oder MacBook startet nicht mehr – kann man die Daten retten?',
    antwort:
      'Ja, in vielen Fällen. Wir suchen den Fehler und bringen das Gerät so weit zum Laufen, dass wir deine Daten sichern können. Bei neueren MacBooks ist der Speicher fest verlötet und verschlüsselt – dort reparieren wir das Mainboard. Die Diagnose kostet 49 €; können wir keine Daten retten, zahlst du nur diese.',
  },
  {
    frage: 'Muss ich für die Reparatur oder Datenrettung meinen Code angeben?',
    antwort:
      'Für eine Datenrettung ja: Bei iPhones und modernen Android-Handys sind die Daten verschlüsselt und lassen sich nur mit deinem Code sichern. Für die Funktionsprüfung nach einer Reparatur hilft er uns ebenfalls. Wir nutzen ihn nur dafür und behandeln deine Daten vertraulich – Sperren umgehen wir nicht.',
  },
  {
    frage: 'Hilft Reis, wenn das Handy ins Wasser gefallen ist?',
    antwort:
      'Nein. Reis holt die Feuchtigkeit nicht aus dem Gerät, und die Zeit arbeitet gegen dich: Wasser lässt die Platine korrodieren. Schalte das Handy aus, lade es nicht und bring es so schnell wie möglich vorbei.',
  },
  {
    frage: 'Bekomme ich Garantie auf die Reparatur?',
    antwort:
      'Ja, auf jede Reparatur bekommst du 6 Monate Garantie – auf das verbaute Ersatzteil und unsere Arbeit. Ausgenommen sind Wasserschäden und daraus entstehende Folgeschäden. Deine gesetzlichen Gewährleistungsrechte bleiben davon unberührt.',
  },
  {
    frage: 'Macht ihr Kostenvoranschläge für die Handyversicherung?',
    antwort:
      'Ja. Ist dein Handy versichert, erstellen wir dir einen Kostenvoranschlag, den du bei deiner Handyversicherung einreichen kannst. Bring das Gerät einfach ohne Termin vorbei.',
  },
  {
    frage: 'Verwendet ihr Originalteile?',
    antwort:
      'Wir verbauen hochwertige, geprüfte Ersatzteile. Je nach Modell gibt es verschiedene Qualitätsstufen – wir beraten dich vor der Reparatur offen, welche Option für dein Gerät und dein Budget am meisten Sinn ergibt.',
  },
  {
    frage: 'Lohnt sich die Reparatur oder soll ich lieber ein neues Handy kaufen?',
    antwort:
      'In den meisten Fällen ist die Reparatur deutlich günstiger als ein Neukauf – und nachhaltiger. Wir beraten dich ehrlich: Wenn sich eine Reparatur bei deinem Gerät nicht mehr lohnt, sagen wir dir das offen.',
  },
  {
    frage: 'Wie erfahre ich, wann mein Gerät fertig ist?',
    antwort:
      'Wir benachrichtigen dich, sobald dein Gerät abholbereit ist – auf Wunsch per E-Mail, Anruf oder WhatsApp. Über den Link in unserer Status-E-Mail kannst du den Stand deiner Reparatur auch jederzeit online einsehen.',
  },
  {
    frage: 'Verkauft ihr auch Zubehör?',
    antwort:
      'Ja, bei uns bekommst du auch Zubehör wie Hüllen, Panzerglas und Kopfhörer. Auf Wunsch bringen wir den Displayschutz direkt nach der Reparatur an.',
  },
  {
    frage: 'Wo finde ich euch in Frankfurt?',
    antwort:
      'Du findest uns in der Borsigallee 37, 60388 Frankfurt am Main (Bergen-Enkheim, gegenüber dem Hessen-Center). Erreichbar sind wir unter 06109 7196886, mobil und per WhatsApp unter 0176 80733316 oder per E-Mail an info@phonedoctorffm.de.',
  },
  {
    frage: 'Seid ihr im Hessen-Center?',
    antwort:
      'Nein. Unser Laden ist nicht im Einkaufszentrum, sondern direkt gegenüber dem Hessen-Center auf der anderen Straßenseite: Borsigallee 37, 60388 Frankfurt-Bergen-Enkheim. Vom Hessen-Center sind es nur ein paar Schritte zu uns.',
  },
];

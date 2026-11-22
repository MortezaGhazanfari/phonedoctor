import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavBarComponent } from '../../core/nav-bar/nav-bar.component';
import { FooterComponent } from '../../core/footer/footer.component';
import { CONTACT_CONFIG, telefonAnzeige } from '../../core/contact/contact.config.config';
import { SITE_URL, SeoService } from '../../core/seo/seo.service';
import { DeviceModel, GENERAL_SERVICES, PRICE_DATA, PriceEntry } from '../preise/price-data';
import { KATEGORIEN } from '../preise/reparatur-kategorien';
import { abPreis, anzeigeName, findeModell, modellSlug } from '../preise/geraete';
import { Faq, ReparaturSeite, seiteFuerModell } from '../reparatur/reparatur-seiten';
import { QUALITAET_INFO } from '../preise/qualitaeten';
import { WeitereReparatur, weitereReparaturenFuer } from '../preise/weitere-reparaturen';

interface Reparatur {
  id: string;
  label: string;
  ab: number;
  eintraege: PriceEntry[];
  info: string;
}

interface Verwandt {
  name: string;
  slug: string;
}

/** Reihenfolge nach Häufigkeit der Kundenanfragen; nicht gelistete Reparaturen folgen danach. */
const REIHENFOLGE = ['display', 'glas', 'akku', 'ladebuchse', 'backcover', 'tastatur', 'kamera', 'kameraglas', 'wasserschaden', 'datenrettung'];

/** Kurze Erklärung je Reparaturart, damit Kunden (und Suchmaschinen) wissen, was gemacht wird. */
const REPARATUR_INFO: Record<string, string> = {
  display: 'Wir tauschen die komplette Displayeinheit aus Glas, Bildschirm und Touch – bei Rissen, Streifen, schwarzem Bild oder wenn der Touch nicht reagiert.',
  glas: 'Ist nur das Glas gesprungen und das Bild darunter in Ordnung, tauschen wir nur das Frontglas – oft günstiger als ein ganzes Display.',
  akku: 'Neuer Akku, wenn dein Gerät schnell leer ist, sich plötzlich ausschaltet oder der Akku aufgebläht ist.',
  ladebuchse: 'Lädt das Gerät nur noch mit Wackeln oder gar nicht mehr? Oft reicht eine Reinigung, sonst tauschen wir die Ladebuchse.',
  backcover: 'Gesprungene Rückseite? Wir ersetzen das Rückglas bzw. Backcover, damit kein Staub und keine Feuchtigkeit eindringen.',
  kameraglas: 'Splitter im Kameraglas führen zu unscharfen Fotos – wir tauschen das Schutzglas der Kamera.',
  kamera: 'Unscharfe, flackernde oder schwarze Kamera? Wir tauschen das Kameramodul.',
  hoermuschel: 'Hörst du beim Telefonieren nichts oder nur leise? Dann tauschen wir die Hörmuschel.',
  lautsprecher: 'Kein Ton beim Klingeln oder bei Musik? Wir prüfen und tauschen den Lautsprecher.',
  staubnetz: 'Leiser oder kratziger Ton durch Schmutz: Wir reinigen den Lautsprecher und tauschen das Staubnetz.',
  mikrofon: 'Dein Gesprächspartner versteht dich nicht? Wir tauschen das Mikrofon.',
  sim: 'SIM-Karte wird nicht erkannt? Wir tauschen den SIM-Kartenleser.',
  kopfhoererbuchse: 'Kopfhörer werden nicht erkannt oder knacken? Wir tauschen die Kopfhörerbuchse.',
  tastatur: 'Klemmende oder ausgefallene Tasten: Wir tauschen die Tastatur.',
  datenrettung: 'Datenrettung ist eine unserer Spezialitäten: Mit Mikrolöten und Reparaturen auf Chip-Ebene holen wir Fotos, Chats und Dokumente auch von Geräten, die nicht mehr angehen.',
  wasserschaden: 'Wir reinigen die Platine professionell von Feuchtigkeit und Korrosion und reparieren beschädigte Bauteile per Mikrolöten.',
  komplett: 'Lohnt sich keine Einzelreparatur, tauschen wir die komplette Einheit.',
};

/** Erklärung der Qualitätsstufen, wenn ein Modell mehrere anbietet. */

function aufzaehlung(teile: string[]): string {
  return teile.length > 1 ? `${teile.slice(0, -1).join(', ')} und ${teile[teile.length - 1]}` : teile.join('');
}

function qualitaetLabel(q: string): string {
  if (!q) return 'Austausch / Reparatur';
  if (q === 'ab') return 'Preis ab';
  return q;
}

@Component({
  selector: 'app-modell-page',
  standalone: true,
  imports: [CommonModule, RouterLink, NavBarComponent, FooterComponent],
  templateUrl: './modell.component.html',
  styleUrls: ['./modell.component.scss'],
})
export class ModellComponent {
  private seo = inject(SeoService);

  contact = CONTACT_CONFIG;
  telefonAnzeige = telefonAnzeige;
  general = GENERAL_SERVICES;
  qualitaetLabel = qualitaetLabel;

  modell: DeviceModel | null = null;
  name = '';
  reparaturen: Reparatur[] = [];
  seite: ReparaturSeite | null = null;
  verwandte: Verwandt[] = [];
  faqs: Faq[] = [];
  qualitaeten: { name: string; text: string }[] = [];
  weitere: WeitereReparatur[] = [];

  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((params) => this.laden(params.get('modell') ?? ''));
  }

  private laden(slug: string): void {
    const m = findeModell(slug) ?? null;
    this.modell = m;
    if (!m) {
      this.seo.setTitle('Modell nicht gefunden – Phone Doctor Frankfurt');
      return;
    }

    this.name = anzeigeName(m);
    this.seite = seiteFuerModell(m);
    const rang = (id: string) => (REIHENFOLGE.indexOf(id) === -1 ? REIHENFOLGE.length : REIHENFOLGE.indexOf(id));
    this.reparaturen = KATEGORIEN.filter((k) => m.repairs[k.id]?.length)
      .sort((a, b) => rang(a.id) - rang(b.id))
      .map((k) => ({
        id: k.id,
        label: k.label,
        ab: abPreis(m.repairs[k.id])!,
        eintraege: m.repairs[k.id],
        info: REPARATUR_INFO[k.id] ?? '',
      }));

    this.weitere = weitereReparaturenFuer(m);

    const stufen = new Set(this.reparaturen.flatMap((r) => r.eintraege.map((e) => e.q)));
    this.qualitaeten = Object.keys(QUALITAET_INFO)
      .filter((q) => stufen.has(q))
      .map((q) => ({ name: q, text: QUALITAET_INFO[q] }));

    const gleicheMarke = PRICE_DATA.filter((x) => x.brand === m.brand && x !== m && seiteFuerModell(x) === this.seite);
    const idx = PRICE_DATA.indexOf(m);
    this.verwandte = gleicheMarke
      .sort((a, b) => Math.abs(PRICE_DATA.indexOf(a) - idx) - Math.abs(PRICE_DATA.indexOf(b) - idx))
      .slice(0, 8)
      .map((x) => ({ name: anzeigeName(x), slug: modellSlug(x) }));

    this.faqs = this.erstelleFaqs();

    // Titel und Beschreibung so kurz halten, dass Google sie nicht abschneidet (ca. 65 / 155 Zeichen).
    const kurz = this.name.replace(/\s*\([^)]*\)/g, '');
    const eindeutig = PRICE_DATA.filter((x) => anzeigeName(x).replace(/\s*\([^)]*\)/g, '') === kurz).length === 1;
    const titelName = eindeutig ? kurz : this.name;
    const display = abPreis(m.repairs['display']);
    const akku = abPreis(m.repairs['akku']);
    const teile = [display !== null ? `Display ab ${display} €` : '', akku !== null ? `Akku ab ${akku} €` : ''].filter(Boolean);
    const passend = [
      `${titelName} Reparatur Frankfurt – ${teile.join(', ')} | Phone Doctor`,
      `${titelName} Reparatur Frankfurt – ${teile[0]} | Phone Doctor`,
      `${titelName} Reparatur Frankfurt | Phone Doctor`,
    ].filter((x) => teile.length || !x.includes('– '));
    this.seo.setTitle(passend.find((x) => x.length <= 65) ?? passend[passend.length - 1]);
    const schluss = ' 6 Monate Garantie, oft am selben Tag.';
    let beschreibung = `${titelName} kaputt? Reparatur in Frankfurt:`;
    let n = 0;
    for (const r of this.reparaturen) {
      const naechste = `${beschreibung}${n ? ',' : ''} ${r.label} ab ${r.ab} €`;
      if ((naechste + '.' + schluss).length > 155) break;
      beschreibung = naechste;
      n++;
    }
    if (!n) beschreibung = `${titelName} kaputt? Reparatur in Frankfurt, gegenüber dem Hessen-Center`;
    this.seo.setDescription(`${beschreibung}.${schluss}`);
    this.setzeStrukturierteDaten(slug);
  }

  private erstelleFaqs(): Faq[] {
    const faqs: Faq[] = [];
    const preisText = (r: Reparatur) =>
      r.eintraege.length > 1
        ? r.eintraege.map((e) => `${qualitaetLabel(e.q)}: ca. ${e.p} €`).join(', ')
        : `ca. ${r.ab} €`;
    const display = this.reparaturen.find((r) => r.id === 'display');
    if (display) {
      faqs.push({
        frage: `Was kostet eine Display-Reparatur beim ${this.name}?`,
        antwort: `Bei Phone Doctor in Frankfurt kostet der Display-Tausch für das ${this.name} ab ${display.ab} € (${preisText(display)}). Der genaue Preis wird vor der Reparatur bestätigt.`,
      });
    }
    const akku = this.reparaturen.find((r) => r.id === 'akku');
    if (akku) {
      faqs.push({
        frage: `Was kostet ein neuer Akku für das ${this.name}?`,
        antwort: `Der Akku-Tausch für das ${this.name} kostet bei uns ab ${akku.ab} € (${preisText(akku)}).`,
      });
    }
    for (const id of ['ladebuchse', 'backcover']) {
      const r = this.reparaturen.find((x) => x.id === id);
      if (r) {
        faqs.push({
          frage: `Was kostet ${id === 'ladebuchse' ? 'die Ladebuchse-Reparatur' : 'eine neue Rückseite'} beim ${this.name}?`,
          antwort: `Bei Phone Doctor in Frankfurt kostet das ab ${r.ab} € (${preisText(r)}).`,
        });
      }
    }
    faqs.push({
      frage: `Bekomme ich Garantie auf die ${this.name} Reparatur?`,
      antwort:
        'Ja, auf jede Reparatur gibt es 6 Monate Garantie auf das Ersatzteil und unsere Arbeit – außer bei Wasserschäden. Deine gesetzlichen Gewährleistungsrechte bleiben davon unberührt.',
    });
    faqs.push({
      frage: `Bleiben meine Daten auf dem ${this.name} erhalten?`,
      antwort:
        'In der Regel ja: Wir setzen dein Gerät nicht zurück, Fotos, Apps und Nachrichten bleiben auf dem Gerät. Ein Backup vorab empfehlen wir trotzdem.',
    });
    faqs.push({
      frage: `Wo kann ich mein ${this.name} in Frankfurt reparieren lassen?`,
      antwort: `Bei Phone Doctor in der Borsigallee 37, 60388 Frankfurt am Main (Bergen-Enkheim, gegenüber dem Hessen-Center). Du kannst ohne Termin vorbeikommen: Mo–Fr 09:30–17:30 Uhr, Sa 11:00–17:00 Uhr.`,
    });
    faqs.push({
      frage: `Wie lange dauert die Reparatur meines ${this.name}?`,
      antwort:
        'Display- und Akku-Tausch sind bei vorrätigen Teilen meist in 30 bis 90 Minuten erledigt – du kannst warten und musst dein Handy nicht einschicken. Frag am besten kurz per WhatsApp nach, ob dein Ersatzteil da ist.',
    });
    if (this.weitere.length) {
      faqs.push({
        frage: `Repariert ihr beim ${this.name} auch ${aufzaehlung(this.weitere.slice(0, 3).map((w) => w.label))}?`,
        antwort: `Ja. Neben den Reparaturen mit Richtpreis helfen wir dir beim ${this.name} auch bei ${aufzaehlung(this.weitere.map((w) => w.label))}. Den Preis nennen wir dir, nachdem wir uns dein Gerät angeschaut haben – komm einfach ohne Termin in die Borsigallee 37 oder schreib uns per WhatsApp.`,
      });
    }
    faqs.push({
      frage: 'Macht ihr auch Kostenvoranschläge für die Handyversicherung?',
      antwort: `Ja. Ist dein ${this.name} versichert, erstellen wir dir einen Kostenvoranschlag für deine Handyversicherung.`,
    });
    return faqs;
  }

  private setzeStrukturierteDaten(slug: string): void {
    const url = `${SITE_URL}/preise/${slug}/`;
    this.seo.setJsonLd('modell-service-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `${this.name} Reparatur`,
      serviceType: 'Reparatur',
      url,
      areaServed: { '@type': 'City', name: 'Frankfurt am Main' },
      provider: { '@id': `${SITE_URL}/#business` },
      offers: this.reparaturen.flatMap((r) =>
        r.eintraege.map((e) => ({
          '@type': 'Offer',
          name: `${this.name} ${r.label}${e.q && e.q !== 'ab' ? ` (${e.q})` : ''}`,
          price: e.p,
          priceCurrency: 'EUR',
        })),
      ),
      ...(this.weitere.length
        ? {
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: `Weitere Reparaturen für das ${this.name} (Preis auf Anfrage)`,
              itemListElement: this.weitere.map((w) => ({
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: `${this.name} ${w.label}`, description: w.text },
              })),
            },
          }
        : {}),
    });
    this.seo.setJsonLd('modell-faq-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.faqs.map((f) => ({
        '@type': 'Question',
        name: f.frage,
        acceptedAnswer: { '@type': 'Answer', text: f.antwort },
      })),
    });
    this.seo.setJsonLd('modell-breadcrumb-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: this.seite!.kurzname, item: `${SITE_URL}/reparatur/${this.seite!.slug}/` },
        { '@type': 'ListItem', position: 3, name: this.name, item: url },
      ],
    });
  }

  get whatsappHref(): string {
    const digits = this.contact.whatsapp.replace(/\D/g, '');
    const text = `Hallo Phone Doctor, ich habe ein ${this.name}. Was würde die Reparatur kosten?`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
}

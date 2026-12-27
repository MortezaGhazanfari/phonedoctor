import { Component, inject } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavBarComponent } from '../../core/nav-bar/nav-bar.component';
import { FooterComponent } from '../../core/footer/footer.component';
import { CONTACT_CONFIG, telefonAnzeige } from '../../core/contact/contact.config.config';
import { GOOGLE_BEWERTUNG, GOOGLE_REZENSIONEN } from '../../core/bewertungen/google-bewertungen';
import { ROUTE_GOOGLE } from '../anfahrt/anfahrt-daten';
import { QUALITAET_INFO } from './qualitaeten';
import { SPEZIAL_REPARATUREN, SpezialReparatur } from './spezial-reparaturen';
import { SITE_URL, SeoService } from '../../core/seo/seo.service';
import { DeviceModel, GENERAL_SERVICES, PRICE_DATA, PriceEntry } from './price-data';
import { KATEGORIEN, Kategorie } from './reparatur-kategorien';
import { abPreis, abPreisFuer, anzeigeName, geraeteTyp, modellSlug } from './geraete';
import { diagnosePreisFuer } from './diagnose';
import { REPARATUR_SEITEN } from '../reparatur/reparatur-seiten';

interface Ergebnis {
  id: string;
  label: string;
  eintraege: PriceEntry[];
}

interface ListenZeile {
  name: string;
  slug: string;
  display: number | null;
  akku: number | null;
  ladebuchse: number | null;
}

interface MarkenFilter {
  label: string;
  beschreibung: string;
  marken: string[];
}

const MARKEN_FILTER: MarkenFilter[] = [
  { label: 'Apple', beschreibung: 'iPhone, iPad, MacBook, Watch', marken: ['Apple'] },
  { label: 'Samsung', beschreibung: 'Galaxy S, A, Z, Note, Tab', marken: ['Samsung'] },
  { label: 'Xiaomi', beschreibung: 'Redmi, POCO, Xiaomi', marken: ['Xiaomi'] },
  { label: 'Google', beschreibung: 'Pixel', marken: ['Google'] },
  { label: 'Huawei', beschreibung: 'Mate, P, Nova', marken: ['Huawei'] },
  { label: 'Konsolen & Controller', beschreibung: 'PlayStation, Switch, Xbox, Steam Deck', marken: ['PlayStation', 'Nintendo', 'Xbox', 'Valve'] },
  { label: 'Laptops & PC', beschreibung: 'Lenovo, HP, Dell, Asus, Acer, PC', marken: ['Lenovo', 'HP', 'Dell', 'Asus', 'Acer', 'MSI', 'Medion', 'Fujitsu', 'PC'] },
  { label: 'Weitere Marken', beschreibung: 'Sony, Microsoft Surface', marken: ['Sony', 'Microsoft'] },
];

// Häufig gesuchte Modelle – werden über der Preisliste als Direktlinks gezeigt.
const BELIEBTE_SLUGS = [
  'iphone-16', 'iphone-16-pro', 'iphone-15', 'iphone-14', 'iphone-13', 'iphone-12',
  'samsung-galaxy-s25', 'samsung-galaxy-s24', 'samsung-galaxy-a55-sm-a556', 'samsung-galaxy-a54-sm-a546',
];

// Fragen und Antworten zur Preisseite (auch als FAQPage-JSON-LD).
function preisFaqs(): { frage: string; antwort: string }[] {
  return [
    {
      frage: 'Wie lange dauert eine Handy-Reparatur?',
      antwort:
        'Viele Reparaturen wie Display- oder Akku-Tausch erledigen wir noch am selben Tag, oft in 30 bis 90 Minuten. Die genaue Dauer hängt vom Gerät, vom Ersatzteil und davon ab, wie viel gerade los ist – wir sagen dir vorher, wann dein Gerät fertig ist.',
    },
    {
      frage: 'Kann ich ohne Termin vorbeikommen?',
      antwort:
        'Ja, einen Termin brauchst du nicht: Komm einfach Montag bis Freitag 09:30–17:30 Uhr oder Samstag 11:00–17:00 Uhr vorbei. Willst du sichergehen, dass dein Ersatzteil vorrätig ist, frag kurz per WhatsApp oder Telefon nach.',
    },
    {
      frage: 'Sind die Preise auf der Website verbindlich?',
      antwort:
        'Die Preise sind unverbindliche Richtpreise. Den endgültigen Preis nennen wir dir nach einer kurzen Prüfung deines Geräts – erst danach entscheidest du, ob wir reparieren.',
    },
    {
      frage: 'Bekomme ich Garantie auf die Reparatur?',
      antwort:
        'Ja, auf jede Reparatur bekommst du 6 Monate Garantie – auf das verbaute Ersatzteil und unsere Arbeit. Ausgenommen sind Wasserschäden. Deine gesetzlichen Gewährleistungsrechte bleiben davon unberührt.',
    },
    {
      frage: 'Kann ich während der Reparatur warten?',
      antwort:
        'Bei vielen Reparaturen ja – ein Display- oder Akku-Tausch dauert oft nur 30 bis 90 Minuten. In der Zwischenzeit kannst du zum Beispiel im Hessen-Center direkt gegenüber einkaufen.',
    },
    {
      frage: 'Bleiben meine Daten bei der Reparatur erhalten?',
      antwort:
        'In der Regel ja: Wir setzen dein Gerät nicht zurück, Fotos, Apps und Nachrichten bleiben bei Display-, Akku- und den meisten anderen Reparaturen auf dem Gerät. Ein Backup vorab empfehlen wir trotzdem.',
    },
    {
      frage: 'Was passiert, wenn mein Gerät einen anderen Defekt hat?',
      antwort: 'Wir prüfen das Gerät und sagen dir vor der Reparatur, was kaputt ist und was es kostet – ohne deine Zustimmung reparieren wir nichts.',
    },
  ];
}

const DIAGNOSE_KEYWORDS = ['geht nicht an', 'geht nicht mehr an', 'startet nicht', 'bleibt aus', 'ist tot', 'keine reaktion', 'weiß nicht', 'weiss nicht', 'keine ahnung'];

@Component({
  selector: 'app-preise-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NavBarComponent, FooterComponent],
  templateUrl: './preise.component.html',
  styleUrls: ['./preise.component.scss'],
})
export class PreiseComponent {
  private doc = inject(DOCUMENT);

  contact = CONTACT_CONFIG;
  general = GENERAL_SERVICES;

  /** Diagnosepreis für das gewählte Modell (nur Handy, Tablet, Notebook/MacBook). */
  get diagnosePreis(): number | null {
    return this.modell ? diagnosePreisFuer(geraeteTyp(this.modell)) : null;
  }
  reparaturSeiten = REPARATUR_SEITEN;
  telefonAnzeige = telefonAnzeige;
  bewertung = GOOGLE_BEWERTUNG;
  rezensionen = GOOGLE_REZENSIONEN;
  routeGoogle = ROUTE_GOOGLE;
  markenFilter = MARKEN_FILTER;
  faqs = preisFaqs();
  qualitaeten = Object.entries(QUALITAET_INFO).map(([name, text]) => ({
    name,
    text: text.charAt(0).toUpperCase() + text.slice(1),
  }));

  preisliste: { brand: string; zeilen: ListenZeile[] }[] = [];
  beliebt: { name: string; slug: string }[] = [];

  // Filter der Preisliste
  listenSuche = '';
  listenMarke: MarkenFilter | null = null;

  suche = '';
  vorschlaege: DeviceModel[] = [];
  modell: DeviceModel | null = null;

  problem = '';
  ergebnisse: Ergebnis[] = [];
  diagnoseHinweis = false;
  spezial: SpezialReparatur | null = null;

  constructor(seo: SeoService) {
    const marken = ['Apple', 'Samsung', 'Xiaomi', 'Google', 'Huawei', 'Sony', 'Microsoft', 'PlayStation', 'Nintendo', 'Xbox', 'Valve', 'Lenovo', 'HP', 'Dell', 'Asus', 'Acer', 'MSI', 'Medion', 'Fujitsu', 'PC'];
    this.preisliste = marken
      .map((b) => ({
        brand: b,
        zeilen: PRICE_DATA.filter((m) => m.brand === b).map((m) => ({
          name: anzeigeName(m),
          slug: modellSlug(m),
          display: abPreis(m.repairs['display']),
          akku: abPreis(m.repairs['akku']),
          ladebuchse: abPreis(m.repairs['ladebuchse']),
        })),
      }))
      .filter((g) => g.zeilen.length > 0);

    const alleZeilen = this.preisliste.flatMap((g) => g.zeilen);
    this.beliebt = BELIEBTE_SLUGS.map((s) => alleZeilen.find((z) => z.slug === s))
      .filter((z): z is ListenZeile => !!z)
      .map((z) => ({ name: z.name.replace(/\s*\(SM-[^)]*\)/, ''), slug: z.slug }));

    const angebote = [
      { name: 'Display-Reparatur', cat: 'display' },
      { name: 'Akku-Tausch', cat: 'akku' },
      { name: 'Ladebuchsen-Reparatur', cat: 'ladebuchse' },
      { name: 'Kamera-Reparatur', cat: 'kamera' },
      { name: 'Backcover-Tausch', cat: 'backcover' },
    ]
      .map((a) => ({ ...a, min: abPreisFuer(PRICE_DATA, a.cat) }))
      .filter((a) => a.min !== null)
      .map((a) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: `${a.name} (Smartphone/Tablet)`, areaServed: 'Frankfurt am Main' },
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: a.min,
          priceCurrency: 'EUR',
        },
      }));
    seo.setJsonLd('preise-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'OfferCatalog',
      name: 'Reparatur-Preise von Phone Doctor in Frankfurt',
      url: `${SITE_URL}/preise/`,
      itemListElement: angebote,
    });
    seo.setJsonLd('preise-faq-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.faqs.map((f) => ({
        '@type': 'Question',
        name: f.frage,
        acceptedAnswer: { '@type': 'Answer', text: f.antwort },
      })),
    });
  }

  zumRechner(): void {
    const feld = this.doc.getElementById('geraet') as HTMLInputElement | null;
    feld?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    feld?.focus({ preventScroll: true });
  }

  // Preisliste nach Marke und Suchbegriff filtern
  get sichtbarePreisliste(): { brand: string; zeilen: ListenZeile[] }[] {
    const tokens = this.listenSuche.toLowerCase().split(/\s+/).filter((t) => t.length > 0);
    return this.preisliste
      .filter((g) => !this.listenMarke || this.listenMarke.marken.includes(g.brand))
      .map((g) => ({
        brand: g.brand,
        zeilen: tokens.length
          ? g.zeilen.filter((z) => tokens.every((t) => (g.brand + ' ' + z.name).toLowerCase().includes(t)))
          : g.zeilen,
      }))
      .filter((g) => g.zeilen.length > 0);
  }

  get listeGefiltert(): boolean {
    return !!this.listenMarke || this.listenSuche.trim().length > 0;
  }

  waehleMarke(f: MarkenFilter): void {
    this.listenMarke = this.listenMarke === f ? null : f;
  }

  filterZuruecksetzen(): void {
    this.listenMarke = null;
    this.listenSuche = '';
  }

  sucheGeaendert(wert: string): void {
    this.suche = wert;
    this.modell = null;
    this.ergebnisse = [];
    this.spezial = null;
    const tokens = wert.toLowerCase().split(/\s+/).filter((t) => t.length > 0);
    if (tokens.length === 0 || wert.trim().length < 2) {
      this.vorschlaege = [];
      return;
    }
    this.vorschlaege = PRICE_DATA.filter((m) => {
      const voll = (m.brand + ' ' + m.name).toLowerCase();
      return tokens.every((t) => voll.includes(t));
    }).slice(0, 8);
  }

  waehleModell(m: DeviceModel): void {
    this.modell = m;
    this.suche = m.name;
    this.vorschlaege = [];
    this.analysiere();
  }

  resetModell(): void {
    this.modell = null;
    this.suche = '';
    this.ergebnisse = [];
    this.spezial = null;
    this.problem = '';
  }

  get verfuegbareKategorien(): Kategorie[] {
    if (!this.modell) return [];
    return KATEGORIEN.filter((k) => this.modell!.repairs[k.id]?.length);
  }

  /** Auswahl im Preisrechner: alle Reparaturen mit Preis plus Datenrettung, Wasserschaden und Platine für jedes Gerät. */
  get chips(): { id: string; label: string }[] {
    const mitPreis = this.verfuegbareKategorien.map((k) => ({ id: k.id, label: k.label }));
    const spezial = SPEZIAL_REPARATUREN.filter((s) => !mitPreis.some((k) => k.id === s.id)).map((s) => ({ id: s.id, label: s.label }));
    return [...mitPreis, ...spezial];
  }

  analysiere(): void {
    this.diagnoseHinweis = false;
    this.ergebnisse = [];
    this.spezial = null;
    if (!this.modell) return;
    const text = this.problem.toLowerCase();
    if (text.trim().length < 3) return;

    if (DIAGNOSE_KEYWORDS.some((k) => text.includes(k))) {
      this.diagnoseHinweis = true;
    }

    const treffer: Ergebnis[] = [];
    for (const k of KATEGORIEN) {
      if (!this.modell.repairs[k.id]?.length) continue;
      if (k.keywords.some((w) => text.includes(w))) {
        treffer.push({ id: k.id, label: k.label, eintraege: this.modell.repairs[k.id] });
      }
    }
    this.spezial = SPEZIAL_REPARATUREN.find((s) => s.keywords.some((w) => text.includes(w))) ?? null;
    // „ins Wasser gefallen“ ist kein Displayschaden: allgemeine Wörter zählen neben einer Spezialreparatur nicht.
    const allgemein = ['gefallen', 'runtergefallen'];
    this.ergebnisse = this.spezial
      ? treffer.filter((e) => KATEGORIEN.find((k) => k.id === e.id)!.keywords.some((w) => text.includes(w) && !allgemein.includes(w)))
      : treffer;
    if (this.spezial) {
      this.diagnoseHinweis = false;
    } else if (treffer.length === 0) {
      this.diagnoseHinweis = true;
    }
  }

  waehleKategorie(id: string): void {
    if (!this.modell) return;
    this.diagnoseHinweis = false;
    this.spezial = SPEZIAL_REPARATUREN.find((s) => s.id === id) ?? null;
    const k = KATEGORIEN.find((x) => x.id === id);
    if (k && this.modell.repairs[k.id]?.length) {
      this.problem = k.label;
      this.ergebnisse = [{ id: k.id, label: k.label, eintraege: this.modell.repairs[k.id] }];
    } else {
      this.problem = this.spezial?.label ?? '';
      this.ergebnisse = [];
    }
  }

  istAktiv(id: string): boolean {
    return this.ergebnisse.some((e) => e.id === id) || this.spezial?.id === id;
  }

  get guenstigsterPreis(): number | null {
    const preise = this.ergebnisse.flatMap((e) => e.eintraege.map((x) => x.p));
    return preise.length ? Math.min(...preise) : null;
  }

  get nachrichtText(): string {
    const geraet = this.modell ? `${this.modell.brand} ${this.modell.name}` : this.suche.trim();
    const intro = geraet ? `ich habe ein ${geraet}` : `mein Gerät hat ein Problem`;
    const schaden = this.problem ? ` Folgendes ist kaputt: ${this.problem}.` : '';
    if (this.ergebnisse.length && this.guenstigsterPreis !== null) {
      const labels = this.ergebnisse.map((e) => e.label);
      const beschreibung = this.problem && !labels.includes(this.problem) ? ` (${this.problem})` : '';
      return `Hallo Phone Doctor, ${intro}. Laut Preisrechner: ${labels.join(', ')}${beschreibung} ab ${this.guenstigsterPreis} €. Wann kann ich vorbeikommen?`;
    }
    if (this.spezial) {
      const beschreibung = this.problem && this.problem !== this.spezial.label ? ` (${this.problem})` : '';
      return `Hallo Phone Doctor, ${intro}. Es geht um: ${this.spezial.label}${beschreibung}. Wann kann ich vorbeikommen?`;
    }
    return `Hallo Phone Doctor, ${intro}.${schaden} Was würde die Reparatur kosten?`;
  }

  get whatsappHref(): string {
    const digits = this.contact.whatsapp.replace(/\D/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(this.nachrichtText)}`;
  }

  get mailHref(): string {
    return `mailto:${this.contact.email}?subject=${encodeURIComponent('Reparatur-Anfrage')}&body=${encodeURIComponent(this.nachrichtText)}`;
  }

  get telHref(): string {
    return `tel:${this.contact.phone}`;
  }
}

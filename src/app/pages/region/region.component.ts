import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavBarComponent } from '../../core/nav-bar/nav-bar.component';
import { FooterComponent } from '../../core/footer/footer.component';
import { CONTACT_CONFIG, telefonAnzeige } from '../../core/contact/contact.config.config';
import { SITE_URL, SeoService } from '../../core/seo/seo.service';
import { ALLGEMEINE_FAQS, Faq, REPARATUR_SEITEN, abPreisProblem, findeSeite, modelleFuer } from '../reparatur/reparatur-seiten';
import { MESSUNG, REGIONEN, Region, findeRegion, routeLink } from './regionen';

interface Leistung {
  slug: string;
  name: string;
  ab: number | null;
}

/** Hauptreparaturen mit „ab“-Preis aus den echten Preisdaten (gleiche Logik wie auf den Sammelseiten). */
const LEISTUNGEN: { seite: string; problem: number; name: string }[] = [
  { seite: 'display-reparatur-frankfurt', problem: 0, name: 'iPhone-Display-Tausch' },
  { seite: 'display-reparatur-frankfurt', problem: 1, name: 'Samsung-Display-Tausch' },
  { seite: 'akku-tausch-frankfurt', problem: 0, name: 'iPhone-Akku-Tausch' },
  { seite: 'akku-tausch-frankfurt', problem: 1, name: 'Samsung-Akku-Tausch' },
  { seite: 'tablet-reparatur-frankfurt', problem: 0, name: 'iPad- & Tablet-Glas' },
  { seite: 'macbook-reparatur-frankfurt', problem: 1, name: 'MacBook-Akku' },
];

@Component({
  selector: 'app-region-page',
  standalone: true,
  imports: [CommonModule, RouterLink, NavBarComponent, FooterComponent],
  templateUrl: './region.component.html',
  styleUrls: ['../modell/modell.component.scss'],
})
export class RegionComponent {
  private seo = inject(SeoService);

  contact = CONTACT_CONFIG;
  telefonAnzeige = telefonAnzeige;
  messung = MESSUNG;
  region: Region | null = null;
  andereRegionen: Region[] = [];
  leistungen: Leistung[] = [];
  seiten = REPARATUR_SEITEN;
  faqs: Faq[] = [];
  route = '';

  constructor() {
    inject(ActivatedRoute)
      .data.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((d) => this.laden(String(d['region'] ?? '')));
  }

  get whatsappHref(): string {
    const digits = this.contact.whatsapp.replace(/\D/g, '');
    const text = `Hallo Phone Doctor, ich komme ${this.region?.aus ?? ''} und möchte mein Gerät reparieren lassen. Modell: … Problem: … Ist das Ersatzteil vorrätig?`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  private laden(slug: string): void {
    const r = findeRegion(slug) ?? null;
    this.region = r;
    if (!r) return;
    this.route = routeLink(r);
    this.andereRegionen = REGIONEN.filter((x) => x !== r);
    this.leistungen = LEISTUNGEN.map((l) => {
      const seite = findeSeite(l.seite)!;
      return { slug: seite.slug, name: l.name, ab: abPreisProblem(modelleFuer(seite), seite.probleme[l.problem]) };
    });

    this.faqs = [
      {
        frage: `Habt ihr eine Filiale ${r.in}?`,
        antwort: `Nein. Phone Doctor hat nur eine Werkstatt: Borsigallee 37, 60388 Frankfurt am Main (Bergen-Enkheim), direkt gegenüber dem Hessen-Center – nicht im Einkaufszentrum selbst. Entfernung ${r.aus}: ${r.luftlinie}.`,
      },
      {
        frage: `Wie komme ich ${r.aus} zu euch?`,
        antwort:
          r.wege.map((w) => `${w.mittel === 'auto' ? 'Mit dem Auto' : 'Mit Bus und Bahn'} ab ${w.von}: ${w.text}.`).join(' ') +
          ` ${MESSUNG}`,
      },
      {
        frage: 'Kann ich vorher klären, ob das Ersatzteil da ist?',
        antwort:
          'Ja – schick uns per WhatsApp dein Modell und den Schaden. Dann sagen wir dir, ob das Teil vorrätig ist und was die Reparatur kostet, und du fährst nicht umsonst.',
      },
      {
        frage: 'Wie lange dauert die Reparatur?',
        antwort:
          'Display- und Akku-Tausch bei Handys und Tablets dauern mit vorrätigem Teil meist 30 bis 90 Minuten – du kannst in der Zeit z. B. ins Hessen-Center gegenüber. Bei anderen Reparaturen oder wenn ein Teil bestellt werden muss, sagen wir dir vorher, wie lange es dauert.',
      },
      ...ALLGEMEINE_FAQS,
    ];

    this.seo.setTitle(r.titel);
    this.seo.setDescription(r.beschreibung);
    const url = `${SITE_URL}/${r.slug}/`;
    this.seo.setJsonLd('region-service-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `Handy-Reparatur für Kunden ${r.aus}`,
      serviceType: 'Handy-, Tablet- und Laptop-Reparatur',
      url,
      description: r.beschreibung,
      provider: { '@id': `${SITE_URL}/#business` },
      areaServed: r.gebiet.map((g) => ({ '@type': g.typ, name: g.name })),
    });
    this.seo.setJsonLd('region-faq-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.faqs.map((f) => ({ '@type': 'Question', name: f.frage, acceptedAnswer: { '@type': 'Answer', text: f.antwort } })),
    });
    this.seo.setJsonLd('region-breadcrumb-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Anfahrt', item: `${SITE_URL}/anfahrt/` },
        { '@type': 'ListItem', position: 3, name: `Handy-Reparatur ${r.ort}`, item: url },
      ],
    });
  }
}

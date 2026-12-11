import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavBarComponent } from '../../core/nav-bar/nav-bar.component';
import { FooterComponent } from '../../core/footer/footer.component';
import { CONTACT_CONFIG, telefonAnzeige } from '../../core/contact/contact.config.config';
import { SITE_URL, SeoService } from '../../core/seo/seo.service';
import { ROUTE_GOOGLE } from '../anfahrt/anfahrt-daten';
import { PRICE_DATA } from '../preise/price-data';
import { abPreis, anzeigeName, findeModell, geraeteTyp, modellSlug } from '../preise/geraete';
import { ReparaturSeite, seiteFuerModell } from '../reparatur/reparatur-seiten';
import { QUALITAET_INFO } from '../preise/qualitaeten';
import { DetailKontext, DetailReparatur, detailKontext, detailReparaturenFuer, findeDetail, qualitaetLabel } from './detail-seiten';
import { DetailInhalt, detailInhalt } from './detail-texte';
import { DATEN_NICHT_SICHER, OHNE_GARANTIE } from './detail-texte-weitere';
import { detailIndexierung } from './indexierung';

interface Link {
  text: string;
  pfad: string[];
  preis: number | null;
}

@Component({
  selector: 'app-reparatur-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink, NavBarComponent, FooterComponent],
  templateUrl: './reparatur-detail.component.html',
  styleUrls: ['../modell/modell.component.scss', './reparatur-detail.component.scss'],
})
export class ReparaturDetailComponent {
  private seo = inject(SeoService);

  contact = CONTACT_CONFIG;
  telefonAnzeige = telefonAnzeige;
  routeGoogle = ROUTE_GOOGLE;
  qualitaetLabel = qualitaetLabel;

  k: DetailKontext | null = null;
  inhalt: DetailInhalt | null = null;
  seite: ReparaturSeite | null = null;
  modellPfad = '';
  qualitaeten: { name: string; text: string }[] = [];
  andereReparaturen: Link[] = [];
  aehnlicheModelle: Link[] = [];
  mitGarantie = true;
  datenSicher = true;

  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((p) => this.laden(p.get('modell') ?? '', p.get('reparatur') ?? ''));
  }

  private laden(modellSlugParam: string, reparaturSlug: string): void {
    const m = findeModell(modellSlugParam);
    const r = m ? findeDetail(m, reparaturSlug) : undefined;
    if (!m || !r) {
      this.k = null;
      this.seo.setTitle('Seite nicht gefunden – Phone Doctor');
      return;
    }

    const k = detailKontext(m, r);
    this.k = k;
    this.inhalt = detailInhalt(k);
    this.seite = seiteFuerModell(m);
    this.modellPfad = `/preise/${modellSlug(m)}`;
    this.mitGarantie = !OHNE_GARANTIE.includes(r.id);
    this.datenSicher = !DATEN_NICHT_SICHER.includes(r.id);
    this.qualitaeten = k.eintraege
      .filter((e) => QUALITAET_INFO[e.q])
      .map((e) => ({ name: e.q, text: QUALITAET_INFO[e.q] }));

    this.andereReparaturen = detailReparaturenFuer(m)
      .filter((x) => x !== r)
      .map((x) => ({ text: `${k.name} ${x.label}`, pfad: ['/preise', modellSlug(m), x.slug], preis: abPreis(m.repairs[x.id]) }));

    // Gleiche Reparatur bei benachbarten Modellen derselben Gerätegruppe (z. B. andere iPhones).
    const idx = PRICE_DATA.indexOf(m);
    // Bei Notebooks, PCs, Konsolen und Controllern auch andere Marken derselben Gruppe zeigen.
    const markenuebergreifend = ['notebook', 'pc', 'konsole', 'controller'].includes(k.typ);
    this.aehnlicheModelle = PRICE_DATA.filter(
      (x) =>
        x !== m &&
        (x.brand === m.brand || (markenuebergreifend && geraeteTyp(x) === k.typ)) &&
        seiteFuerModell(x) === this.seite &&
        findeDetail(x, r.slug),
    )
      .sort((a, b) => Math.abs(PRICE_DATA.indexOf(a) - idx) - Math.abs(PRICE_DATA.indexOf(b) - idx))
      .slice(0, 8)
      .map((x) => ({ text: `${anzeigeName(x)} ${r.label}`, pfad: ['/preise', modellSlug(x), r.slug], preis: abPreis(x.repairs[r.id]) }));

    this.setzeSeo(k, r);
    // Option A (SEO-Audit 11.12.2026): Detailseiten ohne eigenen Mehrwert bleiben erreichbar, aber nicht im Index.
    this.seo.setRobots(detailIndexierung(m, r).index ? null : 'noindex, follow');
  }

  private setzeSeo(k: DetailKontext, r: DetailReparatur): void {
    // Titel bis ca. 65, Beschreibung bis ca. 155 Zeichen, damit Google nichts abschneidet.
    const kurz = k.name.replace(/\s*\([^)]*\)/g, '');
    const eindeutig = PRICE_DATA.filter((x) => anzeigeName(x).replace(/\s*\([^)]*\)/g, '') === kurz).length === 1;
    const name = eindeutig ? kurz : k.name;
    const ab = k.ab !== null ? `ab ${k.ab} €` : '';
    const titel = [
      ...(ab ? [`${name} ${r.label} Frankfurt – ${ab} | Phone Doctor`] : []),
      `${name} ${r.label} Frankfurt | Phone Doctor`,
      ...(ab ? [`${name} ${r.label} in Frankfurt – ${ab}`] : [`${name} ${r.label} in Frankfurt`]),
      `${name} ${r.label} Frankfurt`,
      // Sehr lange Gerätenamen: Hersteller weglassen, notfalls ohne Ort.
      `${name.replace(/^(Samsung|Apple|Microsoft|Google) /, '')} ${r.label} Frankfurt`,
      `${name} ${r.label}`,
    ];
    this.seo.setTitle(titel.find((t) => t.length <= 65) ?? titel[titel.length - 1]);

    const garantie = this.mitGarantie ? ', 6 Monate Garantie' : '';
    const daten = this.datenSicher ? ', Daten bleiben erhalten' : '';
    const preis = ab || 'mit Preis vorab';
    const beschreibung = [
      `${name} ${r.label} in Frankfurt ${preis}: ohne Termin${daten}${garantie}. Phone Doctor, Borsigallee 37, gegenüber dem Hessen-Center.`,
      `${name} ${r.label} in Frankfurt ${preis}: ohne Termin${garantie}. Phone Doctor, gegenüber dem Hessen-Center.`,
      `${name} ${r.label} in Frankfurt ${preis} – ohne Termin${garantie}.`,
    ];
    this.seo.setDescription(beschreibung.find((b) => b.length <= 155) ?? beschreibung[beschreibung.length - 1]);

    const url = `${SITE_URL}${this.modellPfad}/${r.slug}/`;
    this.seo.setJsonLd('detail-service-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `${k.name} ${r.label}`,
      serviceType: r.label,
      url,
      areaServed: { '@type': 'City', name: 'Frankfurt am Main' },
      provider: { '@id': `${SITE_URL}/#business` },
      ...(k.eintraege.length
        ? {
            offers: k.eintraege.map((e) => ({
              '@type': 'Offer',
              name: `${k.name} ${r.label}${e.q && e.q !== 'ab' ? ` (${e.q})` : ''}`,
              price: e.p,
              priceCurrency: 'EUR',
            })),
          }
        : {}),
    });
    this.seo.setJsonLd('detail-faq-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.inhalt!.faqs.map((f) => ({
        '@type': 'Question',
        name: f.frage,
        acceptedAnswer: { '@type': 'Answer', text: f.antwort },
      })),
    });
    this.seo.setJsonLd('detail-breadcrumb-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: this.seite!.kurzname, item: `${SITE_URL}/reparatur/${this.seite!.slug}/` },
        { '@type': 'ListItem', position: 3, name: k.name, item: `${SITE_URL}${this.modellPfad}/` },
        { '@type': 'ListItem', position: 4, name: r.label, item: url },
      ],
    });
  }

  get whatsappHref(): string {
    const digits = this.contact.whatsapp.replace(/\D/g, '');
    const ein = this.k ? { das: 'ein', den: 'einen', die: 'eine' }[this.k.sp.das] : '';
    const text = this.k ? `Hallo Phone Doctor, ich habe ${ein} ${this.k.name} und brauche: ${this.k.reparatur.label}. Wann kann ich vorbeikommen?` : '';
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
}

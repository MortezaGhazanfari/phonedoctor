import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavBarComponent } from '../../core/nav-bar/nav-bar.component';
import { FooterComponent } from '../../core/footer/footer.component';
import { CONTACT_CONFIG, telefonAnzeige } from '../../core/contact/contact.config.config';
import { ROUTE_GOOGLE } from '../anfahrt/anfahrt-daten';
import { SITE_URL, SeoService } from '../../core/seo/seo.service';
import { GENERAL_SERVICES } from '../preise/price-data';
import { abPreis, abPreisFuer, anzeigeName, modellSlug } from '../preise/geraete';
import { detailPfad, detailReparaturenFuer } from '../reparatur-detail/detail-seiten';
import { Faq, Problem, REPARATUR_SEITEN, ReparaturSeite, abPreisProblem, findeSeite, modelleFuer, tabellenModelle } from './reparatur-seiten';

interface ProblemMitPreis extends Problem {
  ab: number | null;
}

const LEISTUNG: Record<string, string> = {
  display: 'ein Display-Tausch',
  glas: 'ein neues Glas',
  akku: 'ein neuer Akku',
  ladebuchse: 'eine neue Ladebuchse',
  backcover: 'ein neues Rückglas',
  tastatur: 'eine neue Tastatur',
  hdmi: 'eine neue HDMI-Buchse',
  luefter: 'eine Lüfter-Reinigung',
  laufwerk: 'eine Laufwerk-Reparatur',
  netzteil: 'eine Netzteil-Reparatur',
  stickdrift: 'die Stick-Drift-Reparatur',
};

interface TabellenZelle {
  ab: number | null;
  link: string;
}

interface TabellenZeile {
  name: string;
  link: string;
  zellen: TabellenZelle[];
}

const KOPF: Record<string, string> = {
  display: 'Display',
  glas: 'Glas',
  akku: 'Akku',
  backcover: 'Rückseite',
  kameraglas: 'Kameraglas',
  ladebuchse: 'Ladebuchse',
};

interface MarkenGruppe {
  marke: string;
  modelle: { name: string; slug: string }[];
}

@Component({
  selector: 'app-reparatur-page',
  standalone: true,
  imports: [CommonModule, RouterLink, NavBarComponent, FooterComponent],
  templateUrl: './reparatur.component.html',
  styleUrls: ['../modell/modell.component.scss', './reparatur.component.scss'],
})
export class ReparaturComponent {
  private seo = inject(SeoService);

  contact = CONTACT_CONFIG;
  telefonAnzeige = telefonAnzeige;
  routeGoogle = ROUTE_GOOGLE;
  general = GENERAL_SERVICES;
  readonly diagnoseSatz = 'Handy 30 €, Tablet, iPad, Notebook und MacBook 49 €';
  andereSeiten: ReparaturSeite[] = [];

  seite: ReparaturSeite | null = null;
  probleme: ProblemMitPreis[] = [];
  markenGruppen: MarkenGruppe[] = [];
  faqs: Faq[] = [];
  tabellenZeilen: TabellenZeile[] = [];
  tabellenKoepfe: string[] = [];

  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((params) => this.laden(params.get('slug') ?? ''));
  }

  private laden(slug: string): void {
    const seite = findeSeite(slug) ?? null;
    this.seite = seite;
    if (!seite) {
      this.seo.setTitle('Seite nicht gefunden – Phone Doctor');
      return;
    }

    const modelle = modelleFuer(seite);
    this.andereSeiten = REPARATUR_SEITEN.filter((s) => s !== seite);
    this.probleme = seite.probleme.map((p) => ({ ...p, ab: abPreisProblem(modelle, p) }));
    this.baueTabelle(seite);

    const gruppen = new Map<string, MarkenGruppe>();
    for (const m of modelle) {
      if (!gruppen.has(m.brand)) gruppen.set(m.brand, { marke: m.brand, modelle: [] });
      gruppen.get(m.brand)!.modelle.push({ name: anzeigeName(m), slug: modellSlug(m) });
    }
    this.markenGruppen = seite.ohneModellliste ? [] : [...gruppen.values()];

    // Eine Preisfrage je Reparaturart; der Preis gilt über alle Modelle der Seite.
    const wo = seite.ohneModellliste ? 'in der Preistabelle auf dieser Seite' : 'in der Modellliste auf dieser Seite';
    const preisFaqs: Faq[] = [...new Set(seite.probleme.map((p) => p.kategorie))]
      .map((k) => ({ k, ab: abPreisFuer(modelle, k) }))
      .filter(({ k, ab }) => ab !== null && LEISTUNG[k])
      .slice(0, 3)
      .map(({ k, ab }) => ({
        frage: `Was kostet ${LEISTUNG[k]} ${seite.beimGeraet}?`,
        antwort: `Bei Phone Doctor in Frankfurt ab ${ab} € – je nach Modell und Ersatzteil-Qualität. Den genauen Preis für dein Modell findest du ${wo} oder im Preisrechner.`,
      }));
    this.faqs = [...seite.faqs.slice(0, 1), ...preisFaqs, ...seite.faqs.slice(1)];

    this.seo.setTitle(seite.titel);
    this.seo.setDescription(seite.beschreibung);
    this.setzeStrukturierteDaten(seite);
  }

  private baueTabelle(seite: ReparaturSeite): void {
    const t = seite.preisTabelle;
    this.tabellenKoepfe = t ? t.kategorien.map((k) => KOPF[k] ?? k) : [];
    this.tabellenZeilen = t
      ? tabellenModelle(t).map((m) => {
          const modellLink = `/preise/${modellSlug(m)}`;
          const details = detailReparaturenFuer(m);
          return {
            name: anzeigeName(m),
            link: modellLink,
            zellen: t.kategorien.map((k) => {
              const d = details.find((r) => r.id === k);
              return { ab: abPreis(m.repairs[k]), link: d ? detailPfad(m, d) : modellLink };
            }),
          };
        })
      : [];
  }

  private setzeStrukturierteDaten(seite: ReparaturSeite): void {
    const url = `${SITE_URL}/reparatur/${seite.slug}/`;
    this.seo.setJsonLd('reparatur-service-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: seite.h1,
      description: seite.beschreibung,
      serviceType: seite.kurzname,
      url,
      areaServed: { '@type': 'City', name: 'Frankfurt am Main' },
      provider: { '@id': `${SITE_URL}/#business` },
      offers: this.probleme
        .filter((p) => p.ab !== null)
        .map((p) => ({
          '@type': 'Offer',
          name: p.titel,
          priceSpecification: { '@type': 'PriceSpecification', minPrice: p.ab, priceCurrency: 'EUR' },
        })),
    });
    this.seo.setJsonLd('reparatur-faq-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: this.faqs.map((f) => ({
        '@type': 'Question',
        name: f.frage,
        acceptedAnswer: { '@type': 'Answer', text: f.antwort },
      })),
    });
    this.seo.setJsonLd('reparatur-breadcrumb-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: seite.kurzname, item: url },
      ],
    });
  }

  get whatsappHref(): string {
    const digits = this.contact.whatsapp.replace(/\D/g, '');
    const text = this.seite?.ohnePreise
      ? `Hallo Phone Doctor, es geht um: ${this.seite.kurzname}. Mein Gerät: … Was ist passiert: …`
      : `Hallo Phone Doctor, ich möchte mein ${this.seite?.geraet ?? 'Gerät'} reparieren lassen. Modell: … Problem: …`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
}

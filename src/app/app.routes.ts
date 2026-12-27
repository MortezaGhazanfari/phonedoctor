import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Handy Reparatur Frankfurt – Display, Akku & mehr | Phone Doctor',
    data: {
      description:
        'Handy-, iPhone-, Tablet- & MacBook-Reparatur in Frankfurt, gegenüber dem Hessen-Center. Display, Akku & Datenrettung – auch wenn nichts mehr geht. Ohne Termin.',
    },
  },

  {
    path: 'preise',
    loadComponent: () =>
      import('./pages/preise/preise.component').then(m => m.PreiseComponent),
    title: 'Handy-Reparatur Frankfurt: Preise & Preisrechner – Phone Doctor',
    data: {
      description:
        'Handy-Reparatur Frankfurt: Preis für iPhone, Samsung, iPad & fast 400 Modelle sofort berechnen. Ohne Termin, oft am selben Tag, 6 Monate Garantie.',
    },
  },
  {
    path: 'preise/:modell',
    loadComponent: () =>
      import('./pages/modell/modell.component').then(m => m.ModellComponent),
  },
  {
    path: 'preise/:modell/:reparatur',
    loadComponent: () =>
      import('./pages/reparatur-detail/reparatur-detail.component').then(m => m.ReparaturDetailComponent),
  },
  {
    path: 'reparatur/:slug',
    loadComponent: () =>
      import('./pages/reparatur/reparatur.component').then(m => m.ReparaturComponent),
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('./pages/faq/faq.component').then(m => m.FaqComponent),
    title: 'FAQ Handy-Reparatur Frankfurt – Häufige Fragen | Phone Doctor',
    data: {
      description:
        'Antworten auf häufige Fragen zur Handy-Reparatur in Frankfurt: Kosten, Dauer, Garantie, Wasserschaden, Datenerhalt und mehr – Phone Doctor, Borsigallee 37.',
    },
  },
  {
    path: 'ueber-uns',
    loadComponent: () =>
      import('./pages/ueber-uns/ueber-uns.component').then(m => m.UeberUnsComponent),
    title: 'Über uns – Phone Doctor, Handy-Reparatur in Frankfurt',
    data: {
      description:
        'Phone Doctor: Werkstatt für Handys, Tablets, Laptops, MacBooks und Smartwatches in Frankfurt-Bergen-Enkheim, gegenüber dem Hessen-Center.',
    },
  },
  {
    path: 'kontakt',
    loadComponent: () =>
      import('./pages/kontakt/kontakt.component').then(m => m.KontaktComponent),
    title: 'Kontakt & Öffnungszeiten – Phone Doctor, Borsigallee 37 Frankfurt',
    data: {
      description:
        'Kontakt & Öffnungszeiten von Phone Doctor: Borsigallee 37, 60388 Frankfurt. Telefon 06109 7196886, WhatsApp 0176 80733316, info@phonedoctorffm.de.',
    },
  },
  {
    path: 'anfahrt',
    loadComponent: () =>
      import('./pages/anfahrt/anfahrt.component').then(m => m.AnfahrtComponent),
    title: 'Anfahrt – Phone Doctor gegenüber dem Hessen-Center',
    data: {
      description:
        'Phone Doctor: Borsigallee 37, Frankfurt-Bergen-Enkheim, direkt gegenüber dem Hessen-Center (nicht im Einkaufszentrum). U7 Hessen-Center, A66 Bergen-Enkheim.',
    },
  },
  {
    path: 'impressum',
    loadComponent: () =>
      import('./pages/impressum/impressum.component').then(m => m.ImpressumComponent),
    title: 'Impressum – Phone Doctor, Frankfurt am Main',
    data: { description: 'Impressum von Phone Doctor, Handy-Reparatur in Frankfurt: Borsigallee 37, 60388 Frankfurt am Main. Anbieterkennzeichnung und Kontakt.' },
  },
  {
    path: 'agb',
    loadComponent: () =>
      import('./pages/agb/agb.component').then(m => m.AgbComponent),
    title: 'AGB – Phone Doctor, Frankfurt am Main',
    data: { description: 'Allgemeine Geschäftsbedingungen von Phone Doctor in Frankfurt für Reparaturen von Handys, Tablets, Laptops und weiteren Geräten.' },
  },
  {
    path: 'datenschutz',
    loadComponent: () =>
      import('./pages/datenschutz/datenschutz.component').then(m => m.DatenschutzComponent),
    title: 'Datenschutzerklärung – Phone Doctor, Frankfurt am Main',
    data: { description: 'Datenschutzerklärung von Phone Doctor in Frankfurt: welche Daten wir bei Reparaturen und auf dieser Website verarbeiten und welche Rechte du hast.' },
  },

  // Seiten für Orte im Umkreis (keine Filialen – nur der Weg zur Werkstatt). Slugs: src/app/pages/region/regionen.ts
  ...[
    'handy-reparatur-frankfurter-osten',
    'handy-reparatur-maintal',
    'handy-reparatur-bad-vilbel',
    'handy-reparatur-offenbach',
    'handy-reparatur-hanau',
  ].map((region) => ({
    path: region,
    loadComponent: () => import('./pages/region/region.component').then((m) => m.RegionComponent),
    data: { region },
  })),
  // Eigene 404-Seite: /404/ wird vorgerendert und in .htaccess als ErrorDocument eingetragen.
  {
    path: '404',
    loadComponent: () =>
      import('./pages/nicht-gefunden/nicht-gefunden.component').then(m => m.NichtGefundenComponent),
  },
  // Unbekannte Adressen zeigen die 404-Seite statt still zur Startseite zu springen.
  {
    path: '**',
    loadComponent: () =>
      import('./pages/nicht-gefunden/nicht-gefunden.component').then(m => m.NichtGefundenComponent),
  }
];

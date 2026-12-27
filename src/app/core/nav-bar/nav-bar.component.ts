import { Component, DestroyRef, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CONTACT_CONFIG, telefonAnzeige } from '../contact/contact.config.config';
import type { NavGruppe, NavKategorie, NavMarke, NavModell, NavReparatur } from './nav-daten';

// Nur für die Beschriftung der Hauptpunkte – die Modelle werden erst beim Öffnen nachgeladen.
const MARKEN_LABELS = [
  { id: 'apple', label: 'Apple', unter: 'iPhone, iPad, MacBook, Watch' },
  { id: 'samsung', label: 'Samsung', unter: 'Galaxy Handys & Tabs' },
  { id: 'konsolen', label: 'Konsolen', unter: 'PlayStation, Switch, Xbox, Controller' },
  { id: 'computer', label: 'Laptop & PC', unter: 'Laptops aller Marken, MacBook, PC, iMac' },
  { id: 'andere', label: 'Andere Marken', unter: 'Pixel, Xiaomi, Huawei, Sony, Surface' },
];

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.scss', './topbar.scss'],
})
export class NavBarComponent {
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);

  contact = CONTACT_CONFIG;
  readonly festnetz = telefonAnzeige(CONTACT_CONFIG.phone);
  readonly mobil = telefonAnzeige(CONTACT_CONFIG.whatsapp);
  /** Nur die Tage mit Öffnungszeiten, „Uhr“ weggelassen – für die schmale Leiste. */
  readonly oeffnungszeiten = CONTACT_CONFIG.openingHours
    .filter((h) => h.time !== 'geschlossen')
    .map((h) => ({ label: h.label, time: h.time.replace(' Uhr', '').replace(' – ', '–') }));
  markenLabels = MARKEN_LABELS;
  isMobileOpen = false;

  // Menü-Zustand (Desktop: Spalten, Handy: Schritt für Schritt)
  marken: NavMarke[] | null = null;
  offeneMarke: string | null = null;
  kategorie: NavKategorie | null = null;
  modell: NavModell | null = null;
  reparaturen: NavReparatur[] = [];
  suche = '';

  private reparaturenFuer: ((m: NavModell['modell']) => NavReparatur[]) | null = null;
  private laden: Promise<void> | null = null;
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.schliessen());
  }

  get whatsappHref(): string {
    const digits = (this.contact.whatsapp ?? '').replace(/\D/g, '');
    return `https://wa.me/${digits}`;
  }

  get aktiveMarke(): NavMarke | null {
    return this.marken?.find((m) => m.id === this.offeneMarke) ?? null;
  }

  private filterCache: { kategorie: NavKategorie; suche: string; gruppen: NavGruppe[] } | null = null;

  /** Modelle der Kategorie, gefiltert nach Suchtext (zwischengespeichert, damit die Liste stabil bleibt). */
  get gefilterteGruppen(): NavGruppe[] {
    if (!this.kategorie) return [];
    const c = this.filterCache;
    if (c && c.kategorie === this.kategorie && c.suche === this.suche) return c.gruppen;
    const q = this.suche.trim().toLowerCase();
    const woerter = q.split(/\s+/).filter(Boolean);
    const gruppen = !woerter.length
      ? this.kategorie.gruppen
      : this.kategorie.gruppen
          .map((g) => ({ titel: g.titel, modelle: g.modelle.filter((m) => woerter.every((w) => m.suche.includes(w))) }))
          .filter((g) => g.modelle.length);
    this.filterCache = { kategorie: this.kategorie, suche: this.suche, gruppen };
    return gruppen;
  }

  /** Lädt die Modelldaten einmalig nach. */
  vorladen(): Promise<void> {
    if (!this.laden) {
      this.laden = import('./nav-daten').then((d) => {
        this.marken = d.NAV_MARKEN;
        this.reparaturenFuer = d.reparaturenFuer;
      });
    }
    return this.laden;
  }

  async markeUmschalten(id: string): Promise<void> {
    if (this.offeneMarke === id && !this.isMobileOpen) {
      this.schliessen();
      return;
    }
    await this.vorladen();
    this.offeneMarke = id;
    this.modell = null;
    this.reparaturen = [];
    this.suche = '';
    // Am Desktop gleich die erste Kategorie zeigen, am Handy erst nach Auswahl
    this.kategorie = this.isMobileOpen ? null : (this.aktiveMarke?.kategorien[0] ?? null);
  }

  kategorieWaehlen(k: NavKategorie): void {
    if (this.kategorie === k) return;
    this.kategorie = k;
    this.modell = null;
    this.reparaturen = [];
    this.suche = '';
  }

  modellWaehlen(m: NavModell): void {
    this.abbrechenHover();
    this.modell = m;
    this.reparaturen = this.reparaturenFuer ? this.reparaturenFuer(m.modell) : [];
  }

  /** Desktop: Modell beim Drüberfahren nach kurzer Pause anzeigen. */
  modellHover(m: NavModell): void {
    this.abbrechenHover();
    this.hoverTimer = setTimeout(() => this.modellWaehlen(m), 120);
  }

  abbrechenHover(): void {
    if (this.hoverTimer) clearTimeout(this.hoverTimer);
    this.hoverTimer = null;
  }

  /** Handy: eine Ebene zurück. */
  zurueck(): void {
    if (this.modell) {
      this.modell = null;
      this.reparaturen = [];
    } else if (this.kategorie) {
      this.kategorie = null;
      this.suche = '';
    } else {
      this.offeneMarke = null;
    }
  }

  schliessen(): void {
    this.abbrechenHover();
    this.isMobileOpen = false;
    this.offeneMarke = null;
    this.kategorie = null;
    this.modell = null;
    this.reparaturen = [];
    this.suche = '';
  }

  toggleMobileMenu(): void {
    const auf = !this.isMobileOpen;
    this.schliessen();
    this.isMobileOpen = auf;
    if (auf) this.vorladen();
  }

  @HostListener('document:click', ['$event'])
  aussenKlick(e: MouseEvent): void {
    if (!this.offeneMarke || this.isMobileOpen) return;
    // composedPath statt contains: das geklickte Element kann inzwischen neu gezeichnet worden sein
    if (!e.composedPath().includes(this.host.nativeElement)) this.schliessen();
  }

  @HostListener('document:keydown.escape')
  escape(): void {
    if (this.offeneMarke || this.isMobileOpen) this.schliessen();
  }

  private get istStartseite(): boolean {
    return this.router.url.split('#')[0].split('?')[0] === '/';
  }

  scrollTo(sectionId: string): void {
    this.schliessen();

    if (this.istStartseite) {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    // Von Unterseiten: zur Startseite navigieren und dort zum Abschnitt springen
    if (sectionId === 'top') {
      this.router.navigate(['/']);
    } else {
      this.router.navigate(['/'], { fragment: sectionId });
    }
  }
}

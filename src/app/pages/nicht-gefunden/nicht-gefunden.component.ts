import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NavBarComponent } from '../../core/nav-bar/nav-bar.component';
import { FooterComponent } from '../../core/footer/footer.component';
import { SeoService } from '../../core/seo/seo.service';
import { REPARATUR_SEITEN } from '../reparatur/reparatur-seiten';

/** Eigene 404-Seite: wird vom Server (ErrorDocument in .htaccess) und für unbekannte Adressen in der App gezeigt. */
@Component({
  selector: 'app-nicht-gefunden',
  standalone: true,
  imports: [CommonModule, RouterLink, NavBarComponent, FooterComponent],
  templateUrl: './nicht-gefunden.component.html',
  styleUrls: ['../modell/modell.component.scss'],
})
export class NichtGefundenComponent {
  seiten = REPARATUR_SEITEN;

  constructor() {
    const seo = inject(SeoService);
    seo.setTitle('Seite nicht gefunden – Phone Doctor');
    seo.setDescription('Diese Seite gibt es nicht (mehr). Hier findest du Preise und Reparaturen von Phone Doctor in Frankfurt.');
    seo.setRobots('noindex, follow');
  }
}

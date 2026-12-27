// Diagnosepreise (Angabe vom Inhaber, 27.12.2026). Nur Handy, Tablet/iPad und Notebook/MacBook –
// für andere Geräte (Smartwatch, Konsole, PC/iMac …) gibt es keine Angabe, dort keinen Betrag nennen.
// Kann keine Datenrettung gelingen, wird nur die Diagnose berechnet.
import type { GeraeteTyp } from './geraete';

export const DIAGNOSE_PREIS = { handy: 30, tablet: 49, notebook: 49 } as const;

/** Ein Satz für Fließtext auf allgemeinen Seiten. */
export const DIAGNOSE_SATZ =
  'Die Diagnose kostet beim Handy 30 €, bei Tablets, iPads, Notebooks und MacBooks 49 €.';

/** Diagnosepreis je Gerätetyp oder null, wenn es dafür keine Angabe gibt. */
export function diagnosePreisFuer(typ: GeraeteTyp): number | null {
  if (typ === 'handy') return DIAGNOSE_PREIS.handy;
  if (typ === 'tablet') return DIAGNOSE_PREIS.tablet;
  if (typ === 'notebook' || typ === 'mac') return DIAGNOSE_PREIS.notebook;
  return null;
}

// Schlanke Linkliste der Sammelseiten für Footer und Menü – ohne Texte und Preisdaten,
// damit sie nicht im Start-Bundle jeder Seite landen. Muss zu REPARATUR_SEITEN passen
// (Reihenfolge und Namen); scripts/generate-seo-files.mjs bricht den Build sonst ab.
export interface ReparaturLink {
  slug: string;
  kurzname: string;
}

export const REPARATUR_LINKS: ReparaturLink[] = [
  { slug: 'handy-reparatur-frankfurt', kurzname: 'Handy-Reparatur' },
  { slug: 'iphone-reparatur-frankfurt', kurzname: 'iPhone-Reparatur' },
  { slug: 'samsung-reparatur-frankfurt', kurzname: 'Samsung-Reparatur' },
  { slug: 'display-reparatur-frankfurt', kurzname: 'Display-Reparatur' },
  { slug: 'akku-tausch-frankfurt', kurzname: 'Akku-Tausch' },
  { slug: 'tablet-reparatur-frankfurt', kurzname: 'Tablet- & iPad-Reparatur' },
  { slug: 'macbook-reparatur-frankfurt', kurzname: 'MacBook-Reparatur' },
  { slug: 'laptop-reparatur-frankfurt', kurzname: 'Laptop- & Notebook-Reparatur' },
  { slug: 'smartwatch-reparatur-frankfurt', kurzname: 'Smartwatch-Reparatur' },
  { slug: 'konsolen-reparatur-frankfurt', kurzname: 'Konsolen- & Controller-Reparatur' },
  { slug: 'pc-reparatur-frankfurt', kurzname: 'PC- & iMac-Reparatur' },
  { slug: 'datenrettung-frankfurt', kurzname: 'Datenrettung' },
  { slug: 'wasserschaden-reparatur-frankfurt', kurzname: 'Wasserschaden' },
  { slug: 'platinen-reparatur-frankfurt', kurzname: 'Platinen-Reparatur & Mikrolöten' },
];

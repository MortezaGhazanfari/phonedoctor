import { DeviceModel, PRICE_DATA, PriceEntry } from './price-data';

export type GeraeteTyp = 'handy' | 'tablet' | 'smartwatch' | 'mac' | 'notebook' | 'konsole' | 'controller' | 'pc';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function anzeigeName(m: DeviceModel): string {
  const name = m.name.replace(/^Ipad/i, 'iPad').replace(/^Macbook/i, 'MacBook');
  if (m.brand === 'Apple' || name.toLowerCase().includes(m.brand.toLowerCase())) {
    return name;
  }
  return `${m.brand} ${name}`;
}

export function modellSlug(m: DeviceModel): string {
  return slugify(anzeigeName(m));
}

export function geraeteTyp(m: DeviceModel): GeraeteTyp {
  const n = m.name.toLowerCase();
  if (/controller|joy-con|dualsense|dualshock/.test(n)) return 'controller';
  if (/playstation|xbox|nintendo switch|steam deck/.test(n)) return 'konsole';
  if (/imac|\bpc\b|-pc\b/.test(n)) return 'pc';
  if (/laptop|notebook|galaxy book|matebook/.test(n) && !n.includes('surface')) return 'notebook';
  if (n.includes('watch')) return 'smartwatch';
  if (n.includes('macbook')) return 'mac';
  if (n.includes('surface')) return n.includes('laptop') || n.includes('book') ? 'notebook' : 'tablet';
  if (n.includes('ipad') || n.includes('tab') || n.includes('mediapad') || n.includes('matepad')) return 'tablet';
  return 'handy';
}

export function findeModell(slug: string): DeviceModel | undefined {
  return PRICE_DATA.find((m) => modellSlug(m) === slug);
}

export function abPreis(eintraege?: PriceEntry[]): number | null {
  return eintraege && eintraege.length ? Math.min(...eintraege.map((e) => e.p)) : null;
}

export function abPreisFuer(modelle: DeviceModel[], kategorie: string): number | null {
  const preise = modelle
    .map((m) => abPreis(m.repairs[kategorie]))
    .filter((p): p is number => p !== null);
  return preise.length ? Math.min(...preise) : null;
}

/** Grammatisches Geschlecht des Geräts: das iPhone, die PlayStation, der iMac. */
export type Genus = 'n' | 'm' | 'f';

export function genus(m: DeviceModel): Genus {
  const typ = geraeteTyp(m);
  if (typ === 'controller' || typ === 'pc') return 'm';
  if (typ === 'smartwatch') return 'f';
  if (typ === 'konsole') return /steam deck/i.test(m.name) ? 'n' : 'f';
  return 'n';
}

/** Artikel und Possessivpronomen passend zum Gerät, z. B. „das iPhone 11“ / „die PlayStation 5“. */
export interface Sprache {
  das: string; // Akkusativ: das / den / die
  der: string; // Nominativ: das / der / die
  dem: string; // Dativ: dem / dem / der
  beim: string; // beim / beim / bei der
  dein: string; // Nominativ: dein / dein / deine
  deinAkk: string; // Akkusativ: dein / deinen / deine
  deines: string; // Genitiv: deines / deines / deiner
  deinem: string; // Dativ: deinem / deinem / deiner
  zum: string; // zum / zum / zur
  es: string; // es / ihn / sie
  Es: string; // Es / Er / Sie (Nominativ)
}

export function sprache(m: DeviceModel): Sprache {
  switch (genus(m)) {
    case 'm':
      return { das: 'den', der: 'der', dem: 'dem', beim: 'beim', dein: 'dein', deinAkk: 'deinen', deines: 'deines', deinem: 'deinem', zum: 'zum', es: 'ihn', Es: 'Er' };
    case 'f':
      return { das: 'die', der: 'die', dem: 'der', beim: 'bei der', dein: 'deine', deinAkk: 'deine', deines: 'deiner', deinem: 'deiner', zum: 'zur', es: 'sie', Es: 'Sie' };
    default:
      return { das: 'das', der: 'das', dem: 'dem', beim: 'beim', dein: 'dein', deinAkk: 'dein', deines: 'deines', deinem: 'deinem', zum: 'zum', es: 'es', Es: 'Es' };
  }
}

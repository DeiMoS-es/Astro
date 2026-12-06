import type { Locale } from './locales';

export interface PublicCvDocument {
  approved: true;
  href: `/${string}.pdf`;
}

export type PublicCvInventory = Readonly<Partial<Record<Locale, PublicCvDocument>>>;

export type CvOption =
  | { locale: Locale; status: 'available'; href: PublicCvDocument['href'] }
  | { locale: Locale; status: 'unavailable' };

export const getCvOptions = (inventory: PublicCvInventory): readonly CvOption[] =>
  (['es', 'en'] as const).map((locale) => {
    const document = inventory[locale];
    return document
      ? { locale, status: 'available' as const, href: document.href }
      : { locale, status: 'unavailable' as const };
  });

// Publish only expressly authorized final documents. The production inventory is intentionally empty.
export const publicCvInventory = {} satisfies PublicCvInventory;

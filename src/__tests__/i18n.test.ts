import { LOCALES, translate } from '@/lib/i18n';
import { CURRENCIES, displayListingPrice, isCurrency } from '@/lib/currency';

describe('marketplace translations', () => {
  it('has a complete, non-empty dictionary for every locale', () => {
    const englishKeys = [
      'marketplace.title',
      'marketplace.intro',
      'marketplace.verifiedSeller',
      'marketplace.total',
      'nav.currency',
      'nav.language',
    ] as const;

    for (const locale of LOCALES) {
      for (const key of englishKeys) {
        expect(translate(locale, key).length).toBeGreaterThan(0);
      }
    }
  });

  it('translates marketplace copy into each Nigerian language', () => {
    for (const locale of ['yo', 'ha', 'ig'] as const) {
      expect(translate(locale, 'marketplace.title')).not.toBe(
        translate('en', 'marketplace.title'),
      );
    }
  });

  it('fills placeholders', () => {
    expect(
      translate('en', 'marketplace.orderNumber', { id: '42' }),
    ).toBe('Order #42');
    expect(
      translate('en', 'marketplace.regNumber', { number: 'NAFDAC-01' }),
    ).toContain('NAFDAC-01');
  });

  it('leaves unknown placeholders untouched', () => {
    expect(translate('en', 'marketplace.orderNumber', {})).toBe('Order #{id}');
  });
});

describe('marketplace currency', () => {
  it('offers NGN, USDC and XLM', () => {
    expect(CURRENCIES).toEqual(['NGN', 'USDC', 'XLM']);
    expect(isCurrency('NGN')).toBe(true);
    expect(isCurrency('EUR')).toBe(false);
  });

  it('shows the API display price when present, else the stored price', () => {
    expect(
      displayListingPrice({ unitPrice: '100', currency: 'USDC' }),
    ).toEqual({ amount: '100', currency: 'USDC' });
    expect(
      displayListingPrice({
        unitPrice: '100',
        currency: 'USDC',
        displayPrice: '155000',
        displayCurrency: 'NGN',
      }),
    ).toEqual({ amount: '155000', currency: 'NGN' });
  });
});

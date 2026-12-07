import {
  buildListingPayload,
  emptyListingDraft,
  validateListingDraft,
  type ListingDraft,
} from '@/lib/listingValidation';

const SELLER = 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN';

function draft(overrides: Partial<ListingDraft> = {}): ListingDraft {
  return {
    ...emptyListingDraft(),
    title: 'Electric hospital bed',
    unitPrice: '100',
    stock: '3',
    ...overrides,
  };
}

describe('listing validation', () => {
  it('accepts a complete sale listing', () => {
    expect(validateListingDraft(draft())).toEqual({});
  });

  it('requires a title within the API limit', () => {
    expect(validateListingDraft(draft({ title: '   ' })).title).toMatch(/enter a title/i);
    expect(validateListingDraft(draft({ title: 'x'.repeat(121) })).title).toMatch(/120/);
  });

  it('requires a positive numeric price', () => {
    expect(validateListingDraft(draft({ unitPrice: 'free' })).unitPrice).toMatch(/number/i);
    expect(validateListingDraft(draft({ unitPrice: '0' })).unitPrice).toMatch(/greater than zero/i);
    expect(validateListingDraft(draft({ unitPrice: '12.50' })).unitPrice).toBeUndefined();
  });

  it('requires whole-number stock only for sale listings', () => {
    expect(validateListingDraft(draft({ stock: '' })).stock).toMatch(/stock/i);
    expect(validateListingDraft(draft({ stock: '2.5' })).stock).toMatch(/stock/i);
    expect(
      validateListingDraft(draft({ mode: 'rental', stock: '' })).stock,
    ).toBeUndefined();
  });

  it('applies the contract mode rules per kind', () => {
    expect(validateListingDraft(draft({ kind: 'personnel', mode: 'hire', stock: '' }))).toEqual(
      {},
    );
    expect(
      validateListingDraft(draft({ kind: 'personnel', mode: 'sale' })).mode,
    ).toMatch(/cannot use/i);
    expect(
      validateListingDraft(draft({ kind: 'orthodox_drug', mode: 'rental' })).mode,
    ).toMatch(/cannot use/i);
    expect(
      validateListingDraft(draft({ kind: 'equipment', mode: 'hire' })).mode,
    ).toMatch(/cannot use/i);
  });

  it('limits descriptions to 2,000 characters', () => {
    expect(
      validateListingDraft(draft({ description: 'x'.repeat(2_001) })).description,
    ).toMatch(/2,000/);
  });
});

describe('listing payload', () => {
  it('trims values, upper-cases the currency and includes stock for sales', () => {
    expect(
      buildListingPayload(
        draft({
          title: '  Electric hospital bed ',
          unitPrice: ' 100 ',
          description: '  Good condition ',
          currency: 'usdc',
          location: 'Lagos',
          regulatoryNumber: 'NAFDAC-1',
        }),
        SELLER,
      ),
    ).toEqual({
      kind: 'equipment',
      mode: 'sale',
      title: 'Electric hospital bed',
      description: 'Good condition',
      unitPrice: '100',
      currency: 'USDC',
      stock: 3,
      location: 'Lagos',
      regulatoryNumber: 'NAFDAC-1',
      sellerStellarAddress: SELLER,
    });
  });

  it('omits blank optional fields and stock for rentals', () => {
    const payload = buildListingPayload(
      draft({ mode: 'rental', stock: '', description: ' ', currency: '' }),
      SELLER,
    );

    expect(payload).toEqual({
      kind: 'equipment',
      mode: 'rental',
      title: 'Electric hospital bed',
      unitPrice: '100',
      sellerStellarAddress: SELLER,
    });
  });
});

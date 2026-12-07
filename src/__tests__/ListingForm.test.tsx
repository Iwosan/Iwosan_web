import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ListingForm from '@/components/marketplace/ListingForm';
import type { CreateMarketplaceListingPayload } from '@/services/api.service';

const SELLER = 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN';

describe('ListingForm', () => {
  it('shows validation errors instead of submitting an incomplete form', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn((_payload: CreateMarketplaceListingPayload) => Promise.resolve());

    render(<ListingForm sellerAddress={SELLER} onSubmit={onSubmit} />);
    await user.click(screen.getByRole('button', { name: /publish listing/i }));

    expect(await screen.findByText(/enter a title/i)).toBeInTheDocument();
    expect(screen.getByText(/enter a price/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('only offers the mode allowed for the selected kind', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn((_payload: CreateMarketplaceListingPayload) => Promise.resolve());

    render(<ListingForm sellerAddress={SELLER} onSubmit={onSubmit} />);
    await user.selectOptions(screen.getByLabelText(/what are you listing/i), 'personnel');

    const mode = screen.getByLabelText(/trade mode/i);
    expect(mode).toHaveValue('hire');
    expect(within(mode).getAllByRole('option')).toHaveLength(1);
    expect(screen.queryByLabelText(/items in stock/i)).not.toBeInTheDocument();
  });

  it('submits a valid sale listing', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn((_payload: CreateMarketplaceListingPayload) => Promise.resolve());

    render(<ListingForm sellerAddress={SELLER} onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText('Title'), 'Electric hospital bed');
    await user.type(screen.getByLabelText(/price per item/i), '100');
    await user.type(screen.getByLabelText(/items in stock/i), '3');
    await user.click(screen.getByRole('button', { name: /publish listing/i }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      kind: 'equipment',
      mode: 'sale',
      title: 'Electric hospital bed',
      unitPrice: '100',
      currency: 'USDC',
      stock: 3,
      sellerStellarAddress: SELLER,
    });
  });
});

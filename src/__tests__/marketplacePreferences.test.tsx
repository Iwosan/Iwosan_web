import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MarketplacePreferenceControls from '@/components/marketplace/MarketplacePreferenceControls';
import {
  MarketplacePreferencesProvider,
  useMarketplacePreferences,
} from '@/context/MarketplacePreferences';
import { CURRENCY_COOKIE, LOCALE_COOKIE } from '@/lib/currency';

function CookieProbe() {
  const { currency, locale, t } = useMarketplacePreferences();
  return (
    <p>
      {currency}|{locale}|{t('marketplace.title')}
    </p>
  );
}

function renderControls() {
  return render(
    <MarketplacePreferencesProvider>
      <MarketplacePreferenceControls />
      <CookieProbe />
    </MarketplacePreferencesProvider>,
  );
}

describe('MarketplacePreferencesProvider', () => {
  beforeEach(() => {
    document.cookie = `${CURRENCY_COOKIE}=; max-age=0; path=/`;
    document.cookie = `${LOCALE_COOKIE}=; max-age=0; path=/`;
  });

  it('defaults to USDC and English', async () => {
    renderControls();

    expect(await screen.findByText(/^USDC\|en\|Iwosan Marketplace$/)).toBeInTheDocument();
  });

  it('persists the chosen currency in a cookie', async () => {
    const user = userEvent.setup();
    renderControls();

    await user.selectOptions(screen.getByLabelText('Currency'), 'NGN');

    await waitFor(() => expect(document.cookie).toContain(`${CURRENCY_COOKIE}=NGN`));
    expect(screen.getByText(/^NGN\|en\|/)).toBeInTheDocument();
  });

  it('persists the chosen language and translates the UI', async () => {
    const user = userEvent.setup();
    renderControls();

    await user.selectOptions(screen.getByLabelText('Language'), 'yo');

    await waitFor(() => expect(document.cookie).toContain(`${LOCALE_COOKIE}=yo`));
    expect(screen.getByText(/^USDC\|yo\|Ọjà Iwosan$/)).toBeInTheDocument();
  });

  it('restores saved preferences on mount', async () => {
    document.cookie = `${CURRENCY_COOKIE}=XLM; path=/`;
    document.cookie = `${LOCALE_COOKIE}=ig; path=/`;

    renderControls();

    expect(await screen.findByText(/^XLM\|ig\|Ahịa Iwosan$/)).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ListingGallery from '@/components/marketplace/ListingGallery';

const images = [
  { url: 'https://ipfs.io/ipfs/cid-1', alt: 'Oxygen concentrator, front view' },
  { url: 'https://ipfs.io/ipfs/cid-2', alt: 'Oxygen concentrator, controls' },
  { url: 'https://ipfs.io/ipfs/cid-3', alt: 'Oxygen concentrator in use' },
];

describe('ListingGallery', () => {
  it('renders the first photo with its alt text and announces the position', () => {
    render(<ListingGallery title="Oxygen concentrator" images={images} />);

    expect(screen.getByAltText('Oxygen concentrator, front view')).toBeInTheDocument();
    expect(screen.getByText('Photo 1 of 3')).toBeInTheDocument();
  });

  it('moves through photos with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<ListingGallery title="Oxygen concentrator" images={images} />);
    const carousel = screen.getByRole('group', { name: /photos/i });
    carousel.focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('Photo 2 of 3')).toBeInTheDocument();

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText('Photo 1 of 3')).toBeInTheDocument();

    await user.keyboard('{End}');
    expect(screen.getByText('Photo 3 of 3')).toBeInTheDocument();
    expect(screen.getByAltText('Oxygen concentrator in use')).toBeInTheDocument();

    await user.keyboard('{Home}');
    expect(screen.getByText('Photo 1 of 3')).toBeInTheDocument();
  });

  it('shows thumbnails that switch the main photo', async () => {
    const user = userEvent.setup();
    render(<ListingGallery title="Oxygen concentrator" images={images} />);

    await user.click(screen.getByRole('button', { name: 'Show photo 3' }));

    expect(screen.getByText('Photo 3 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show photo 3' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('renders nothing without photos', () => {
    const { container } = render(<ListingGallery title="Empty" images={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

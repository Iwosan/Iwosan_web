import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ImageUploader from '@/components/marketplace/ImageUploader';
import type { ListingImageDraft } from '@/lib/listingImages';

function imageFile(name = 'photo.png', type = 'image/png', size = 1024): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('ImageUploader', () => {
  beforeAll(() => {
    Object.defineProperty(URL, 'createObjectURL', {
      writable: true,
      value: jest.fn((file: File) => `blob:${file.name}`),
    });
    Object.defineProperty(URL, 'revokeObjectURL', { writable: true, value: jest.fn() });
  });

  function StatefulUploader() {
    const [images, setImages] = useState<ListingImageDraft[]>([]);
    return <ImageUploader images={images} onChange={setImages} />;
  }

  it('adds a preview and an alt text field for each photo', async () => {
    const user = userEvent.setup();
    render(<StatefulUploader />);

    await user.upload(screen.getByLabelText('Choose listing photos'), imageFile());

    expect(screen.getByText(/Photos \(1\/5\)/)).toBeInTheDocument();
    expect(screen.getByLabelText('Alt text for photo 1')).toBeInTheDocument();
    expect(screen.getByAltText('Listing photo 1 preview')).toHaveAttribute('src', 'blob:photo.png');
  });

  it('rejects files that are not JPEG, PNG or WebP', async () => {
    const onChange = jest.fn();
    render(<ImageUploader images={[]} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Choose listing photos'), {
      target: { files: [new File(['hello'], 'notes.txt', { type: 'text/plain' })] },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/not a JPEG, PNG or WebP/i);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('rejects photos larger than 5 MB', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<ImageUploader images={[]} onChange={onChange} />);

    await user.upload(
      screen.getByLabelText('Choose listing photos'),
      imageFile('huge.png', 'image/png', 6 * 1024 * 1024),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(/larger than 5 MB/i);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows previews and alt inputs for the images it was given', () => {
    const images: ListingImageDraft[] = [
      { id: 'a', file: imageFile(), previewUrl: 'blob:a', alt: '' },
      { id: 'b', file: imageFile('two.png'), previewUrl: 'blob:b', alt: 'Broken seal' },
    ];
    render(<ImageUploader images={images} onChange={jest.fn()} />);

    expect(screen.getByText(/Photos \(2\/5\)/)).toBeInTheDocument();
    expect(screen.getByLabelText('Alt text for photo 1')).toHaveValue('');
    expect(screen.getByLabelText('Alt text for photo 2')).toHaveValue('Broken seal');
    expect(screen.getByAltText('Broken seal')).toHaveAttribute('src', 'blob:b');
  });

  it('lets the seller remove a photo', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const images: ListingImageDraft[] = [
      { id: 'a', file: imageFile(), previewUrl: 'blob:a', alt: '' },
    ];
    render(<ImageUploader images={images} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'Remove photo 1' }));

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:a');
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('stops accepting photos once five are attached', () => {
    const images: ListingImageDraft[] = Array.from({ length: 5 }, (_, index) => ({
      id: `image-${index}`,
      file: imageFile(`photo-${index}.png`),
      previewUrl: `blob:${index}`,
      alt: '',
    }));
    render(<ImageUploader images={images} onChange={jest.fn()} />);

    expect(screen.getByText(/Photos \(5\/5\)/)).toBeInTheDocument();
    expect(screen.getByLabelText('Choose listing photos')).toBeDisabled();
  });
});

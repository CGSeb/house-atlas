import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyLinkButton } from './copy-link-button';

function stubClipboard(writeText: (text: string) => Promise<void>) {
  const spy = vi.fn<(text: string) => Promise<void>>(writeText);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: spy },
    configurable: true,
  });
  return spy;
}

describe('CopyLinkButton', () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, '', '/');
  });

  it('copies the link of the page and says so', async () => {
    window.history.replaceState(null, '', '/habitations/31044_0329_00018');
    const writeText = stubClipboard(() => Promise.resolve());
    render(<CopyLinkButton />);

    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));

    expect(await screen.findByText('Lien copié')).toBeDefined();
    expect(screen.getByRole('status').textContent).toBe('Lien copié');
    expect(writeText).toHaveBeenCalledWith(
      'http://localhost:3000/habitations/31044_0329_00018',
    );
  });

  it('says when the browser refuses to copy', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')));
    render(<CopyLinkButton />);

    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));

    expect(
      await screen.findByText(
        'Copie impossible : copiez l’adresse de la page depuis le navigateur',
      ),
    ).toBeDefined();
    expect(screen.queryByText('Lien copié')).toBeNull();
  });
});

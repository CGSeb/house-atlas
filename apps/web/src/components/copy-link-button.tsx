'use client';

import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/button';

type CopyState = 'idle' | 'copied' | 'failed';

const ANNOUNCEMENTS: Record<CopyState, string> = {
  idle: '',
  copied: 'Lien copié',
  failed: 'Copie impossible : copiez l’adresse de la page depuis le navigateur',
};

export function CopyLinkButton() {
  const [state, setState] = useState<CopyState>('idle');
  const copy = () => {
    setState('idle');
    void Promise.resolve()
      .then(() => navigator.clipboard.writeText(window.location.href))
      .then(
        () => setState('copied'),
        () => setState('failed'),
      );
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button onClick={copy}>
        <Link2 aria-hidden className="size-4" />
        Copier le lien
      </Button>
      <output aria-live="polite" className="text-sm text-muted">
        {ANNOUNCEMENTS[state]}
      </output>
    </span>
  );
}

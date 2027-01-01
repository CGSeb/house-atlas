import Link from 'next/link';

export function PageNotFound() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-6">
      <h1 className="text-xl font-extrabold">Page introuvable</h1>
      <p>{"Cette page n'existe pas ou a été déplacée."}</p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        <li>
          <Link href="/" className="text-foreground underline">
            {"Revenir à l'accueil"}
          </Link>
        </li>
        <li>
          <Link href="/carte" className="text-foreground underline">
            Ouvrir la carte
          </Link>
        </li>
      </ul>
    </main>
  );
}

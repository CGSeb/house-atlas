import type { Metadata } from 'next';
import { bricolageGrotesque } from '@/lib/font';
import { siteMetadata } from '@/lib/site-metadata';
import './globals.css';

export const metadata: Metadata = siteMetadata;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="fr"
      className={`${bricolageGrotesque.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

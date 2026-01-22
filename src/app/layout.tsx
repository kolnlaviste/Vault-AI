import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'VaultAI | Intelligent Finance',
  description: 'Manage your wealth with AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
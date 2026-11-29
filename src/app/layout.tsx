import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DT Montaža — Blagdanski kutak | Unikatni vijenci i ukrasi',
  description: 'Ručno rađeni unikatni blagdanski ukrasi, zidni vijenci i stolni aranžmani iz vlastite proizvodnje.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hr">
      <body className={`${inter.className} min-h-screen flex flex-col relative bg-slate-50/60`}>
        {/* Suptilna pozadinska slika s logotipom DT Montaža */}
        <div
          className="fixed inset-0 pointer-events-none z-0 opacity-[0.04] bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('https://netlify.app')",
            backgroundSize: '550px',
          }}
        />
        <div className="relative z-10 flex-1 flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}

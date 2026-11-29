import { Truck, Sparkles, ShieldCheck, HeartHandshake } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-16 relative z-10">
      {/* 4 istaknute prednosti iznad podnožja (po uzoru na ToyBox) */}
      <div className="border-b border-slate-100 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-sky-100 text-[#0097B2]">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Besplatna dostava</h3>
              <p className="text-xs text-slate-500 mt-0.5">Za sve narudžbe iznad 60 € unutar Hrvatske</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-amber-100 text-amber-600">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">100% Unikatni ručni rad</h3>
              <p className="text-xs text-slate-500 mt-0.5">Vlastita proizvodnja — ne postoje dva ista artikla</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Sigurna kupovina</h3>
              <p className="text-xs text-slate-500 mt-0.5">Kartično plaćanje (Viva.com) i automatski račun</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Pažljivo pakiranje</h3>
              <p className="text-xs text-slate-500 mt-0.5">Svaki vijenac stiže neoštećen na vašu adresu</p>
            </div>
          </div>
        </div>
      </div>

      {/* Glavni dio podnožja */}
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <img
            src="/LOGO.png"
            alt="DT Montaža Logo"
            className="h-12 w-auto mb-3"
          />
          <p className="text-slate-600 text-xs leading-relaxed max-w-xs">
            Blagdanski kutak — web shop unikatnih ručno rađenih blagdanskih ukrasa, zidnih vijenaca i stolnih aranžmana iz vlastite proizvodnje obrta DT Montaža.
          </p>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-3 uppercase text-xs tracking-wider">Kontakt i informacije</h4>
          <ul className="space-y-2 text-xs text-slate-600">
            <li><strong>Obrt:</strong> DT Montaža, obrt za usluge</li>
            <li><strong>Telefon:</strong> <a href="tel:+385916173769" className="text-[#0097B2] hover:underline">+385 (0)91 617 3769</a></li>
            <li><strong>Područje:</strong> Međimurje, Varaždin i dostava za cijelu RH</li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-3 uppercase text-xs tracking-wider">Poveznice</h4>
          <ul className="space-y-2 text-xs text-slate-600">
            <li>
              <a href="https://dt-montaza.netlify.app" target="_blank" rel="noopener noreferrer" className="hover:text-[#0097B2]">
                Usluge montaže namještaja (Glavna stranica)
              </a>
            </li>
            <li><span>Uvjeti kupnje i dostave</span></li>
            <li><span>Zaštita privatnosti (GDPR)</span></li>
            <li>
              <a
                href="/cjenik.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0097B2] hover:underline font-medium"
              >
                Strojno čitljiv cjenik (XML)
              </a>
            </li>

          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} DT Montaža — Blagdanski kutak. Sva prava pridržana.
      </div>
    </footer>
  );
}

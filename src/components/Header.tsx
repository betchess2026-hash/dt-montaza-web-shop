'use client';

import { useState, useEffect } from 'react';
import { ShoppingBag, Search, Phone, Sparkles } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface HeaderProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const CATEGORIES = [
  'Sve',
  'Zidni vijenci',
  'Stolni aranžmani',
  'Blagdanski ukrasi',
];

export default function Header({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}: HeaderProps) {
  const { items, openCart } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* Gornja info traka po uzoru na ToyBox */}
      <div className="bg-[#0097B2] text-white text-xs sm:text-sm py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <a href="tel:+385916173769" className="flex items-center gap-1 hover:underline">
              <Phone className="w-3.5 h-3.5" />
              <span>091 617 3769</span>
            </a>
            <span className="hidden sm:inline">|</span>
            <span className="font-medium flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Besplatna dostava unutar Hrvatske za narudžbe preko 40 €
            </span>
          </div>
          <a
            href="https://netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline font-medium"
          >
            DT Montaža — Usluge montaže →
          </a>
        </div>
      </div>

      {/* Glavni dio zaglavlja */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo i naziv */}
        <div
          onClick={() => onSelectCategory('Sve')}
          className="flex items-center gap-3 cursor-pointer"
        >
          <img
            src="https://netlify.appLOGO.png"
            alt="DT Montaža Logo"
            className="h-12 w-auto object-contain"
          />
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#0097B2]">
              DT Montaža
            </span>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
              Blagdanski kutak
            </h1>
          </div>
        </div>

        {/* Tražilica */}
        <div className="relative w-full md:w-96">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Pretraži unikatne ukrase i vijence..."
            className="w-full pl-4 pr-10 py-2.5 rounded-full border border-slate-300 focus:outline-none focus:border-[#0097B2] text-sm bg-slate-50"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
        </div>

        {/* Gumb košarice */}
        <button
          onClick={openCart}
          className="flex items-center gap-3 bg-slate-900 hover:bg-[#0097B2] text-white px-5 py-2.5 rounded-full transition-colors font-medium text-sm shadow-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Košarica</span>
          <span className="bg-white text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">
            {mounted ? items.length : 0} kom
          </span>
        </button>
      </div>

      {/* Navigacija kategorija */}
      <nav className="border-t border-slate-100 bg-slate-50/80">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 overflow-x-auto py-2.5 no-scrollbar">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === category
                  ? 'bg-[#0097B2] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}

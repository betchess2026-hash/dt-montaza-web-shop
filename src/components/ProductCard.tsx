'use client';

import { ShoppingCart, Check, Sparkles, Ruler } from 'lucide-react';
import { Product } from '@/types/shop';
import { useCartStore } from '@/store/cartStore';

export default function ProductCard({ product }: { product: Product }) {
  const { items, addItem } = useCartStore();
  const isInCart = items.some((item) => item.id === product.id);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative">
      {/* Oznake u gornjem lijevom kutu (po uzoru na ToyBox) */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {product.is_sold ? (
          <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-sm">
            Prodano
          </span>
        ) : (
          <>
            {product.is_new && (
              <span className="bg-[#0097B2] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-sm">
                Novo
              </span>
            )}
            <span className="bg-amber-500 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" /> Unikat (1 kom)
            </span>
          </>
        )}
      </div>

      {/* Slika proizvoda */}
      <div>
        <div className="aspect-square w-full overflow-hidden bg-slate-100 relative">
          <img
            src={product.image_url}
            alt={product.name}
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              product.is_sold ? 'opacity-60 grayscale' : ''
            }`}
          />
        </div>

        {/* Detalji proizvoda */}
        <div className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{product.category}</span>
            <span>SKU: {product.sku}</span>
          </div>

          <h2 className="font-bold text-slate-900 text-base leading-snug mb-1.5 line-clamp-2">
            {product.name}
          </h2>

          {product.dimensions && (
            <p className="text-xs text-slate-600 flex items-center gap-1.5 mb-2 bg-slate-50 px-2.5 py-1 rounded-md w-fit">
              <Ruler className="w-3.5 h-3.5 text-[#0097B2]" />
              <span>{product.dimensions}</span>
            </p>
          )}

          {product.description && (
            <p className="text-xs text-slate-500 line-clamp-2 mb-3">
              {product.description}
            </p>
          )}
        </div>
      </div>

      {/* Cijena i gumb za košaricu */}
      <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <span className="block text-[11px] text-slate-400">Cijena</span>
          <span className="text-xl font-extrabold text-slate-900">
            {Number(product.price).toFixed(2).replace('.', ',')} €
          </span>
        </div>

        {product.is_sold ? (
          <button
            disabled
            className="px-4 py-2.5 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed"
          >
            Nedostupno
          </button>
        ) : isInCart ? (
          <button
            onClick={() => addItem(product)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Check className="w-4 h-4" /> U košarici
          </button>
        ) : (
          <button
            onClick={() => addItem(product)}
            className="px-4 py-2.5 rounded-xl bg-[#0097B2] hover:bg-[#007d94] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <ShoppingCart className="w-4 h-4" /> Dodaj
          </button>
        )}
      </div>
    </div>
  );
}

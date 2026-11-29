'use client';

import { X, Trash2, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export default function CartDrawer({ onProceedToCheckout }: CartDrawerProps) {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    getSubtotal,
    getShipping,
    getTotal,
    freeShippingThreshold,
  } = useCartStore();

  if (!isOpen) return null;

  const subtotal = getSubtotal();
  const shipping = getShipping();
  const total = getTotal();
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
        {/* Zaglavlje košarice */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0097B2]" />
            <h2 className="font-bold text-lg text-slate-900">
              Vaša košarica ({items.length})
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Traka za besplatnu dostavu */}
        <div className="bg-sky-50 px-5 py-3 border-b border-sky-100 flex items-center gap-2.5 text-xs text-sky-900">
          <Truck className="w-4 h-4 text-[#0097B2] shrink-0" />
          {remainingForFree > 0 ? (
            <span>
              Dodajte još{' '}
              <strong>{remainingForFree.toFixed(2).replace('.', ',')} €</strong> za{' '}
              <strong>besplatnu dostavu</strong>!
            </span>
          ) : (
            <span className="font-semibold text-emerald-700">
              Ostvarili ste BESPLATNU dostavu unutar Hrvatske!
            </span>
          )}
        </div>

        {/* Popis unikatnih artikala u košarici */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium text-slate-600">
                Vaša košarica je trenutno prazna.
              </p>
              <p className="text-xs mt-1">
                Odaberite svoj unikatni blagdanski ukras iz ponude.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-3 rounded-xl border border-slate-100 bg-slate-50/60"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover bg-white border border-slate-200"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                      {item.name}
                    </h3>
                    <span className="text-xs text-slate-500">
                      Unikatni primjerak (1 kom)
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {Number(item.price).toFixed(2).replace('.', ',')} €
                    </span>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 hover:text-red-700 p-1 rounded-md hover:bg-red-50 transition-colors"
                      title="Ukloni iz košarice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Ukupno i gumb za narudžbu */}
        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Artikli ukupno:</span>
              <span>{subtotal.toFixed(2).replace('.', ',')} €</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Dostava:</span>
              <span>
                {shipping === 0
                  ? 'Besplatno'
                  : `${shipping.toFixed(2).replace('.', ',')} €`}
              </span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-2 border-t border-slate-200">
              <span>Sveukupno:</span>
              <span>{total.toFixed(2).replace('.', ',')} €</span>
            </div>

            <button
              onClick={() => {
                closeCart();
                onProceedToCheckout();
              }}
              className="w-full py-3.5 px-6 rounded-xl bg-[#0097B2] hover:bg-[#007d94] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>Dovrši narudžbu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

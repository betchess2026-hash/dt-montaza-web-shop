'use client';

import { useState } from 'react';
import { X, CreditCard, Banknote, Loader2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CheckoutModal({ isOpen, onClose }: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'viva' | 'pouzece'>('viva');
  const [submitting, setSubmitting] = useState(false);

  const { items, getSubtotal, getShipping, getTotal, clearCart } = useCartStore();

  if (!isOpen) return null;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          paymentMethod,
          items,
          totalAmount: getTotal(),
        }),
      });

      const result = await response.json();

      if (result.redirectUrl) {
        window.location.href = result.redirectUrl;
      } else if (result.success) {
        clearCart();
        onClose();
        alert('Hvala! Vaša narudžba je uspješno zaprimljena.');
        window.location.reload();
      } else {
        alert(result.error || 'Došlo je do pogreške prilikom obrade narudžbe.');
      }
    } catch {
      alert('Greška u povezivanju sa serverom.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-slate-900 mb-1">Podaci za dostavu i plaćanje</h3>
        <p className="text-xs text-slate-500 mb-5">
          Svaki artikl je unikatan i odmah nakon narudžbe se povlači iz prodaje.
        </p>

        <form onSubmit={handleCheckoutSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Ime i prezime *</label>
            <input
              required
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Npr. Ana Horvat"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">E-mail (za račun) *</label>
              <input
                required
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="ana@email.hr"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Broj mobitela *</label>
              <input
                required
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="091 123 4567"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Adresa, poštanski broj i grad *</label>
            <input
              required
              type="text"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Ulica i kućni broj, 40000 Čakovec"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Odaberite način plaćanja *</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('viva')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  paymentMethod === 'viva'
                    ? 'border-[#0097B2] bg-sky-50 text-slate-900 font-semibold'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <CreditCard className="w-5 h-5 text-[#0097B2]" />
                <span className="text-xs">Kartica (Viva.com)</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('pouzece')}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  paymentMethod === 'pouzece'
                    ? 'border-[#0097B2] bg-sky-50 text-slate-900 font-semibold'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <Banknote className="w-5 h-5 text-emerald-600" />
                <span className="text-xs">Pouzećem</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="flex justify-between text-slate-600">
              <span>Artikli ({items.length} kom):</span>
              <span>{getSubtotal().toFixed(2).replace('.', ',')} €</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Dostava:</span>
              <span>{getShipping() === 0 ? 'Besplatno' : `${getShipping().toFixed(2).replace('.', ',')} €`}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 text-sm pt-1.5 border-t border-slate-200">
              <span>Za platiti:</span>
              <span>{getTotal().toFixed(2).replace('.', ',')} €</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#0097B2] hover:bg-[#007d94] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Potvrdi i naruči'}
          </button>
        </form>
      </div>
    </div>
  );
}

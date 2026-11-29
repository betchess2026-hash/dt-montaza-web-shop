'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderCode = searchParams.get('s');
  const transactionId = searchParams.get('t');
  const clearCart = useCartStore((state) => state.clearCart);
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    async function confirmOrder() {
      if (orderCode) {
        await fetch('/api/confirm-viva', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderCode, transactionId }),
        });
        clearCart();
      }
      setProcessing(false);
    }
    confirmOrder();
  }, [orderCode, transactionId, clearCart]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full text-center shadow-sm">
        {processing ? (
          <div className="py-8 flex flex-col items-center gap-3 text-[#0097B2]">
            <Loader2 className="w-10 h-10 animate-spin" />
            <p className="text-sm font-medium text-slate-600">
              Potvrđujemo uplatu i izrađujemo fiskalizirani račun...
            </p>
          </div>
        ) : (
          <>
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
              Hvala na kupnji!
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Vaša kartična uplata je uspješno provedena. Vaš unikatni ukras je rezerviran za vas, a fiskalizirani račun je poslan na vašu e-mail adresu.
            </p>
            <Link
              href="/"
              className="inline-block w-full py-3 px-6 rounded-xl bg-[#0097B2] hover:bg-[#007d94] text-white font-bold text-sm transition-colors"
            >
              Povratak u web shop
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function UspjehPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Učitavanje...</div>}>
      <SuccessContent />
    </Suspense>
  );
}

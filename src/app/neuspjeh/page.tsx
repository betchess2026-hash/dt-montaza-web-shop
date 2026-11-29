import Link from 'next/link';
import { XCircle } from 'lucide-react';

export default function NeuspjehPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full text-center shadow-sm">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
          Plaćanje nije uspjelo
        </h1>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          Transakcija nije dovršena ili je otkazana. Vaši odabrani artikli su i dalje sačuvani u košarici pa možete pokušati ponovno.
        </p>
        <Link
          href="/"
          className="inline-block w-full py-3 px-6 rounded-xl bg-slate-900 hover:bg-[#0097B2] text-white font-bold text-sm transition-colors"
        >
          Povratak na blagajnu
        </Link>
      </div>
    </div>
  );
}

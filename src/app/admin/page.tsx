'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types/shop';
import AdminProductForm from '@/components/AdminProductForm';
import { Lock, Trash2, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  const fetchProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setProducts(data);
  };

  useEffect(() => {
    if (isUnlocked) fetchProducts();
  }, [isUnlocked]);

  const handleToggleSold = async (product: Product) => {
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify({ id: product.id, is_sold: !product.is_sold }),
    });
    if (res.ok) fetchProducts();
    else alert('Pogrešna admin lozinka.');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Sigurno želite trajno obrisati ovaj artikl?')) return;
    const res = await fetch('/api/admin/products', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify({ id }),
    });
    if (res.ok) fetchProducts();
    else alert('Pogrešna admin lozinka.');
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (password.trim()) setIsUnlocked(true);
          }}
          className="bg-white rounded-2xl border border-slate-200 p-8 max-w-sm w-full shadow-sm space-y-4"
        >
          <div className="w-12 h-12 rounded-full bg-sky-100 text-[#0097B2] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-center text-slate-900">DT Montaža — Admin</h1>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Unesite admin lozinku..."
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#0097B2] text-white font-bold text-sm"
          >
            Otključaj administraciju
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">Upravljanje web shopom</h1>
        <Link href="/" className="text-sm font-medium text-[#0097B2] flex items-center gap-1 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Povratak u trgovinu
        </Link>
      </div>

      <AdminProductForm password={password} onProductAdded={fetchProducts} />

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Objavljeni artikli ({products.length})
        </h2>
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <img src={p.image_url} alt={p.name} className="w-14 h-14 rounded-lg object-cover bg-white" />
                <div>
                  <span className="text-xs text-slate-400">{p.sku} • {p.category}</span>
                  <h3 className="font-bold text-sm text-slate-900">{p.name}</h3>
                  <span className="text-xs font-semibold text-[#0097B2]">
                    {Number(p.price).toFixed(2).replace('.', ',')} €
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleSold(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                    p.is_sold ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {p.is_sold ? <><XCircle className="w-3.5 h-3.5" /> Prodano</> : <><CheckCircle className="w-3.5 h-3.5" /> Dostupno</>}
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Obriši artikl"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

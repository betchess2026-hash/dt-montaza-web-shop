'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Upload, PlusCircle, Loader2 } from 'lucide-react';

interface AdminProductFormProps {
  password: string;
  onProductAdded: () => void;
}

export default function AdminProductForm({ password, onProductAdded }: AdminProductFormProps) {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Zidni vijenci');
  const [dimensions, setDimensions] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('Molimo odaberite fotografiju proizvoda.');
      return;
    }

    setSaving(true);
    try {
      // 1. Upload fotografije u Supabase Storage ('products' bucket)
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('products')
        .getPublicUrl(fileName);

      // 2. Spremanje podataka o artiklu u bazu
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({
          sku,
          name,
          category,
          dimensions,
          price,
          description,
          image_url: urlData.publicUrl,
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Greška pri spremanju.');

      // Čišćenje forme nakon uspješnog dodavanja
      setSku('');
      setName('');
      setDimensions('');
      setPrice('');
      setDescription('');
      setFile(null);
      onProductAdded();
      alert('Unikatni proizvod je uspješno objavljen u web shopu!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Došlo je do pogreške.';
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <PlusCircle className="w-5 h-5 text-[#0097B2]" />
        Dodaj novi unikatni artikl
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Šifra artikla (SKU) *</label>
          <input
            required
            type="text"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="Npr. VJ-004"
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Naziv proizvoda *</label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Npr. Božićni zidni vijenac Zlatna bajka"
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Kategorija *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm bg-white"
          >
            <option value="Zidni vijenci">Zidni vijenci</option>
            <option value="Stolni aranžmani">Stolni aranžmani</option>
            <option value="Blagdanski ukrasi">Blagdanski ukrasi</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Dimenzije</label>
          <input
            type="text"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
            placeholder="Npr. Promjer 40 cm"
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Cijena (€) *</label>
          <input
            required
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Npr. 45.00"
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Kratki opis ukrasa</label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Npr. Ručni rad od prirodnog materijala, češera i baršunaste mašne..."
          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Fotografija proizvoda *</label>
        <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-[#0097B2] rounded-xl p-4 cursor-pointer bg-slate-50 transition-colors">
          <Upload className="w-5 h-5 text-[#0097B2]" />
          <span className="text-sm text-slate-600 font-medium">
            {file ? `Odabrano: ${file.name}` : 'Kliknite ovdje za odabir fotografije (JPG, PNG, WEBP)'}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full py-3 rounded-xl bg-[#0097B2] hover:bg-[#007d94] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Objavi artikl u web shopu'}
      </button>
    </form>
  );
}

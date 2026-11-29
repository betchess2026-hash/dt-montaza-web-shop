import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  const today = new Date().toISOString().split('T')[0];

  const itemsXml = (products || [])
    .map(
      (p) => `  <artikl>
    <sifra>${escapeXml(p.sku)}</sifra>
    <naziv>${escapeXml(p.name)}</naziv>
    <kategorija>${escapeXml(p.category)}</kategorija>
    <dimenzije>${escapeXml(p.dimensions || '')}</dimenzije>
    <opis>${escapeXml(p.description || '')}</opis>
    <jedinica_mjere>kom</jedinica_mjere>
    <cijena_eur>${Number(p.price).toFixed(2)}</cijena_eur>
    <pdv_obveznik>NE</pdv_obveznik>
    <status>${p.is_sold ? 'PRODANO' : 'DOSTUPNO'}</status>
  </artikl>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<cjenik>
  <trgovac>
    <naziv>DT Montaža, obrt za usluge — Blagdanski kutak</naziv>
    <telefon>+385 91 617 3769</telefon>
    <valuta>EUR</valuta>
    <datum_azuriranja>${today}</datum_azuriranja>
    <besplatna_dostava_iznad_eur>60.00</besplatna_dostava_iznad_eur>
  </trgovac>
  <artikli>
${itemsXml}
  </artikli>
</cjenik>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createSoloInvoice } from '@/lib/solo';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { orderCode, transactionId } = await req.json();

    if (!orderCode) {
      return NextResponse.json({ error: 'Nedostaje kod narudžbe.' }, { status: 400 });
    }

    // 1. Pronađi narudžbu po Viva orderCode-u
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('viva_order_code', String(orderCode))
      .single();

    if (error || !order) {
      return NextResponse.json({ error: 'Narudžba nije pronađena.' }, { status: 404 });
    }

    // Ako je već obrađena i fiskalizirana, ne duplamo račun!
    if (order.payment_status === 'paid') {
      return NextResponse.json({ success: true, alreadyProcessed: true });
    }

    // 2. Označi narudžbu kao plaćenu
    await supabaseAdmin
      .from('orders')
      .update({ payment_status: 'paid' })
      .eq('id', order.id);

    // 3. Povuci unikatne artikle iz prodaje (is_sold = true)
    const itemIds = order.items.map((item: { id: string }) => item.id);
    await supabaseAdmin.from('products').update({ is_sold: true }).in('id', itemIds);

    // 4. Automatska fiskalizacija putem Solo.com.hr
    const subtotal = order.items.reduce(
      (sum: number, i: { price: number }) => sum + Number(i.price),
      0
    );
    const shippingCost = subtotal >= 60 ? 0 : 4.5;

    const soloRes = await createSoloInvoice({
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      shippingAddress: order.shipping_address,
      items: order.items,
      shippingCost,
      paymentType: 'kartica',
    });

    if (soloRes?.racun?.id) {
      await supabaseAdmin
        .from('orders')
        .update({ solo_invoice_id: String(soloRes.racun.id), is_fiscalized: true })
        .eq('id', order.id);
    }

    return NextResponse.json({ success: true, transactionId });
  } catch (err) {
    console.error('Greška pri potvrdi Viva uplate:', err);
    return NextResponse.json({ error: 'Greška na serveru.' }, { status: 500 });
  }
}

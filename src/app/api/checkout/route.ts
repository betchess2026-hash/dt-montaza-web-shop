import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createSoloInvoice } from '@/lib/solo';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      paymentMethod,
      items,
      totalAmount,
    } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Košarica je prazna.' }, { status: 400 });
    }

    const itemIds = items.map((i: { id: string }) => i.id);

    // 1. Provjera jesu li unikatni artikli još uvijek dostupni
    const { data: dbProducts } = await supabaseAdmin
      .from('products')
      .select('id, is_sold, name')
      .in('id', itemIds);

    const alreadySold = dbProducts?.find((p) => p.is_sold);
    if (alreadySold) {
      return NextResponse.json(
        { error: `Nažalost, unikat "${alreadySold.name}" je upravo prodan.` },
        { status: 409 }
      );
    }

    const subtotal = items.reduce((sum: number, i: { price: number }) => sum + Number(i.price), 0);
    const shippingCost = subtotal >= 60 ? 0 : 4.5;

    // 2. Spremanje narudžbe u Supabase
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        shipping_address: shippingAddress,
        total_amount: totalAmount,
        items,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'pouzece' ? 'cod_confirmed' : 'pending',
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // 3. Ako je plaćanje POUZEĆEM: odmah označi artikle kao prodane i fiskaliziraj
    if (paymentMethod === 'pouzece') {
      await supabaseAdmin.from('products').update({ is_sold: true }).in('id', itemIds);

      const soloRes = await createSoloInvoice({
        customerName,
        customerEmail,
        shippingAddress,
        items,
        shippingCost,
        paymentType: 'pouzece',
      });

      if (soloRes?.racun?.id) {
        await supabaseAdmin
          .from('orders')
          .update({ solo_invoice_id: String(soloRes.racun.id), is_fiscalized: true })
          .eq('id', order.id);
      }

      return NextResponse.json({ success: true, orderId: order.id });
    }

    // 4. Ako je plaćanje KARTICOM (Viva.com Smart Checkout)
    const isLive = process.env.VIVA_ENV === 'live';
    const authUrl = isLive
      ? 'https://vivapayments.com'
      : 'https://vivapayments.com';
    const apiUrl = isLive
      ? 'https://api.vivapayments.com/checkout/v2/orders'
      : 'https://demo-api.vivapayments.com/checkout/v2/orders';
    const checkoutBase = isLive
      ? 'https://vivapayments.com'
      : 'https://vivapayments.com';

    const credentials = Buffer.from(
      `${process.env.VIVA_CLIENT_ID}:${process.env.VIVA_CLIENT_SECRET}`
    ).toString('base64');

    const tokenRes = await fetch(authUrl, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    const tokenData = await tokenRes.json();

    const vivaOrderRes = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(Number(totalAmount) * 100), // Iznos u centima
        customerTrns: `Narudžba #${order.id.slice(0, 8)} - DT Blagdanski kutak`,
        customer: {
          email: customerEmail,
          fullName: customerName,
          phone: customerPhone,
          countryCode: 'HR',
          requestLang: 'hr-HR',
        },
        sourceCode: process.env.VIVA_SOURCE_CODE || 'Default',
        merchantTrns: order.id,
      }),
    });

    const vivaOrder = await vivaOrderRes.json();

    if (!vivaOrder.orderCode) {
      return NextResponse.json(
        { error: 'Greška pri pokretanju Viva.com plaćanja.' },
        { status: 500 }
      );
    }

    await supabaseAdmin
      .from('orders')
      .update({ viva_order_code: String(vivaOrder.orderCode) })
      .eq('id', order.id);

    return NextResponse.json({
      redirectUrl: `${checkoutBase}${vivaOrder.orderCode}`,
    });
  } catch (err) {
    console.error('Checkout greška:', err);
    return NextResponse.json({ error: 'Greška na serveru.' }, { status: 500 });
  }
}

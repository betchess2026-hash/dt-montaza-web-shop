interface OrderItem {
  name: string;
  price: number;
}

interface SoloInvoiceData {
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: OrderItem[];
  shippingCost: number;
  paymentType: 'kartica' | 'pouzece';
}

export async function createSoloInvoice(data: SoloInvoiceData) {
  const token = process.env.SOLO_API_TOKEN;
  if (!token) {
    console.warn('SOLO_API_TOKEN nije postavljen.');
    return null;
  }

  const inPdv = process.env.SOLO_IN_PDV === '1';
  const taxRate = inPdv ? '25' : '0';

  const formData = new URLSearchParams();
  formData.append('token', token);
  formData.append('tip_usluge', '1'); // 1 = Račun
  formData.append('prikazi_porez', inPdv ? '1' : '0');
  formData.append('kupac_naziv', data.customerName);
  formData.append('kupac_adresa', data.shippingAddress);
  formData.append('kupac_email', data.customerEmail);
  formData.append('nacin_placanja', data.paymentType === 'kartica' ? '3' : '1'); // 3 = Kartice, 1 = Gotovina/Pouzeće
  formData.append('rok_placanja', new Date().toISOString().split('T')[0]);
  formData.append('jezik_racuna', '1'); // Hrvatski
  formData.append('valuta_racuna', '14'); // EUR
  formData.append('fiskalizacija', '1'); // Automatska fiskalizacija (ZKI/JIR)

  // Dodavanje svakog unikatnog artikla na račun
  data.items.forEach((item, index) => {
    const num = index + 1;
    formData.append(`usluga_${num}`, item.name);
    formData.append(`opis_usluge_${num}`, 'Unikatni ručno rađeni blagdanski ukras');
    formData.append(`jed_mjera_${num}`, '1'); // kom
    formData.append(`cijena_${num}`, Number(item.price).toFixed(2).replace('.', ','));
    formData.append(`kolicina_${num}`, '1');
    formData.append(`popust_${num}`, '0');
    formData.append(`porez_stopa_${num}`, taxRate);
  });

  // Ako postoji trošak dostave, dodajemo ga kao zadnju stavku
  if (data.shippingCost > 0) {
    const num = data.items.length + 1;
    formData.append(`usluga_${num}`, 'Trošak dostave');
    formData.append(`opis_usluge_${num}`, 'Dostava paketa unutar RH');
    formData.append(`jed_mjera_${num}`, '1');
    formData.append(`cijena_${num}`, Number(data.shippingCost).toFixed(2).replace('.', ','));
    formData.append(`kolicina_${num}`, '1');
    formData.append(`popust_${num}`, '0');
    formData.append(`porez_stopa_${num}`, taxRate);
  }

  try {
    const response = await fetch('https://api.solo.com.hr/racun', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Greška pri slanju računa na Solo API:', error);
    return null;
  }
}

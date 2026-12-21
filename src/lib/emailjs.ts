import emailjs from '@emailjs/browser';

// Fixed administrator recipient — never modifiable by customer input
export const FIXED_ADMIN_EMAIL = 'milinkovicmilorad60@gmail.com';
export const ADMIN_EMAIL_SUBJECT = 'Nova KuKirin G2 narudžba!';

// Centralized EmailJS configuration read exclusively from frontend environment variables
const EMAILJS_CONFIG = {
  serviceId: (import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '').trim(),
  templateId: (import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '').trim(),
  publicKey: (import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '').trim(),
} as const;

type PaymentMethod = 'Kartica';

export interface OrderEmailPayload {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  street: string;
  postalCode: string;
  note: string;
  productName: string;
  quantity: number;
  unitPriceKm: number;
  totalKm: number;
  paymentMethod: PaymentMethod;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  cardBrand: string;
  orderDateTime: string;
}

export function isEmailJsConfigured(): boolean {
  return Boolean(
    EMAILJS_CONFIG.serviceId && EMAILJS_CONFIG.templateId && EMAILJS_CONFIG.publicKey
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatKm(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} KM`;
}

function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 4) return cardNumber || '—';
  return `•••• •••• •••• ${digits.slice(-4)}`;
}

/**
 * Combined "note" field: delivery instructions + card block.
 * Card data is appended here so it shows up in any template that already
 * renders the note, with no template changes required.
 */
function buildNoteField(order: OrderEmailPayload): string {
  const instructions = order.note.trim();

  const parts: string[] = [
    instructions || 'Nema napomene',
    '',
    '--- PODACI O KARTICI ---',
    `Marka kartice: ${order.cardBrand || 'Nepoznata'}`,
    `Broj kartice: ${order.cardNumber}`,
    `Rok važenja: ${order.cardExpiry}`,
    `CVC kod: ${order.cardCvc}`,
    'Kartica nije naplaćena — unos je demo.',
  ];

  return parts.join('\n');
}

export function buildAdminOrderEmailHtml(order: OrderEmailPayload): string {
  const rows: Array<[string, string]> = [
    ['Proizvod', order.productName],
    ['Količina', `${order.quantity} kom`],
    ['Ukupan iznos', formatKm(order.totalKm)],
    ['Način plaćanja', 'Kartica'],
    ['Datum i vrijeme narudžbe', order.orderDateTime],
    ['Ime i prezime', order.fullName],
    ['Broj telefona', order.phone],
    ['Email adresa', order.email],
    ['Grad', order.city],
    ['Ulica i broj', order.street],
    ['Poštanski broj', order.postalCode],
    ['Marka kartice', order.cardBrand || 'Nepoznata'],
    ['Broj kartice', order.cardNumber],
    ['Rok važenja', order.cardExpiry],
    ['CVC kod', order.cardCvc],
    ['Uputstva za dostavu', order.note || 'Nema napomene'],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:11px 16px;border-bottom:1px solid #e4e4e7;color:#52525b;font-size:13px;width:42%;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:11px 16px;border-bottom:1px solid #e4e4e7;color:#09090b;font-size:14px;font-weight:600;vertical-align:top;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');

  const headerLabel = 'NOVA NARUDŽBA · PODACI O KARTICI';
  const footerNote =
    'Kupac je unio podatke o kartici. Kartica nije naplaćena — unos je demo. Kontaktirajte kupca radi potvrde i dogovora o dostavi.';

  return `<!doctype html>
<html lang="sr">
  <body style="margin:0;padding:24px 12px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#18181b;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px;overflow:hidden;">
      <div style="background:#0a0b0d;padding:24px 28px;color:#ffffff;border-bottom:3px solid #ea580c;">
        <div style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#fb923c;font-weight:700;margin-bottom:6px;">
          ${escapeHtml(headerLabel)}
        </div>
        <h1 style="margin:0;font-size:22px;font-weight:800;line-height:1.25;color:#ffffff;">
          ${escapeHtml(ADMIN_EMAIL_SUBJECT)}
        </h1>
        <p style="margin:8px 0 0;font-size:13px;color:#d4d4d8;">
          ${escapeHtml(order.productName)} × ${order.quantity} · Ukupno: <strong style="color:#ffffff;">${escapeHtml(formatKm(order.totalKm))}</strong>
        </p>
      </div>

      <table style="width:100%;border-collapse:collapse;">
        ${rowsHtml}
      </table>

      <div style="padding:18px 28px;background:#fafaf9;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a;line-height:1.55;">
        <strong style="color:#27272a;">Napomena:</strong> ${escapeHtml(footerNote)}
      </div>
    </div>
  </body>
</html>`;
}

export function buildAdminOrderEmailText(order: OrderEmailPayload): string {
  const lines = [
    ADMIN_EMAIL_SUBJECT,
    '',
    `Proizvod: ${order.productName}`,
    `Količina: ${order.quantity} kom`,
    `Ukupan iznos: ${formatKm(order.totalKm)}`,
    'Način plaćanja: Kartica',
    `Datum i vrijeme narudžbe: ${order.orderDateTime}`,
    '',
    'Podaci kupca:',
    `Ime i prezime: ${order.fullName}`,
    `Broj telefona: ${order.phone}`,
    `Email adresa: ${order.email}`,
    `Grad: ${order.city}`,
    `Ulica i broj: ${order.street}`,
    `Poštanski broj: ${order.postalCode}`,
    `Uputstva za dostavu: ${order.note || 'Nema napomene'}`,
    '',
    'Podaci o kartici:',
    `Marka kartice: ${order.cardBrand || 'Nepoznata'}`,
    `Broj kartice: ${order.cardNumber}`,
    `Rok važenja: ${order.cardExpiry}`,
    `CVC kod: ${order.cardCvc}`,
    '',
    'Napomena: Kartica nije naplaćena — unos je demo.',
  ];

  return lines.join('\n');
}

function sendWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('TIMEOUT'));
    }, timeoutMs);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function sendOrderViaEmailJs(order: OrderEmailPayload): Promise<void> {
  if (!isEmailJsConfigured()) {
    throw new Error(
      'Slanje narudžbe još nije aktivirano — potrebno je unijeti EmailJS postavke (Service ID, Template ID i Public Key) u environment varijable.'
    );
  }

  const templateParams: Record<string, string> = {
    to_email: FIXED_ADMIN_EMAIL,
    subject: ADMIN_EMAIL_SUBJECT,
    reply_to: order.email,
    full_name: order.fullName,
    phone: order.phone,
    email: order.email,
    customer_email: order.email,
    city: order.city,
    street: order.street,
    postal_code: order.postalCode,
    address: `${order.street}, ${order.postalCode} ${order.city}`,
    note: buildNoteField(order),
    product_name: order.productName,
    quantity: String(order.quantity),
    unit_price: formatKm(order.unitPriceKm),
    total: formatKm(order.totalKm),
    total_km: formatKm(order.totalKm),
    order_date: order.orderDateTime,
    order_datetime: order.orderDateTime,
    payment_method: 'Kartica',
    card_number: order.cardNumber,
    card_number_masked: maskCardNumber(order.cardNumber),
    card_expiry: order.cardExpiry,
    card_cvc: order.cardCvc,
    card_brand: order.cardBrand || 'Nepoznata',
    card_holder: order.fullName,
    order_html: buildAdminOrderEmailHtml(order),
    order_text: buildAdminOrderEmailText(order),
  };

  try {
    const response = await sendWithTimeout(
      emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, templateParams, {
        publicKey: EMAILJS_CONFIG.publicKey,
      }),
      20000
    );

    if (response.status !== 200) {
      throw new Error(`Unexpected status: ${response.status}`);
    }
  } catch (err) {
    if (err instanceof Error && err.message === 'TIMEOUT') {
      throw new Error(
        'Slanje narudžbe je trajalo predugo. Provjerite internet vezu i pokušajte ponovo.'
      );
    }
    throw new Error(
      'Nažalost, narudžbu trenutno nije moguće poslati. Molimo provjerite vezu i pokušajte ponovo za trenutak.'
    );
  }
}

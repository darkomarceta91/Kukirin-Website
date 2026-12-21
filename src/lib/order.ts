export const PRODUCT_OFFER = {
  productName: 'KuKirin G2',
  priceKm: 450,
  referencePriceKm: 1200,
  shippingKm: 0,
} as const;

export const ORDER_CONSTRAINTS = {
  fullName: { min: 2, max: 100 },
  phone: { min: 6, max: 30, pattern: /^[+0-9 ()/-]+$/ },
  email: { min: 5, max: 120, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  city: { min: 2, max: 80 },
  street: { min: 3, max: 140 },
  postalCode: { min: 4, max: 12, pattern: /^[0-9A-Za-z -]+$/ },
  note: { max: 500 },
  quantity: { min: 1, max: 10 },
} as const;

export function formatKm(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} KM`;
}

export function formatOrderDateTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('bs-BA', {
      timeZone: 'Europe/Sarajevo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

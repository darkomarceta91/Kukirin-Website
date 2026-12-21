import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { sendOrderViaEmailJs } from '../lib/emailjs';
import {
  formatKm,
  formatOrderDateTime,
  ORDER_CONSTRAINTS,
  PRODUCT_OFFER,
} from '../lib/order';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OrderConfirmationView {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  quantity: number;
  totalKm: number;
  orderDateTime: string;
}

export function CheckoutModal({ isOpen, onClose }: CheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<OrderConfirmationView | null>(null);

  const inFlightRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const subtotal = PRODUCT_OFFER.priceKm * quantity;
  const totalKm = subtotal + PRODUCT_OFFER.shippingKm;

  const resetAndClose = () => {
    if (submitting) return;
    setErrorMsg('');
    if (confirmed) {
      setConfirmed(null);
      setFullName('');
      setPhone('');
      setEmail('');
      setCity('');
      setStreet('');
      setPostalCode('');
      setQuantity(1);
      setNote('');
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || submitting) return;
    setErrorMsg('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCity = city.trim();
    const cleanStreet = street.trim();
    const cleanPostal = postalCode.trim();
    const cleanNote = note.trim();

    if (
      cleanName.length < ORDER_CONSTRAINTS.fullName.min ||
      cleanName.length > ORDER_CONSTRAINTS.fullName.max
    ) {
      setErrorMsg('Unesite ispravno ime i prezime (najmanje 2 znaka).');
      return;
    }
    if (
      cleanPhone.length < ORDER_CONSTRAINTS.phone.min ||
      cleanPhone.length > ORDER_CONSTRAINTS.phone.max ||
      !ORDER_CONSTRAINTS.phone.pattern.test(cleanPhone)
    ) {
      setErrorMsg('Unesite ispravan broj telefona (npr. 061 123 456 ili +387 61 123 456).');
      return;
    }
    if (
      cleanEmail.length < ORDER_CONSTRAINTS.email.min ||
      cleanEmail.length > ORDER_CONSTRAINTS.email.max ||
      !ORDER_CONSTRAINTS.email.pattern.test(cleanEmail)
    ) {
      setErrorMsg('Unesite ispravnu email adresu.');
      return;
    }
    if (
      cleanCity.length < ORDER_CONSTRAINTS.city.min ||
      cleanCity.length > ORDER_CONSTRAINTS.city.max
    ) {
      setErrorMsg('Unesite naziv grada za dostavu.');
      return;
    }
    if (
      cleanStreet.length < ORDER_CONSTRAINTS.street.min ||
      cleanStreet.length > ORDER_CONSTRAINTS.street.max
    ) {
      setErrorMsg('Unesite ulicu i kućni broj.');
      return;
    }
    if (
      cleanPostal.length < ORDER_CONSTRAINTS.postalCode.min ||
      cleanPostal.length > ORDER_CONSTRAINTS.postalCode.max ||
      !ORDER_CONSTRAINTS.postalCode.pattern.test(cleanPostal)
    ) {
      setErrorMsg('Unesite ispravan poštanski broj (npr. 71000).');
      return;
    }
    if (cleanNote.length > ORDER_CONSTRAINTS.note.max) {
      setErrorMsg('Napomena za dostavu ne može biti duža od 500 znakova.');
      return;
    }
    if (
      !Number.isInteger(quantity) ||
      quantity < ORDER_CONSTRAINTS.quantity.min ||
      quantity > ORDER_CONSTRAINTS.quantity.max
    ) {
      setErrorMsg(
        `Odaberite količinu između ${ORDER_CONSTRAINTS.quantity.min} i ${ORDER_CONSTRAINTS.quantity.max} kom.`
      );
      return;
    }

    const orderDateTime = formatOrderDateTime(new Date());

    inFlightRef.current = true;
    setSubmitting(true);

    try {
      // Only proceed to confirmation after EmailJS confirms HTTP 200 delivery
      await sendOrderViaEmailJs({
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        city: cleanCity,
        street: cleanStreet,
        postalCode: cleanPostal,
        note: cleanNote,
        productName: PRODUCT_OFFER.productName,
        quantity,
        unitPriceKm: PRODUCT_OFFER.priceKm,
        totalKm,
        paymentMethod: 'Pouzećem',
        orderDateTime,
      });

      setConfirmed({
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        address: `${cleanStreet}, ${cleanPostal} ${cleanCity}`,
        quantity,
        totalKm,
        orderDateTime,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Nažalost, slanje narudžbe nije uspjelo. Molimo pokušajte ponovo.'
      );
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="bg-white text-zinc-950 w-full sm:max-w-2xl max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-2xl shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-zinc-200">
          <div className="min-w-0 pr-2">
            <h2
              id="checkout-title"
              className="font-display text-base sm:text-lg font-bold text-zinc-950 truncate"
            >
              {confirmed ? 'Potvrda narudžbe' : 'Naručite KuKirin G2'}
            </h2>
            {!confirmed && (
              <p className="text-xs text-zinc-500 mt-0.5 truncate">
                Plaćanje pouzećem · Dostava širom BiH
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={submitting}
            aria-label="Zatvori prozor za narudžbu"
            className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {confirmed ? (
            <div className="py-4 space-y-6">
              <div className="flex flex-col items-center text-center">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mb-4" />
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mb-3 text-balance">
                  VAŠA NARUDŽBA JE USPJEŠNO ZAPRIMLJENA!
                </h3>
                <p className="text-sm sm:text-base text-zinc-700 max-w-md leading-relaxed">
                  Zahvaljujemo na povjerenju! Vaša narudžba je evidentirana. Uskoro ćemo vas kontaktirati radi potvrde i dogovora o dostavi.
                </p>
              </div>

              <div className="border-t border-b border-zinc-200 py-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-500">Proizvod</span>
                  <span className="font-medium text-zinc-950">
                    {PRODUCT_OFFER.productName} × {confirmed.quantity}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-500">Kupac</span>
                  <span className="font-medium text-zinc-950">{confirmed.fullName}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-500">Telefon</span>
                  <span className="font-mono text-zinc-950 tabular-nums">{confirmed.phone}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-500">Email</span>
                  <span className="text-zinc-950 break-all text-right">{confirmed.email}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-zinc-500">Adresa dostave</span>
                  <span className="text-right text-zinc-950">{confirmed.address}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-zinc-500">Datum i vrijeme</span>
                  <span className="text-zinc-950 tabular-nums">{confirmed.orderDateTime}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-zinc-500">Način plaćanja</span>
                  <span className="text-right text-zinc-950">
                    Pouzećem (gotovina pri preuzimanju)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 pt-2.5 border-t border-zinc-100">
                  <span className="font-semibold text-zinc-950">Ukupno pouzećem</span>
                  <span className="font-mono text-lg font-bold text-orange-600 tabular-nums">
                    {formatKm(confirmed.totalKm)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full min-h-[48px] py-3.5 px-6 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Povratak na stranicu
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5 sm:space-y-6">
              <div className="bg-[#f5f5f4] rounded-xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-display font-bold text-zinc-950">
                      {PRODUCT_OFFER.productName} — {formatKm(PRODUCT_OFFER.priceKm)}
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      Plaćanje pouzećem · 2 godine garancije
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-white border border-zinc-200 rounded-lg p-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={submitting || quantity <= 1}
                      aria-label="Smanji količinu"
                      className="w-10 h-10 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-7 sm:w-8 text-center font-mono text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(ORDER_CONSTRAINTS.quantity.max, q + 1))
                      }
                      disabled={submitting || quantity >= ORDER_CONSTRAINTS.quantity.max}
                      aria-label="Povećaj količinu"
                      className="w-10 h-10 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="border-t border-zinc-200 pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between text-zinc-600">
                    <span>
                      Cijena ({quantity} × {formatKm(PRODUCT_OFFER.priceKm)})
                    </span>
                    <span className="font-mono tabular-nums">{formatKm(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Trošak dostave</span>
                    <span className="font-mono tabular-nums">
                      {PRODUCT_OFFER.shippingKm === 0
                        ? 'Besplatno (0 KM)'
                        : formatKm(PRODUCT_OFFER.shippingKm)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-zinc-950 pt-1.5">
                    <span>Ukupno</span>
                    <span className="font-mono text-base text-orange-600 tabular-nums">
                      {formatKm(totalKm)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="ord-name" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Ime i prezime *
                  </label>
                  <input
                    id="ord-name"
                    type="text"
                    required
                    disabled={submitting}
                    maxLength={ORDER_CONSTRAINTS.fullName.max}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Marko Marković"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent disabled:bg-zinc-100"
                  />
                </div>

                <div>
                  <label htmlFor="ord-phone" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Broj telefona *
                  </label>
                  <input
                    id="ord-phone"
                    type="tel"
                    required
                    disabled={submitting}
                    maxLength={ORDER_CONSTRAINTS.phone.max}
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="061 123 456"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent disabled:bg-zinc-100"
                  />
                </div>

                <div>
                  <label htmlFor="ord-email" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Email adresa *
                  </label>
                  <input
                    id="ord-email"
                    type="email"
                    required
                    disabled={submitting}
                    maxLength={ORDER_CONSTRAINTS.email.max}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ime@primjer.ba"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent disabled:bg-zinc-100"
                  />
                </div>

                <div>
                  <label htmlFor="ord-city" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Grad *
                  </label>
                  <input
                    id="ord-city"
                    type="text"
                    required
                    disabled={submitting}
                    maxLength={ORDER_CONSTRAINTS.city.max}
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Sarajevo / Banja Luka / Mostar"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent disabled:bg-zinc-100"
                  />
                </div>

                <div>
                  <label htmlFor="ord-postal" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Poštanski broj *
                  </label>
                  <input
                    id="ord-postal"
                    type="text"
                    required
                    disabled={submitting}
                    maxLength={ORDER_CONSTRAINTS.postalCode.max}
                    autoComplete="postal-code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="71000"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent disabled:bg-zinc-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="ord-street" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Ulica i broj *
                  </label>
                  <input
                    id="ord-street"
                    type="text"
                    required
                    disabled={submitting}
                    maxLength={ORDER_CONSTRAINTS.street.max}
                    autoComplete="street-address"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Ulica i kućni broj / stan"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent disabled:bg-zinc-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="ord-note" className="block text-sm font-medium text-zinc-800 mb-1.5">
                    Uputstva za dostavu
                  </label>
                  <textarea
                    id="ord-note"
                    rows={2}
                    disabled={submitting}
                    maxLength={ORDER_CONSTRAINTS.note.max}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Opcionalno: poželjno vrijeme isporuke, sprat, ulaz..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent resize-none disabled:bg-zinc-100"
                  />
                </div>
              </div>

              <div className="flex items-start gap-3 border border-zinc-200 rounded-lg p-4 bg-white">
                <Truck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-zinc-950">
                    Način plaćanja: Pouzećem
                  </div>
                  <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                    Ovo je zahtjev za narudžbu bez naplate karticom. Plaćate gotovinom kuriru tek prilikom preuzimanja paketa.
                  </p>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[50px] py-4 px-6 bg-orange-600 hover:bg-orange-700 disabled:bg-zinc-400 active:scale-[0.99] text-white font-display text-sm sm:text-base font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Slanje narudžbe...</span>
                  </>
                ) : (
                  <span>NARUČI SADA</span>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>2 godine garancije · Bez kartičnog plaćanja unaprijed</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

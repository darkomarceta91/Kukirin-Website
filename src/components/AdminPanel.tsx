import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  Save,
  Trash2,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  CATALOG_DOC_ID,
  CatalogProduct,
  db,
  DEFAULT_CATALOG,
  formatKm,
  googleProvider,
  handleFirestoreError,
  OperationType,
  ORDER_STATUS_LABELS,
  OrderRecord,
  OrderStatus,
  PAYMENT_STATUS_LABELS,
  PaymentStatus,
} from '../lib/firebase';

interface AdminPanelProps {
  onBack: () => void;
}

const STATUS_FILTERS: Array<'sve' | OrderStatus> = [
  'sve',
  'nova',
  'prihvacena',
  'poslana',
  'isporucena',
  'otkazana',
];

const DEDUCTING_STATUSES: OrderStatus[] = ['prihvacena', 'poslana', 'isporucena'];

export function AdminPanel({ onBack }: AdminPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const [catalog, setCatalog] = useState<CatalogProduct | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [priceInput, setPriceInput] = useState('450');
  const [refPriceInput, setRefPriceInput] = useState('1200');
  const [shippingInput, setShippingInput] = useState('0');
  const [stockInput, setStockInput] = useState('4');
  const [savingCatalog, setSavingCatalog] = useState(false);
  const [catalogNotice, setCatalogNotice] = useState('');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [filter, setFilter] = useState<'sve' | OrderStatus>('sve');
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [orderNotice, setOrderNotice] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [restorePromptOrder, setRestorePromptOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isVerifiedAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL
  );

  useEffect(() => {
    if (!authReady || !isVerifiedAdmin) {
      setOrders([]);
      setOrdersLoading(false);
      setCatalogLoading(false);
      return;
    }

    setCatalogLoading(true);
    const catalogRef = doc(db, 'catalog', CATALOG_DOC_ID);
    const unsubCatalog = onSnapshot(
      catalogRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as CatalogProduct;
          setCatalog(data);
          setPriceInput(String(data.priceKm));
          setRefPriceInput(String(data.referencePriceKm));
          setShippingInput(String(data.shippingKm));
          setStockInput(String(data.stock));
        } else {
          setCatalog(null);
        }
        setCatalogLoading(false);
      },
      (error) => {
        setCatalogLoading(false);
        handleFirestoreError(error, OperationType.GET, `catalog/${CATALOG_DOC_ID}`);
      }
    );

    setOrdersLoading(true);
    const q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubOrders = onSnapshot(
      q,
      (snap) => {
        const list: OrderRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderRecord, 'id'>),
        }));
        setOrders(list);
        setNoteDrafts((prev) => {
          const next = { ...prev };
          for (const item of list) {
            if (next[item.id] === undefined) {
              next[item.id] = item.adminNote || '';
            }
          }
          return next;
        });
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    return () => {
      unsubCatalog();
      unsubOrders();
    };
  }, [authReady, isVerifiedAdmin]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Prijava nije uspjela. Pokušajte ponovo.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleInitializeCatalog = async () => {
    if (!user) return;
    setSavingCatalog(true);
    setCatalogNotice('');
    try {
      await setDoc(doc(db, 'catalog', CATALOG_DOC_ID), {
        productName: DEFAULT_CATALOG.productName,
        priceKm: DEFAULT_CATALOG.priceKm,
        referencePriceKm: DEFAULT_CATALOG.referencePriceKm,
        shippingKm: DEFAULT_CATALOG.shippingKm,
        stock: DEFAULT_CATALOG.stock,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setCatalogNotice('Početna zaliha (4 komada / 450 KM) je aktivirana.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `catalog/${CATALOG_DOC_ID}`);
    } finally {
      setSavingCatalog(false);
    }
  };

  const handleSaveCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const priceKm = Number(priceInput);
    const referencePriceKm = Number(refPriceInput);
    const shippingKm = Number(shippingInput);
    const stock = Math.floor(Number(stockInput));

    if (!Number.isFinite(priceKm) || priceKm <= 0 || priceKm > 50000) {
      setCatalogNotice('Cijena mora biti veća od 0 KM.');
      return;
    }
    if (!Number.isFinite(referencePriceKm) || referencePriceKm < priceKm) {
      setCatalogNotice('Referentna cijena mora biti veća ili jednaka akcijskoj.');
      return;
    }
    if (!Number.isFinite(shippingKm) || shippingKm < 0 || shippingKm > 500) {
      setCatalogNotice('Trošak dostave mora biti između 0 i 500 KM.');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 1000) {
      setCatalogNotice('Zaliha mora biti cijeli broj između 0 i 1000.');
      return;
    }

    setSavingCatalog(true);
    setCatalogNotice('');
    try {
      await setDoc(doc(db, 'catalog', CATALOG_DOC_ID), {
        productName: DEFAULT_CATALOG.productName,
        priceKm,
        referencePriceKm,
        shippingKm,
        stock,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setCatalogNotice('Cijena i zaliha su uspješno sačuvani.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `catalog/${CATALOG_DOC_ID}`);
    } finally {
      setSavingCatalog(false);
    }
  };

  const applyOrderStatusChange = async (
    order: OrderRecord,
    nextStatus: OrderStatus,
    restoreStockIfCancelled: boolean
  ) => {
    if (!user) return;
    setBusyOrderId(order.id);
    setOrderNotice('');

    try {
      await runTransaction(db, async (tx) => {
        const orderRef = doc(db, 'orders', order.id);
        const catalogRef = doc(db, 'catalog', CATALOG_DOC_ID);
        const orderSnap = await tx.get(orderRef);
        const catalogSnap = await tx.get(catalogRef);

        if (!orderSnap.exists()) return;
        const currentOrder = orderSnap.data() as Omit<OrderRecord, 'id'>;
        let nextStockDeducted = currentOrder.stockDeducted;

        if (
          DEDUCTING_STATUSES.includes(nextStatus) &&
          !currentOrder.stockDeducted &&
          catalogSnap.exists()
        ) {
          const currentStock = Number(catalogSnap.data().stock ?? 0);
          if (currentStock < currentOrder.quantity) {
            throw new Error(
              `Nedovoljno zaliha za prihvatanje narudžbe (na stanju: ${currentStock}, traženo: ${currentOrder.quantity}).`
            );
          }
          tx.update(catalogRef, {
            productName: DEFAULT_CATALOG.productName,
            priceKm: Number(catalogSnap.data().priceKm),
            referencePriceKm: Number(catalogSnap.data().referencePriceKm),
            shippingKm: Number(catalogSnap.data().shippingKm),
            stock: currentStock - currentOrder.quantity,
            updatedAt: serverTimestamp(),
            updatedBy: user.uid,
          });
          nextStockDeducted = true;
        } else if (
          nextStatus === 'otkazana' &&
          currentOrder.stockDeducted &&
          restoreStockIfCancelled &&
          catalogSnap.exists()
        ) {
          const currentStock = Number(catalogSnap.data().stock ?? 0);
          tx.update(catalogRef, {
            productName: DEFAULT_CATALOG.productName,
            priceKm: Number(catalogSnap.data().priceKm),
            referencePriceKm: Number(catalogSnap.data().referencePriceKm),
            shippingKm: Number(catalogSnap.data().shippingKm),
            stock: currentStock + currentOrder.quantity,
            updatedAt: serverTimestamp(),
            updatedBy: user.uid,
          });
          nextStockDeducted = false;
        }

        const nextPaymentStatus: PaymentStatus =
          nextStatus === 'otkazana'
            ? 'otkazano'
            : nextStatus === 'isporucena'
              ? 'placeno'
              : currentOrder.paymentStatus;

        tx.update(orderRef, {
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
          stockDeducted: nextStockDeducted,
          updatedAt: serverTimestamp(),
        });
      });

      setOrderNotice(`Status narudžbe ${order.orderNumber} je ažuriran na „${ORDER_STATUS_LABELS[nextStatus]}“.`);
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('Nedovoljno zaliha')) {
        setOrderNotice(err.message);
      } else {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
      }
    } finally {
      setBusyOrderId(null);
      setRestorePromptOrder(null);
    }
  };

  const handleStatusSelect = (order: OrderRecord, nextStatus: OrderStatus) => {
    if (nextStatus === order.status) return;
    if (nextStatus === 'otkazana' && order.stockDeducted) {
      setRestorePromptOrder(order);
      return;
    }
    void applyOrderStatusChange(order, nextStatus, false);
  };

  const handlePaymentStatusChange = async (order: OrderRecord, nextPayment: PaymentStatus) => {
    setBusyOrderId(order.id);
    setOrderNotice('');
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        paymentStatus: nextPayment,
        updatedAt: serverTimestamp(),
      });
      setOrderNotice(`Evidencija plaćanja za ${order.orderNumber} je ažurirana.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSaveAdminNote = async (order: OrderRecord) => {
    const draft = (noteDrafts[order.id] ?? '').trim().slice(0, 500);
    setBusyOrderId(order.id);
    setOrderNotice('');
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        adminNote: draft,
        updatedAt: serverTimestamp(),
      });
      setOrderNotice(`Napomena za ${order.orderNumber} je sačuvana.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    setBusyOrderId(order.id);
    try {
      await deleteDoc(doc(db, 'orders', order.id));
      setConfirmDeleteId(null);
      setOrderNotice(`Narudžba ${order.orderNumber} je obrisana.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${order.id}`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const buildOrderEmailHref = (order: OrderRecord) => {
    const subject = `Potvrda narudžbe ${order.orderNumber} — KuKirin G2`;
    const body = [
      `Poštovani ${order.fullName},`,
      '',
      `Vaša narudžba ${order.orderNumber} je evidentirana.`,
      `Proizvod: KuKirin G2 × ${order.quantity}`,
      `Ukupno za naplatu pouzećem: ${formatKm(order.totalKm)}`,
      `Adresa dostave: ${order.street}, ${order.postalCode} ${order.city}`,
      `Status: ${ORDER_STATUS_LABELS[order.status]}`,
      '',
      'Uskoro ćemo vas kontaktirati radi dogovora o terminu dostave.',
    ].join('\n');
    return `mailto:${encodeURIComponent(order.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const filteredOrders =
    filter === 'sve' ? orders : orders.filter((o) => o.status === filter);
  const newCount = orders.filter((o) => o.status === 'nova').length;
  const activeRevenue = orders
    .filter((o) => o.status !== 'otkazana')
    .reduce((sum, o) => sum + o.totalKm, 0);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f5f5f4] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  if (!user || !isVerifiedAdmin) {
    return (
      <div className="min-h-screen bg-[#f5f5f4] flex flex-col">
        <header className="bg-white border-b border-zinc-200">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Nazad na prodajnu stranicu</span>
            </button>
            <span className="font-display text-sm font-bold text-zinc-950">
              KuKirin G2
            </span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-zinc-200 rounded-xl p-8">
            <Lock className="w-8 h-8 text-zinc-900 mb-4" />
            <h1 className="font-display text-2xl font-bold text-zinc-950 mb-2">
              Administracija
            </h1>
            {!user ? (
              <>
                <p className="text-sm text-zinc-600 mb-6 leading-relaxed">
                  Za pristup narudžbama, podacima kupaca i upravljanju zalihama prijavite se ovlaštenim Google nalogom.
                </p>
                {authError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mb-4">
                    {authError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="w-full py-3 px-4 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Prijavi se putem Google naloga
                </button>
              </>
            ) : (
              <>
                <p className="text-sm text-zinc-600 mb-6 leading-relaxed">
                  Prijavljeni nalog (<span className="font-mono text-zinc-900">{user.email}</span>) nema ovlaštenje za pristup administratorskom panelu.
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full py-3 px-4 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Odjavi se i promijeni nalog
                </button>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f4]">
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Prodajna stranica</span>
            </button>
            <span className="text-zinc-300" aria-hidden="true">/</span>
            <h1 className="font-display text-base font-bold text-zinc-950 truncate">
              Administracija
            </h1>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-zinc-500 font-mono">
              {user.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Odjava</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="text-xs text-zinc-500 mb-1">Ukupno narudžbi</div>
            <div className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
              {orders.length}
            </div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="text-xs text-zinc-500 mb-1">Nove (za obradu)</div>
            <div className="font-mono text-2xl font-semibold text-orange-600 tabular-nums">
              {newCount}
            </div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="text-xs text-zinc-500 mb-1">Stanje zaliha</div>
            <div className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
              {catalog ? `${catalog.stock} kom` : '—'}
            </div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="text-xs text-zinc-500 mb-1">Aktivna vrijednost</div>
            <div className="font-mono text-2xl font-semibold text-zinc-950 tabular-nums">
              {formatKm(activeRevenue)}
            </div>
          </div>
        </section>

        <section className="bg-white border border-zinc-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-950">
                Upravljanje cijenom i zalihama
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Promjene se odmah prikazuju kupcima na prodajnoj stranici.
              </p>
            </div>
            {!catalogLoading && !catalog && (
              <button
                type="button"
                onClick={handleInitializeCatalog}
                disabled={savingCatalog}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Aktiviraj početnu zalihu (4 kom / 450 KM)
              </button>
            )}
          </div>

          <form onSubmit={handleSaveCatalog} className="grid grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label htmlFor="adm-price" className="block text-xs font-medium text-zinc-600 mb-1.5">
                Akcijska cijena (KM)
              </label>
              <input
                id="adm-price"
                type="number"
                min="1"
                step="1"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <div>
              <label htmlFor="adm-ref" className="block text-xs font-medium text-zinc-600 mb-1.5">
                Referentna cijena (KM)
              </label>
              <input
                id="adm-ref"
                type="number"
                min="1"
                step="1"
                value={refPriceInput}
                onChange={(e) => setRefPriceInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <div>
              <label htmlFor="adm-ship" className="block text-xs font-medium text-zinc-600 mb-1.5">
                Dostava (KM)
              </label>
              <input
                id="adm-ship"
                type="number"
                min="0"
                step="1"
                value={shippingInput}
                onChange={(e) => setShippingInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <div>
              <label htmlFor="adm-stock" className="block text-xs font-medium text-zinc-600 mb-1.5">
                Zaliha (kom)
              </label>
              <input
                id="adm-stock"
                type="number"
                min="0"
                step="1"
                value={stockInput}
                onChange={(e) => setStockInput(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <button
              type="submit"
              disabled={savingCatalog}
              className="col-span-2 lg:col-span-1 py-2.5 px-4 bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Sačuvaj</span>
            </button>
          </form>

          {catalogNotice && (
            <p className="mt-3 text-xs font-medium text-zinc-700">{catalogNotice}</p>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-zinc-950">
              Narudžbe kupaca
            </h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
              {STATUS_FILTERS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === key
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {key === 'sve' ? 'Sve' : ORDER_STATUS_LABELS[key]}
                </button>
              ))}
            </div>
          </div>

          {orderNotice && (
            <div className="text-sm text-zinc-800 bg-white border border-zinc-300 rounded-lg px-4 py-3">
              {orderNotice}
            </div>
          )}

          {restorePromptOrder && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-sm text-amber-950">
                Narudžba <span className="font-mono font-semibold">{restorePromptOrder.orderNumber}</span> već ima skinutu zalihu ({restorePromptOrder.quantity} kom). Želite li vratiti komade na stanje prilikom otkazivanja?
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void applyOrderStatusChange(restorePromptOrder, 'otkazana', true)}
                  className="px-3 py-2 bg-zinc-950 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Otkaži i vrati zalihu
                </button>
                <button
                  type="button"
                  onClick={() => void applyOrderStatusChange(restorePromptOrder, 'otkazana', false)}
                  className="px-3 py-2 bg-white border border-amber-300 text-amber-950 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Samo otkaži
                </button>
                <button
                  type="button"
                  onClick={() => setRestorePromptOrder(null)}
                  className="px-3 py-2 text-xs text-zinc-600 hover:text-zinc-900 cursor-pointer"
                >
                  Odustani
                </button>
              </div>
            </div>
          )}

          {ordersLoading ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-400 mx-auto" />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center text-sm text-zinc-500">
              Nema narudžbi u izabranoj kategoriji.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                        <span className="font-mono font-semibold text-zinc-950 text-sm">
                          {order.orderNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ORDER_STATUS_LABELS[order.status]}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Plaćanje: Pouzećem ({PAYMENT_STATUS_LABELS[order.paymentStatus]})
                        </span>
                        {order.stockDeducted && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-zinc-700 font-medium">Zaliha skinuta</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-bold text-zinc-950">
                        {order.fullName}
                      </h3>
                      <div className="text-sm text-zinc-600">
                        {order.street}, {order.postalCode} {order.city}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-zinc-700 pt-1">
                        <a
                          href={`tel:${order.phone}`}
                          className="inline-flex items-center gap-1.5 font-mono hover:text-orange-600"
                        >
                          <Phone className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{order.phone}</span>
                        </a>
                        <a
                          href={buildOrderEmailHref(order)}
                          className="inline-flex items-center gap-1.5 hover:text-orange-600"
                        >
                          <Mail className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{order.email}</span>
                        </a>
                      </div>
                      {order.note && (
                        <p className="text-xs text-zinc-500 pt-1">
                          Napomena kupca: {order.note}
                        </p>
                      )}
                    </div>

                    <div className="lg:text-right shrink-0 space-y-1">
                      <div className="font-mono text-xl font-bold text-zinc-950 tabular-nums">
                        {formatKm(order.totalKm)}
                      </div>
                      <div className="text-xs text-zinc-500 tabular-nums">
                        {order.quantity} × {formatKm(order.unitPriceKm)}
                        {order.shippingKm > 0 ? ` + ${formatKm(order.shippingKm)} dostava` : ' · besplatna dostava'}
                      </div>
                      {order.createdAt && (
                        <div className="text-xs text-zinc-400 font-mono tabular-nums">
                          {order.createdAt.toDate().toLocaleString('sr-Latn-BA')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-3">
                      <label className="block text-xs text-zinc-500 mb-1">
                        Status narudžbe
                      </label>
                      <select
                        value={order.status}
                        disabled={busyOrderId === order.id}
                        onChange={(e) => handleStatusSelect(order, e.target.value as OrderStatus)}
                        className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-600"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-xs text-zinc-500 mb-1">
                        Evidencija plaćanja
                      </label>
                      <select
                        value={order.paymentStatus}
                        disabled={busyOrderId === order.id}
                        onChange={(e) =>
                          void handlePaymentStatusChange(order, e.target.value as PaymentStatus)
                        }
                        className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-600"
                      >
                        {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map((pst) => (
                          <option key={pst} value={pst}>
                            {PAYMENT_STATUS_LABELS[pst]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-4 flex gap-2">
                      <div className="flex-1">
                        <label className="block text-xs text-zinc-500 mb-1">
                          Interna napomena
                        </label>
                        <input
                          type="text"
                          value={noteDrafts[order.id] ?? ''}
                          maxLength={500}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          placeholder="Bilješka o pozivu ili pošiljci"
                          className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-600"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={busyOrderId === order.id}
                        onClick={() => void handleSaveAdminNote(order)}
                        className="mt-5 px-3 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-semibold rounded-lg transition-colors shrink-0 cursor-pointer"
                      >
                        Snimi
                      </button>
                    </div>

                    <div className="md:col-span-2 flex items-center md:justify-end gap-2">
                      <a
                        href={buildOrderEmailHref(order)}
                        className="px-3 py-2 text-xs font-medium text-zinc-700 border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Email kupcu
                      </a>
                      {confirmDeleteId === order.id ? (
                        <button
                          type="button"
                          onClick={() => void handleDeleteOrder(order)}
                          className="px-3 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer"
                        >
                          Potvrdi
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Obriši narudžbu ${order.orderNumber}`}
                          onClick={() => setConfirmDeleteId(order.id)}
                          className="p-2 text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  ArrowRight,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  FAQ_ITEMS,
  GALLERY_ITEMS,
  HERO_IMAGE,
  ORIGIN_HIGHLIGHTS,
  PACKAGE_ITEMS,
  TECH_SPECS,
  WARRANTY_CONDITIONS,
  WARRANTY_COVERED,
} from './data/product';
import {
  CATALOG_DOC_ID,
  CatalogProduct,
  db,
  DEFAULT_CATALOG,
  formatKm,
  testConnection,
} from './lib/firebase';

function formatStockLabel(stock: number): string {
  if (stock <= 0) return 'Trenutno rasprodato';
  if (stock === 1) return 'Samo 1 komad na stanju';
  if (stock < 5) return `Samo ${stock} komada na stanju`;
  return `${stock} komada na stanju`;
}

function Storefront() {
  const [view, setView] = useState<'store' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'store'
  );
  const [catalog, setCatalog] = useState<CatalogProduct>(DEFAULT_CATALOG);
  const [catalogExists, setCatalogExists] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [galleryFailed, setGalleryFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setView(window.location.hash === '#admin' ? 'admin' : 'store');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const catalogRef = doc(db, 'catalog', CATALOG_DOC_ID);
    const unsub = onSnapshot(
      catalogRef,
      (snap) => {
        if (snap.exists()) {
          setCatalog(snap.data() as CatalogProduct);
          setCatalogExists(true);
        } else {
          setCatalog(DEFAULT_CATALOG);
          setCatalogExists(false);
        }
      },
      (error) => {
        console.error('Nije moguće učitati stanje zaliha:', error);
      }
    );
    return unsub;
  }, []);

  const openAdmin = () => {
    window.location.hash = 'admin';
    setView('admin');
    window.scrollTo({ top: 0 });
  };

  const openStore = () => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setView('store');
    window.scrollTo({ top: 0 });
  };

  if (view === 'admin') {
    return <AdminPanel onBack={openStore} />;
  }

  const savingsKm = Math.max(0, catalog.referencePriceKm - catalog.priceKm);
  const isOutOfStock = catalog.stock <= 0;
  const activeGallery = GALLERY_ITEMS[activeGalleryIdx];
  const stockPercent = Math.min(100, Math.max(0, (catalog.stock / 4) * 100));

  return (
    <div className="min-h-screen bg-white text-zinc-950 pb-20 md:pb-0">
      {/* Top Bar Contract: exactly 3 zones (Wordmark — 4 nav links — 1 CTA) */}
      <header className="sticky top-0 z-40 bg-[#0d0f12]/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#vrh"
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            KuKirin G2
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300">
            <a href="#zasto" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Porijeklo
            </a>
            <a href="#specifikacije" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Specifikacije
            </a>
            <a href="#garancija" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Garancija
            </a>
            <a href="#pitanja" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Pitanja
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            disabled={isOutOfStock}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:bg-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed tabular-nums"
          >
            {isOutOfStock ? 'Rasprodato' : `Naruči — ${formatKm(catalog.priceKm)}`}
          </button>
        </div>
      </header>

      <main id="vrh">
        {/* HERO SECTION */}
        <section className="relative bg-[#0d0f12] text-white overflow-hidden">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-[72%_center] opacity-90"
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#0d0f12] via-[#1a1d24] to-[#2c1a12]"
              aria-hidden="true"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0d0f12] via-[#0d0f12]/88 md:via-[#0d0f12]/72 to-[#0d0f12]/25"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0d0f12] via-transparent to-[#0d0f12]/30 md:hidden"
            aria-hidden="true"
          />

          <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28 lg:py-32">
            <div className="max-w-xl">
              <p className="text-xs sm:text-sm font-medium text-orange-400 tracking-wide mb-4">
                Posebna ponuda · Njemački uvoz · Nekorišteno
              </p>

              <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[1.03] tracking-tight text-white text-balance">
                KuKirin G2
              </h1>

              <p className="mt-4 text-lg sm:text-xl text-zinc-200 font-medium leading-snug">
                Njemački kvalitet. Nevjerovatna cijena.
              </p>

              <div className="mt-8 pb-7 border-b border-white/15">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-zinc-400">
                  <span>
                    Referentna cijena:{' '}
                    <span className="line-through font-mono tabular-nums">
                      {formatKm(catalog.referencePriceKm)}
                    </span>
                  </span>
                  {savingsKm > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-orange-400 font-medium tabular-nums">
                        Ušteda: {formatKm(savingsKm)}
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-2 font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-white tabular-nums">
                  {formatKm(catalog.priceKm)}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-200">
                  <span className="font-semibold text-orange-400 tabular-nums">
                    {formatStockLabel(catalog.stock)}
                  </span>
                  <span className="text-zinc-500" aria-hidden="true">·</span>
                  <span>2 godine garancije</span>
                  <span className="text-zinc-500" aria-hidden="true">·</span>
                  <span>Plaćanje pouzećem</span>
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  disabled={isOutOfStock}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-orange-600 hover:bg-orange-700 disabled:bg-zinc-700 text-white font-display text-base font-bold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed tabular-nums"
                >
                  <span>
                    {isOutOfStock
                      ? 'Trenutno rasprodato'
                      : `Naruči sada — ${formatKm(catalog.priceKm)}`}
                  </span>
                  {!isOutOfStock && <ArrowRight className="w-4 h-4" />}
                </button>
                <p className="mt-3 text-xs sm:text-sm text-zinc-400">
                  Jednostavna narudžba. Sigurna kupovina. Dostava na adresu.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION — ZAŠTO JE CIJENA SAMO 450 KM? */}
        <section id="zasto" className="bg-[#f5f5f4] py-20 sm:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-zinc-500 mb-3">
                Porijeklo ponude · Transparentan uvoz
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 text-balance">
                Kako je moguće da KuKirin G2 košta samo {formatKm(catalog.priceKm)}?
              </h2>
              <div className="mt-6 space-y-4 text-base text-zinc-700 leading-relaxed max-w-2xl">
                <p>
                  Trotineti su nabavljeni iz Njemačke od kupaca koji su ih vratili zbog pogrešne kupovine ili su ih zamijenili za snažnije modele.
                </p>
                <p>
                  Zahvaljujući takvoj nabavci, u mogućnosti smo ponuditi nekorištene primjerke po cijeni koja je znatno niža od uobičajene maloprodajne cijene.
                </p>
                <p>
                  Svaki primjerak prolazi pregled i provjeru ispravnosti prije prodaje — bez utvrđenih oštećenja i nedostataka.
                </p>
              </div>
            </div>

            <div className="mt-14 pt-10 border-t border-zinc-300 grid grid-cols-1 md:grid-cols-3 gap-10">
              {ORIGIN_HIGHLIGHTS.map((item) => (
                <div key={item.number}>
                  <div className="font-mono text-xs text-orange-600 font-semibold mb-2">
                    {item.number}
                  </div>
                  <h3 className="font-display text-xl font-bold text-zinc-950 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION — GALERIJA I SPECIFIKACIJE */}
        <section id="specifikacije" className="bg-white py-20 sm:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-zinc-500 mb-3">
                  Galerija i tehnički podaci
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 text-balance">
                  Detalji izrade i fabričke specifikacije
                </h2>
              </div>
              <p className="text-sm text-zinc-600 max-w-sm">
                Odaberite prikaz detalja motora, vješanja, upravljača ili sklopljene konstrukcije.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Interactive Gallery */}
              <div className="lg:col-span-7 space-y-4">
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-100 relative">
                  {!galleryFailed[activeGallery.id] ? (
                    <img
                      src={activeGallery.src}
                      alt={activeGallery.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setGalleryFailed((prev) => ({ ...prev, [activeGallery.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-300 text-sm px-6 text-center">
                      {activeGallery.title}
                    </div>
                  )}
                </div>

                <div className="pt-1 pb-2 border-b border-zinc-200">
                  <div className="text-xs text-zinc-500 mb-1">{activeGallery.subtitle}</div>
                  <h3 className="font-display text-lg font-bold text-zinc-950">
                    {activeGallery.title}
                  </h3>
                  <p className="text-sm text-zinc-600 mt-1 leading-relaxed">
                    {activeGallery.description}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {GALLERY_ITEMS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveGalleryIdx(idx)}
                      className={`group text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        idx === activeGalleryIdx
                          ? 'border-orange-600 ring-1 ring-orange-600'
                          : 'border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-zinc-100 overflow-hidden">
                        {!galleryFailed[item.id] && (
                          <img
                            src={item.src}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Technical Spec Ledger */}
              <div className="lg:col-span-5">
                <h3 className="font-display text-xl font-bold text-zinc-950 pb-4 border-b border-zinc-950">
                  Specifikacije KuKirin G2
                </h3>
                <dl className="divide-y divide-zinc-200">
                  {TECH_SPECS.map((spec) => (
                    <div
                      key={spec.label}
                      className="py-3.5 flex items-baseline justify-between gap-4"
                    >
                      <div>
                        <dt className="text-sm font-medium text-zinc-900">{spec.label}</dt>
                        {spec.detail && (
                          <dd className="text-xs text-zinc-500 mt-0.5">{spec.detail}</dd>
                        )}
                      </div>
                      <span className="font-mono text-sm font-semibold text-zinc-950 text-right tabular-nums shrink-0">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </dl>

                <div className="mt-8 pt-6 border-t border-zinc-200 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-zinc-500">Akcijska cijena</div>
                    <div className="font-mono text-2xl font-bold text-zinc-950 tabular-nums">
                      {formatKm(catalog.priceKm)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    disabled={isOutOfStock}
                    className="px-6 py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-zinc-300 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isOutOfStock ? 'Rasprodato' : 'Naruči odmah'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION — GARANCIJA */}
        <section id="garancija" className="bg-[#f5f5f4] py-20 sm:py-24 border-t border-zinc-200">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <ShieldCheck className="w-16 h-16 text-orange-600 mb-6" strokeWidth={1.6} />
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 text-balance">
                  2 godine garancije — vozi bez brige
                </h2>
                <p className="mt-4 text-base text-zinc-700 leading-relaxed">
                  Svaki isporučeni primjerak dolazi uz dvogodišnju garanciju sa jasno definisanim obuhvatom i uslovima ostvarivanja.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-10">
                <div>
                  <h3 className="font-display text-base font-bold text-zinc-950 pb-3 border-b border-zinc-300 mb-4">
                    Šta obuhvata garancija
                  </h3>
                  <ul className="space-y-3 text-sm text-zinc-700 leading-relaxed">
                    {WARRANTY_COVERED.map((item) => (
                      <li key={item} className="pb-3 border-b border-zinc-200/80 last:border-b-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-zinc-950 pb-3 border-b border-zinc-300 mb-4">
                    Uslovi i način prijave
                  </h3>
                  <ul className="space-y-3 text-sm text-zinc-700 leading-relaxed">
                    {WARRANTY_CONDITIONS.map((item) => (
                      <li key={item} className="pb-3 border-b border-zinc-200/80 last:border-b-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION — ŠTA DOBIJATE? */}
        <section className="bg-white py-20 sm:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-3">
                  Sadržaj isporuke
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
                  Šta dobijate za {formatKm(catalog.priceKm)}?
                </h2>
              </div>
              <div className="text-sm text-zinc-600 tabular-nums">
                Dostava:{' '}
                <span className="font-semibold text-zinc-950">
                  {catalog.shippingKm === 0 ? 'Besplatna' : formatKm(catalog.shippingKm)}
                </span>
                <span className="mx-2 text-zinc-300">·</span>
                Plaćanje pouzećem
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
              {PACKAGE_ITEMS.map((item, idx) => (
                <div key={item.title} className="py-8 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                  <div className="font-mono text-xs text-zinc-400 mb-3">
                    0{idx + 1}
                  </div>
                  <h3 className="font-display text-lg font-bold text-zinc-950 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION — OGRANIČENA KOLIČINA */}
        <section className="bg-[#0d0f12] text-white py-20 sm:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-orange-400 mb-3">
                  Stvarno stanje zaliha iz baze podataka
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
                  Ovakva prilika se ne pojavljuje svaki dan!
                </h2>
                <p className="mt-4 text-base text-zinc-300 leading-relaxed max-w-xl">
                  Zbog specifičnog načina nabavke, raspolažemo ograničenom količinom primjeraka. Kada se trenutna zaliha rasproda, ne možemo garantovati da ćemo ponovo imati istu ponudu.
                </p>
              </div>

              <div className="lg:col-span-5 lg:pl-8 lg:border-l lg:border-white/15 space-y-6">
                <div>
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <span className="text-sm text-zinc-400">Dostupno odmah</span>
                    <span className="font-mono text-2xl font-bold text-orange-400 tabular-nums">
                      {catalog.stock} kom
                    </span>
                  </div>
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-600 transition-all duration-300"
                      style={{ width: `${stockPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-baseline justify-between text-sm text-zinc-300">
                  <span>
                    Stara cijena:{' '}
                    <span className="line-through font-mono text-zinc-500 tabular-nums">
                      {formatKm(catalog.referencePriceKm)}
                    </span>
                  </span>
                  <span className="font-display text-2xl font-extrabold text-white tabular-nums">
                    {formatKm(catalog.priceKm)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  disabled={isOutOfStock}
                  className="w-full py-4 px-6 bg-orange-600 hover:bg-orange-700 disabled:bg-zinc-700 text-white font-display text-base font-bold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {isOutOfStock
                    ? 'Trenutno rasprodato'
                    : `Naruči sada — ${formatKm(catalog.priceKm)}`}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION — ČESTA PITANJA */}
        <section id="pitanja" className="bg-white py-20 sm:py-24">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-950 mb-10">
              Česta pitanja
            </h2>
            <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-display text-base font-semibold text-zinc-950">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-zinc-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm text-zinc-600 leading-relaxed max-w-2xl">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#f5f5f4] border-t border-zinc-200 py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-zinc-600">
          <div>
            <span className="font-display font-bold text-zinc-950">KuKirin G2</span>
            <span className="mx-2 text-zinc-300">·</span>
            <span>Bosna i Hercegovina · Plaćanje pouzećem</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#garancija" className="hover:text-zinc-950 transition-colors">
              Garancija
            </a>
            <a href="#pitanja" className="hover:text-zinc-950 transition-colors">
              Pitanja
            </a>
            <button
              type="button"
              onClick={openAdmin}
              className="hover:text-zinc-950 transition-colors cursor-pointer"
            >
              Administracija
            </button>
          </div>
        </div>
      </footer>

      {/* Compact mobile sticky bar (<= 15% mobile viewport height) */}
      <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-[#0d0f12] border-t border-white/10 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-lg font-extrabold text-white leading-tight tabular-nums">
            {formatKm(catalog.priceKm)}
          </div>
          <div className="text-[11px] text-orange-400 truncate tabular-nums">
            {formatStockLabel(catalog.stock)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCheckoutOpen(true)}
          disabled={isOutOfStock}
          className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 disabled:bg-zinc-700 text-white text-sm font-bold rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          {isOutOfStock ? 'Rasprodato' : 'Naruči sada'}
        </button>
      </div>

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        catalog={catalog}
        catalogExists={catalogExists}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Storefront />
    </ErrorBoundary>
  );
}

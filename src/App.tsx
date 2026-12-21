import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Menu,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  AnimatedCounter,
  AnimatedScaleBar,
  EASE_PREMIUM,
  InteractiveHotspotImage,
  ParallaxImage,
  Reveal,
  ScrollProgressBar,
  TextMaskReveal,
  useIsMobile,
} from './components/MotionPrimitives';
import {
  COCKPIT_HOTSPOTS,
  FAQ_ITEMS,
  INTRO_STATS,
  MOTOR_HOTSPOTS,
  NIGHT_HOTSPOTS,
  ORIGIN_HIGHLIGHTS,
  PACKAGE_ITEMS,
  STORY_IMAGES,
  TECH_SPECS,
  WARRANTY_CONDITIONS,
  WARRANTY_COVERED,
} from './data/product';
import { formatKm, PRODUCT_OFFER } from './lib/order';

const MOBILE_NAV_LINKS = [
  { href: '#uvod', label: 'Uvod' },
  { href: '#performanse', label: 'Motor i performanse' },
  { href: '#amortizovanje', label: 'Amortizovanje' },
  { href: '#baterija', label: 'Baterija i domet' },
  { href: '#osvjetljenje', label: 'Ekran i rasvjeta' },
  { href: '#dizajn', label: 'Dizajn i konstrukcija' },
  { href: '#specifikacije', label: 'Specifikacije' },
  { href: '#garancija', label: 'Porijeklo i garancija' },
  { href: '#pitanja', label: 'Česta pitanja' },
] as const;

function Storefront() {
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [finalImgFailed, setFinalImgFailed] = useState(false);
  const [constructionMode, setConstructionMode] = useState<'unfolded' | 'folded'>('unfolded');
  const [showStickyCta, setShowStickyCta] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const finalSectionRef = useRef<HTMLElement>(null);
  const heroVisibleRef = useRef(true);
  const finalVisibleRef = useRef(false);

  const disableHeroParallax = Boolean(prefersReduced || isMobile);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(
    heroScrollProgress,
    [0, 1],
    disableHeroParallax ? ['0%', '0%'] : ['0%', '12%']
  );
  const heroBgScale = useTransform(
    heroScrollProgress,
    [0, 1],
    disableHeroParallax ? [1, 1] : [1, 1.05]
  );

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!isMobile && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [isMobile, mobileMenuOpen]);

  useEffect(() => {
    const heroEl = heroSectionRef.current;
    const finalEl = finalSectionRef.current;
    if (!heroEl || !finalEl) return;

    const updateVisibility = () => {
      setShowStickyCta(!heroVisibleRef.current && !finalVisibleRef.current);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroEl) {
            heroVisibleRef.current = entry.isIntersecting;
          } else if (entry.target === finalEl) {
            finalVisibleRef.current = entry.isIntersecting;
          }
        }
        updateVisibility();
      },
      { threshold: 0.1 }
    );

    observer.observe(heroEl);
    observer.observe(finalEl);
    return () => observer.disconnect();
  }, []);

  const handleOpenCheckout = () => {
    setMobileMenuOpen(false);
    setCheckoutOpen(true);
  };

  const savingsKm = Math.max(0, PRODUCT_OFFER.referencePriceKm - PRODUCT_OFFER.priceKm);

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-white pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0 overflow-x-clip">
      {/* ============================================================
          TOP BAR — Compact mobile with hamburger menu, 3-zone desktop
      ============================================================ */}
      <header className="sticky top-0 z-40 bg-[#0a0b0d]/92 backdrop-blur-md border-b border-white/10 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 md:gap-8">
          <a
            href="#vrh"
            onClick={() => setMobileMenuOpen(false)}
            className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            KuKirin G2
          </a>

          <nav className="hidden md:flex items-center gap-7 lg:gap-8 text-sm font-medium text-zinc-300">
            <a href="#performanse" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Performanse
            </a>
            <a href="#dizajn" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Dizajn
            </a>
            <a href="#specifikacije" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Specifikacije
            </a>
            <a href="#garancija" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Garancija
            </a>
          </nav>

          {/* Desktop primary CTA */}
          <button
            type="button"
            onClick={handleOpenCheckout}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            {`Naruči — ${formatKm(PRODUCT_OFFER.priceKm)}`}
          </button>

          {/* Mobile compact hamburger menu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Zatvori navigaciju' : 'Otvori navigaciju'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden w-11 h-11 -mr-2 inline-flex items-center justify-center rounded-md text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <ScrollProgressBar className="absolute bottom-0 left-0 right-0" />

        {/* Mobile slide-down navigation drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobilna navigacija"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: EASE_PREMIUM }}
              className="md:hidden overflow-hidden bg-[#0a0b0d] border-b border-white/15"
            >
              <div className="px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-h-[calc(100dvh-4rem)] overflow-y-auto">
                <ul className="divide-y divide-white/10">
                  {MOBILE_NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between py-3.5 text-[15px] font-medium text-zinc-200 hover:text-orange-400 active:text-orange-400 transition-colors min-h-[48px]"
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="w-4 h-4 text-zinc-600 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
                  <div className="flex items-baseline justify-between text-xs text-zinc-400">
                    <span className="text-orange-400 font-medium">
                      2 godine garancije · Pouzećem
                    </span>
                    <span className="line-through font-mono tabular-nums">
                      {formatKm(PRODUCT_OFFER.referencePriceKm)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenCheckout}
                    className="w-full min-h-[48px] py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white font-display text-sm font-bold rounded-md transition-colors cursor-pointer tabular-nums"
                  >
                    {`NARUČI SADA — ${formatKm(PRODUCT_OFFER.priceKm)}`}
                  </button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="vrh">
        {/* ============================================================
            SECTION 1 — HERO (Mobile: unobstructed image first; Desktop: full-bleed)
        ============================================================ */}
        <section
          ref={heroSectionRef}
          className="relative bg-[#0a0b0d] overflow-hidden md:min-h-[calc(100svh-4rem)] md:flex md:items-center"
        >
          {/* Mobile unobstructed scooter image */}
          <div className="relative md:hidden w-full aspect-[16/10] max-h-[42svh] overflow-hidden bg-[#0a0b0d]">
            {!heroImgFailed ? (
              <img
                src={STORY_IMAGES.hero.src}
                alt={STORY_IMAGES.hero.alt}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover object-[80%_center]"
              />
            ) : (
              <div
                className="w-full h-full bg-gradient-to-br from-[#0a0b0d] via-[#171a20] to-[#2d1a10]"
                aria-hidden="true"
              />
            )}
            <div
              className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0a0b0d] to-transparent"
              aria-hidden="true"
            />
          </div>

          {/* Desktop/Tablet full-bleed background */}
          {!heroImgFailed ? (
            <motion.div
              style={{ y: heroBgY, scale: heroBgScale }}
              className="hidden md:block absolute inset-0 will-change-transform"
            >
              <img
                src={STORY_IMAGES.hero.src}
                alt={STORY_IMAGES.hero.alt}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover object-[76%_center] lg:object-[70%_center]"
              />
            </motion.div>
          ) : (
            <div
              className="hidden md:block absolute inset-0 bg-gradient-to-br from-[#0a0b0d] via-[#171a20] to-[#2d1a10]"
              aria-hidden="true"
            />
          )}

          <div
            className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0a0b0d] via-[#0a0b0d]/78 lg:via-[#0a0b0d]/60 to-[#0a0b0d]/10"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10 sm:pt-4 sm:pb-14 md:py-20 lg:py-24">
            <div className="max-w-xl">
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 8 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_PREMIUM }}
                className="text-xs sm:text-sm font-medium text-orange-400 tracking-wide mb-2 md:mb-4"
              >
                Njemački uvoz · Nekorišteno · Posebna ponuda
              </motion.p>

              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 10 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.06, ease: EASE_PREMIUM }}
                className="font-display text-[clamp(2.1rem,8.5vw,5rem)] font-extrabold leading-[0.98] tracking-tight text-white text-balance"
              >
                KuKirin G2
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 8 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12, ease: EASE_PREMIUM }}
                className="mt-2.5 md:mt-4 text-[15px] sm:text-lg md:text-2xl text-zinc-200 font-medium leading-snug max-w-md text-balance"
              >
                Snaga grada i sloboda otvorenog puta — po cijeni koja se ne ponavlja.
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 8 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18, ease: EASE_PREMIUM }}
                className="mt-5 md:mt-8 pb-5 md:pb-7 border-b border-white/15"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs sm:text-sm text-zinc-400">
                  <span>
                    Redovna cijena:{' '}
                    <span className="line-through font-mono tabular-nums">
                      {formatKm(PRODUCT_OFFER.referencePriceKm)}
                    </span>
                  </span>
                  {savingsKm > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-orange-400 font-medium tabular-nums">
                        Ušteda {formatKm(savingsKm)}
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-1.5 font-display text-[clamp(2.5rem,11vw,4rem)] font-extrabold leading-none tracking-tight text-white tabular-nums">
                  {formatKm(PRODUCT_OFFER.priceKm)}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-zinc-200">
                  <span className="font-semibold text-orange-400">
                    2 godine garancije
                  </span>
                  <span className="text-zinc-600" aria-hidden="true">·</span>
                  <span>Plaćanje pouzećem</span>
                  <span className="text-zinc-600" aria-hidden="true">·</span>
                  <span>Besplatna dostava u BiH</span>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 8 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24, ease: EASE_PREMIUM }}
                className="mt-5 md:mt-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
              >
                <button
                  type="button"
                  onClick={handleOpenCheckout}
                  className="w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3.5 sm:py-4 bg-orange-600 hover:bg-orange-700 active:scale-[0.99] text-white font-display text-sm sm:text-base font-bold rounded-md transition-all cursor-pointer tabular-nums"
                >
                  <span>{`Naruči sada — ${formatKm(PRODUCT_OFFER.priceKm)}`}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <a
                  href="#uvod"
                  className="hidden sm:inline-flex items-center justify-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors py-2 px-2"
                >
                  <span>Istraži model</span>
                  <ChevronDown className="w-4 h-4" />
                </a>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 2 — UVOD U PROIZVOD
        ============================================================ */}
        <section id="uvod" className="bg-[#0a0b0d]">
          <div className="md:hidden relative w-full aspect-[16/10] overflow-hidden bg-[#0a0b0d]">
            <ParallaxImage
              src={STORY_IMAGES.introLifestyle.src}
              alt={STORY_IMAGES.introLifestyle.alt}
              className="w-full h-full"
              imgClassName="object-cover object-center"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0a0b0d] to-transparent"
              aria-hidden="true"
            />
          </div>
          <div className="md:hidden px-4 pt-3 pb-10">
            <p className="text-xs font-medium text-orange-400 tracking-wide mb-2.5">
              Dizajniran za grad i neravne puteve
            </p>
            <h2 className="font-display text-[clamp(1.7rem,7vw,2.25rem)] font-extrabold leading-[1.08] tracking-tight text-white text-balance">
              Stvoren za svakodnevnu vožnju bez kompromisa.
            </h2>
            <p className="mt-3.5 text-[15px] text-zinc-300 leading-relaxed">
              Masivni aluminijumski okvir, široke gume od 10 inča i dvostruko vješanje spajaju sigurnost na gradskom asfaltu sa pouzdanošću na lošijim dionicama.
            </p>
          </div>

          <div className="hidden md:flex group relative w-full min-h-[70vh] lg:min-h-[86vh] items-end overflow-hidden">
            <ParallaxImage
              src={STORY_IMAGES.introLifestyle.src}
              alt={STORY_IMAGES.introLifestyle.alt}
              className="absolute inset-0"
              imgClassName="object-cover object-center"
              offsetPx={44}
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0a0b0d] via-[#0a0b0d]/35 to-[#0a0b0d]/20"
              aria-hidden="true"
            />
            <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 pb-16 lg:pb-24 pt-32">
              <div className="max-w-3xl">
                <Reveal>
                  <p className="text-sm font-medium text-orange-400 tracking-wide mb-4">
                    Dizajniran za grad i neravne puteve
                  </p>
                </Reveal>
                <TextMaskReveal delay={0.05}>
                  <h2 className="font-display text-[clamp(2.25rem,4.6vw,4rem)] font-extrabold leading-[1.04] tracking-tight text-white text-balance">
                    Stvoren za svakodnevnu vožnju bez kompromisa.
                  </h2>
                </TextMaskReveal>
                <Reveal delay={0.14}>
                  <p className="mt-5 text-base lg:text-lg text-zinc-200 max-w-2xl leading-relaxed">
                    Masivni aluminijumski okvir, široke gume od 10 inča i dvostruko vješanje spajaju sigurnost na gradskom asfaltu sa pouzdanošću na lošijim dionicama.
                  </p>
                </Reveal>
              </div>
            </div>
          </div>

          <div className="border-t border-b border-white/10 bg-[#0a0b0d]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-16 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-12">
              {INTRO_STATS.map((stat, idx) => (
                <Reveal key={stat.label} delay={idx * 0.06} className="space-y-1">
                  <div className="font-display text-[clamp(1.75rem,6vw,3rem)] font-extrabold text-white tracking-tight leading-tight">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs sm:text-sm text-zinc-400">{stat.label}</div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 3 — MOTOR I PERFORMANSE
        ============================================================ */}
        <section id="performanse" className="bg-[#050608] text-white py-14 sm:py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12 lg:mb-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-12 items-end">
              <div className="lg:col-span-7">
                <Reveal>
                  <p className="text-xs sm:text-sm font-medium text-orange-400 mb-2.5 sm:mb-3">
                    Motor i performanse
                  </p>
                </Reveal>
                <TextMaskReveal>
                  <h2 className="font-display text-[clamp(1.7rem,6.4vw,3.5rem)] font-extrabold leading-[1.06] tracking-tight text-white text-balance">
                    800 W snage direktno na zadnjem točku.
                  </h2>
                </TextMaskReveal>
              </div>
              <Reveal delay={0.1} className="lg:col-span-5">
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  Motor bez četkica obezbjeđuje mirno, ali odlučno ubrzanje do 45 km/h. Prednje i zadnje disk kočnice u kombinaciji sa 10-inčnim gumama daju potpunu kontrolu pri svakom zaustavljanju.
                </p>
                <p className="mt-2.5 text-xs text-zinc-500">
                  Dodirnite oznake (+) na fotografiji za detalje komponenti.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="w-full max-w-[1680px] mx-auto">
            <InteractiveHotspotImage
              src={STORY_IMAGES.motorWheel.src}
              alt={STORY_IMAGES.motorWheel.alt}
              hotspots={MOTOR_HOTSPOTS}
              className="w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[82vh]"
              imgClassName="object-cover object-center"
              hoverCaption="Zadnji pogon 800 W · Perforirani disk · 10″ tubeless guma"
              theme="dark"
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8 pt-7 sm:pt-8 border-t border-white/10">
              <Reveal delay={0}>
                <div className="font-mono text-2xl sm:text-4xl font-semibold text-orange-400">
                  <AnimatedCounter value={800} suffix=" W" />
                </div>
                <h3 className="mt-1.5 font-display text-base sm:text-lg font-bold text-white">
                  Motor bez četkica
                </h3>
                <p className="mt-1 text-sm text-zinc-400 leading-relaxed">
                  Smješten u zadnjem točku za snažan start, stabilniju vožnju i minimalno održavanje.
                </p>
              </Reveal>
              <Reveal delay={0.08}>
                <div className="font-mono text-2xl sm:text-4xl font-semibold text-white">
                  <AnimatedCounter value={45} prefix="do " suffix=" km/h" />
                </div>
                <h3 className="mt-1.5 font-display text-base sm:text-lg font-bold text-white">
                  Maksimalna brzina
                </h3>
                <p className="mt-1 text-sm text-zinc-400 leading-relaxed">
                  Brzina zavisi od izabranog režima vožnje, težine vozača i konfiguracije terena.
                </p>
              </Reveal>
              <Reveal delay={0.16}>
                <div className="font-mono text-2xl sm:text-4xl font-semibold text-white">
                  <AnimatedCounter value={2} suffix="× disk" />
                </div>
                <h3 className="mt-1.5 font-display text-base sm:text-lg font-bold text-white">
                  Dvostruko kočenje
                </h3>
                <p className="mt-1 text-sm text-zinc-400 leading-relaxed">
                  Prednje i zadnje mehaničke disk kočnice obezbjeđuju predvidiv i siguran zaustavni put.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 4 — AMORTIZOVANJE I UDOBNOST
        ============================================================ */}
        <section id="amortizovanje" className="bg-[#f3f4f6] text-zinc-950 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="group lg:col-span-7 relative w-full aspect-[4/3] lg:aspect-auto lg:min-h-[76vh] overflow-hidden bg-zinc-200">
              <ParallaxImage
                src={STORY_IMAGES.suspension.src}
                alt={STORY_IMAGES.suspension.alt}
                className="absolute inset-0"
                imgClassName="object-cover object-center"
                fallbackClassName="bg-zinc-200"
                fallbackLabel="Amortizovanje KuKirin G2"
                offsetPx={34}
              />
            </div>

            <div className="lg:col-span-5 flex items-center px-4 sm:px-8 lg:px-14 xl:px-16 py-11 sm:py-16 lg:py-24">
              <div className="max-w-md space-y-5 sm:space-y-6">
                <Reveal>
                  <p className="text-xs sm:text-sm font-medium text-orange-600">
                    Amortizovanje i udobnost
                  </p>
                </Reveal>
                <TextMaskReveal>
                  <h2 className="font-display text-[clamp(1.65rem,5.5vw,3rem)] font-extrabold leading-[1.08] tracking-tight text-zinc-950 text-balance">
                    Miran volan i kad asfalt nestane.
                  </h2>
                </TextMaskReveal>
                <Reveal delay={0.08}>
                  <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed">
                    Dvostruki sistem opružnih amortizera na prednjoj i zadnjoj osovini efikasno upija udarce od ivičnjaka, šahtova i kaldrme. Ojačana viljuška i čvrst preklopni mehanizam drže konstrukciju utegnutom bez nepotrebnih vibracija u rukama.
                  </p>
                </Reveal>

                <Reveal delay={0.14}>
                  <dl className="pt-5 border-t border-zinc-300 space-y-3.5">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-sm text-zinc-600">Sistem vješanja</dt>
                      <dd className="font-mono text-sm font-semibold text-zinc-950">
                        Prednje i zadnje
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-sm text-zinc-600">Dimenzija točkova</dt>
                      <dd className="font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                        10" tubeless
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-sm text-zinc-600">Nosivost okvira</dt>
                      <dd className="font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                        120 kg
                      </dd>
                    </div>
                  </dl>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 5 — BATERIJA I DOMET
        ============================================================ */}
        <section id="baterija" className="group relative bg-[#0a0b0d] text-white overflow-hidden md:min-h-[76vh] lg:min-h-[84vh] md:flex md:items-center">
          <div className="md:hidden relative w-full aspect-[16/10] overflow-hidden bg-[#0a0b0d]">
            <ParallaxImage
              src={STORY_IMAGES.batteryDeck.src}
              alt={STORY_IMAGES.batteryDeck.alt}
              className="w-full h-full"
              imgClassName="object-cover object-[76%_center]"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0a0b0d] to-transparent"
              aria-hidden="true"
            />
          </div>

          <div className="hidden md:block absolute inset-0">
            <ParallaxImage
              src={STORY_IMAGES.batteryDeck.src}
              alt={STORY_IMAGES.batteryDeck.alt}
              className="absolute inset-0"
              imgClassName="object-cover object-[76%_center] lg:object-[72%_center]"
              offsetPx={38}
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0a0b0d] via-[#0a0b0d]/85 lg:via-[#0a0b0d]/65 to-[#0a0b0d]/15"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-14 md:py-20 lg:py-28">
            <div className="max-w-lg">
              <Reveal>
                <p className="text-xs sm:text-sm font-medium text-orange-400 mb-2.5 sm:mb-3">
                  Baterija i domet
                </p>
              </Reveal>
              <TextMaskReveal>
                <h2 className="font-display text-[clamp(1.7rem,6vw,3.5rem)] font-extrabold leading-[1.06] tracking-tight text-white text-balance">
                  Energija za duge gradske rute bez stalnog punjenja.
                </h2>
              </TextMaskReveal>
              <Reveal delay={0.1}>
                <p className="mt-4 text-[15px] sm:text-base text-zinc-300 leading-relaxed">
                  Litijum-jonska baterija kapaciteta 48 V / 15 Ah smještena je nisko u ojačanom aluminijumskom gazištu, što snižava težište trotineta i omogućava deklarisani domet do 55 km sa jednim punjenjem.
                </p>
              </Reveal>

              <div className="mt-8 grid grid-cols-3 gap-4 sm:gap-6 pb-6 sm:pb-8 border-b border-white/15">
                <Reveal delay={0.06}>
                  <div className="font-display text-[clamp(1.45rem,5.5vw,2.5rem)] font-extrabold text-white leading-tight">
                    <AnimatedCounter value={48} suffix=" V" />
                  </div>
                  <div className="mt-1 text-[11px] sm:text-xs text-zinc-400">Napon</div>
                </Reveal>
                <Reveal delay={0.12}>
                  <div className="font-display text-[clamp(1.45rem,5.5vw,2.5rem)] font-extrabold text-white leading-tight">
                    <AnimatedCounter value={15} suffix=" Ah" />
                  </div>
                  <div className="mt-1 text-[11px] sm:text-xs text-zinc-400">Kapacitet</div>
                </Reveal>
                <Reveal delay={0.18}>
                  <div className="font-display text-[clamp(1.45rem,5.5vw,2.5rem)] font-extrabold text-orange-400 leading-tight">
                    <AnimatedCounter value={55} suffix=" km" />
                  </div>
                  <div className="mt-1 text-[11px] sm:text-xs text-zinc-400">Domet</div>
                </Reveal>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2 text-xs text-zinc-300 mb-2">
                    <span>Deklarisani domet (zavisno od terena)</span>
                    <span className="font-mono font-semibold text-white tabular-nums shrink-0">do 55 km</span>
                  </div>
                  <AnimatedScaleBar fraction={0.92} className="h-1.5 bg-white/10" barClassName="bg-orange-600" />
                </div>
                <div>
                  <div className="flex items-baseline justify-between gap-2 text-xs text-zinc-300 mb-2">
                    <span>Energetski kapacitet (48 V × 15 Ah)</span>
                    <span className="font-mono font-semibold text-white tabular-nums shrink-0">720 Wh</span>
                  </div>
                  <AnimatedScaleBar fraction={0.78} className="h-1.5 bg-white/10" barClassName="bg-white/80" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 6 — EKRAN I OSVJETLJENJE
        ============================================================ */}
        <section id="osvjetljenje" className="bg-[#050608] text-white py-14 sm:py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-9 sm:mb-12">
            <div className="max-w-3xl">
              <Reveal>
                <p className="text-xs sm:text-sm font-medium text-orange-400 mb-2.5 sm:mb-3">
                  Kontrolna tabla i rasvjeta
                </p>
              </Reveal>
              <TextMaskReveal>
                <h2 className="font-display text-[clamp(1.7rem,6vw,3.5rem)] font-extrabold leading-[1.06] tracking-tight text-white text-balance">
                  Sve informacije jednim pogledom. Potpuna vidljivost noću.
                </h2>
              </TextMaskReveal>
              <Reveal delay={0.1}>
                <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                  Centralni digitalni ekran jasno prikazuje brzinu, režim rada, bateriju i pređenu kilometražu, dok LED sistem osvjetljenja čini vožnju sigurnom i poslije zalaska sunca.
                </p>
              </Reveal>
            </div>
          </div>

          <div className="space-y-6 sm:space-y-10 lg:space-y-12 max-w-[1680px] mx-auto">
            <InteractiveHotspotImage
              src={STORY_IMAGES.cockpit.src}
              alt={STORY_IMAGES.cockpit.alt}
              hotspots={COCKPIT_HOTSPOTS}
              className="w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[78vh]"
              imgClassName="object-cover object-center"
              hoverCaption="Digitalni ekran · Ručice kočnica · Integrisani prednji LED far"
              theme="dark"
            />

            <div>
              <InteractiveHotspotImage
                src={STORY_IMAGES.nightLighting.src}
                alt={STORY_IMAGES.nightLighting.alt}
                hotspots={NIGHT_HOTSPOTS}
                className="w-full aspect-[16/9] lg:max-h-[78vh]"
                imgClassName="object-cover object-center"
                hoverCaption="Večernja vidljivost · Snažan bijeli LED snop i crveno stop svjetlo"
                theme="dark"
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-zinc-400">
                <span>Prednji LED far za siguran pregled puta u sumrak i noću</span>
                <span className="hidden sm:inline text-zinc-700" aria-hidden="true">·</span>
                <span>Zadnje crveno stop svjetlo za vidljivost u saobraćaju</span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 7 — DIZAJN I KONSTRUKCIJA
        ============================================================ */}
        <section id="dizajn" className="bg-[#e8ecef] text-zinc-950 py-14 sm:py-20 lg:py-28 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
              <div className="max-w-2xl">
                <Reveal>
                  <p className="text-xs sm:text-sm font-medium text-orange-600 mb-2.5 sm:mb-3">
                    Dizajn i konstrukcija
                  </p>
                </Reveal>
                <TextMaskReveal>
                  <h2 className="font-display text-[clamp(1.7rem,5.8vw,3.4rem)] font-extrabold leading-[1.06] tracking-tight text-zinc-950 text-balance">
                    Čvrst u vožnji. Kompaktan kad staneš.
                  </h2>
                </TextMaskReveal>
              </div>

              <div
                className="inline-flex items-center p-1 bg-zinc-950/10 rounded-lg self-start lg:self-end shrink-0 w-full sm:w-auto"
                role="tablist"
                aria-label="Prikaz konstrukcije trotineta"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={constructionMode === 'unfolded'}
                  onClick={() => setConstructionMode('unfolded')}
                  className={`flex-1 sm:flex-none min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    constructionMode === 'unfolded'
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-700 hover:text-zinc-950'
                  }`}
                >
                  Rasklopljeno
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={constructionMode === 'folded'}
                  onClick={() => setConstructionMode('folded')}
                  className={`flex-1 sm:flex-none min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    constructionMode === 'folded'
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-700 hover:text-zinc-950'
                  }`}
                >
                  Sklopljeno
                </button>
              </div>
            </div>
          </div>

          <div className="w-full max-w-[1680px] mx-auto px-2 sm:px-6 lg:px-8">
            <div className="group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[76vh] overflow-hidden bg-[#e8ecef]">
              <AnimatePresence mode="wait">
                {constructionMode === 'unfolded' ? (
                  <motion.div
                    key="unfolded"
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE_PREMIUM }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <img
                      src={STORY_IMAGES.profileUnfolded.src}
                      alt={STORY_IMAGES.profileUnfolded.alt}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain transition-transform duration-700 ease-out md:group-hover:scale-[1.025]"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="folded"
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE_PREMIUM }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <img
                      src={STORY_IMAGES.profileFolded.src}
                      alt={STORY_IMAGES.profileFolded.alt}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain transition-transform duration-700 ease-out md:group-hover:scale-[1.025]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-7 sm:pt-8 border-t border-zinc-950/15 text-sm text-zinc-700">
              <div>
                <h3 className="font-display text-base font-bold text-zinc-950 mb-1.5">
                  Ojačani aluminijumski ram
                </h3>
                <p className="leading-relaxed">
                  Čvrsta geometrija rama podnosi opterećenje do 120 kg uz miran i stabilan osjećaj na većim brzinama.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-zinc-950 mb-1.5">
                  Brzo sklapanje bez alata
                </h3>
                <p className="leading-relaxed">
                  Sklapa se u nekoliko sekundi za lak smještaj u prtljažnik automobila, hodnik ili kancelariju.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-zinc-950 mb-1.5">
                  Prepoznatljiv detalj izrade
                </h3>
                <p className="leading-relaxed">
                  Mat crna konstrukcija sa eloksiranim narandžastim elementima vješanja i čistim linijama kućišta.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 8 — TEHNIČKE SPECIFIKACIJE
        ============================================================ */}
        <section id="specifikacije" className="bg-[#0a0b0d] text-white py-14 sm:py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
              <div className="max-w-2xl">
                <Reveal>
                  <p className="text-xs sm:text-sm font-medium text-orange-400 mb-2.5 sm:mb-3">
                    Tehničke specifikacije
                  </p>
                </Reveal>
                <TextMaskReveal>
                  <h2 className="font-display text-[clamp(1.7rem,5.8vw,3.4rem)] font-extrabold leading-[1.06] tracking-tight text-white">
                    KuKirin G2 u brojkama
                  </h2>
                </TextMaskReveal>
              </div>
              <Reveal delay={0.08}>
                <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
                  Provjereni fabrički podaci za model KuKirin G2.
                </p>
              </Reveal>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7 sm:gap-8 py-8 sm:py-10 border-t border-b border-white/15 mb-10 sm:mb-14">
              <Reveal>
                <div className="font-display text-[clamp(1.6rem,6vw,3rem)] font-extrabold text-orange-400 tracking-tight leading-tight">
                  <AnimatedCounter value={800} suffix=" W" />
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-zinc-400">Nominalna snaga motora</div>
              </Reveal>
              <Reveal delay={0.06}>
                <div className="font-display text-[clamp(1.6rem,6vw,3rem)] font-extrabold text-white tracking-tight leading-tight">
                  <AnimatedCounter value={55} suffix=" km" />
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-zinc-400">Deklarisani domet</div>
              </Reveal>
              <Reveal delay={0.12}>
                <div className="font-display text-[clamp(1.6rem,6vw,3rem)] font-extrabold text-white tracking-tight leading-tight">
                  <AnimatedCounter value={45} suffix=" km/h" />
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-zinc-400">Maksimalna brzina</div>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="font-display text-[clamp(1.6rem,6vw,3rem)] font-extrabold text-white tracking-tight leading-tight">
                  <AnimatedCounter value={120} suffix=" kg" />
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-zinc-400">Maksimalno opterećenje</div>
              </Reveal>
            </div>

            <dl className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 divide-y divide-white/10 lg:divide-y-0">
              {TECH_SPECS.map((spec, idx) => (
                <Reveal
                  key={spec.label}
                  delay={(idx % 4) * 0.03}
                  className="py-4 sm:py-5 flex items-baseline justify-between gap-4 sm:gap-6 lg:border-b lg:border-white/10"
                >
                  <div className="min-w-0">
                    <dt className="text-sm sm:text-base font-medium text-white">{spec.label}</dt>
                    {spec.detail && (
                      <dd className="text-xs text-zinc-400 mt-0.5 sm:mt-1">{spec.detail}</dd>
                    )}
                  </div>
                  <span className="font-mono text-xs sm:text-sm lg:text-base font-semibold text-orange-400 text-right tabular-nums shrink-0 max-w-[46%]">
                    {spec.value}
                  </span>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>

        {/* ============================================================
            SECTION 9 — ZAŠTO JE OVA PONUDA POSEBNA & GARANCIJA
        ============================================================ */}
        <section id="garancija" className="bg-[#f5f5f4] text-zinc-950 py-14 sm:py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <Reveal>
                <p className="text-xs sm:text-sm font-medium text-orange-600 mb-2.5 sm:mb-3">
                  Porijeklo ponude · Transparentan uvoz
                </p>
              </Reveal>
              <TextMaskReveal>
                <h2 className="font-display text-[clamp(1.65rem,5.6vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-zinc-950 text-balance">
                  Zašto KuKirin G2 košta samo {formatKm(PRODUCT_OFFER.priceKm)} umjesto {formatKm(PRODUCT_OFFER.referencePriceKm)}?
                </h2>
              </TextMaskReveal>
              <Reveal delay={0.08}>
                <div className="mt-5 sm:mt-6 space-y-3.5 sm:space-y-4 text-[15px] sm:text-base text-zinc-700 leading-relaxed max-w-2xl">
                  <p>
                    Trotineti su nabavljeni iz Njemačke kao povratni primjerci od kupaca koji su kupili pogrešan model ili su ih zamijenili za snažniji električni trotinet.
                  </p>
                  <p>
                    Radi se o nekorištenim primjercima bez tragova vožnje. Zahvaljujući takvoj veleprodajnoj nabavci, možemo ih ponuditi po cijeni znatno nižoj od uobičajene maloprodajne.
                  </p>
                  <p>
                    Prije isporuke svaki trotinet prolazi detaljan pregled i provjeru ispravnosti — baterije, motora, kočnica, rasvjete i mehanizma sklapanja.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-zinc-300 grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-10">
              {ORIGIN_HIGHLIGHTS.map((item, idx) => (
                <Reveal key={item.number} delay={idx * 0.06}>
                  <div className="font-mono text-xs text-orange-600 font-semibold mb-1.5 sm:mb-2">
                    {item.number}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-zinc-950 mb-1.5 sm:mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {item.text}
                  </p>
                </Reveal>
              ))}
            </div>

            <div className="mt-14 sm:mt-20 pt-12 sm:pt-16 border-t border-zinc-300 grid grid-cols-1 lg:grid-cols-12 gap-9 sm:gap-12 items-start">
              <Reveal className="lg:col-span-5">
                <ShieldCheck className="w-10 h-10 sm:w-12 sm:h-12 text-orange-600 mb-4 sm:mb-5" strokeWidth={1.6} />
                <h2 className="font-display text-[clamp(1.6rem,5.2vw,2.5rem)] font-extrabold leading-[1.1] tracking-tight text-zinc-950 text-balance">
                  2 godine garancije — jasno i bez skrivenih uslova
                </h2>
                <p className="mt-3.5 text-[15px] sm:text-base text-zinc-700 leading-relaxed">
                  Uz svaki isporučeni primjerak dobijate dvogodišnju garanciju sa precizno definisanim obuhvatom i jednostavnom prijavom eventualnog kvara.
                </p>
              </Reveal>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
                <Reveal delay={0.06}>
                  <h3 className="font-display text-base font-bold text-zinc-950 pb-3 border-b border-zinc-300 mb-4">
                    Šta obuhvata garancija
                  </h3>
                  <ul className="space-y-3 text-sm text-zinc-700 leading-relaxed">
                    {WARRANTY_COVERED.map((item) => (
                      <li key={item} className="pb-3 border-b border-zinc-200 last:border-b-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <Reveal delay={0.12}>
                  <h3 className="font-display text-base font-bold text-zinc-950 pb-3 border-b border-zinc-300 mb-4">
                    Uslovi i način prijave
                  </h3>
                  <ul className="space-y-3 text-sm text-zinc-700 leading-relaxed">
                    {WARRANTY_CONDITIONS.map((item) => (
                      <li key={item} className="pb-3 border-b border-zinc-200 last:border-b-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </div>

            <div className="mt-14 sm:mt-20 pt-10 sm:pt-14 border-t border-zinc-300">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-8 sm:mb-10">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
                  Šta dobijate u paketu
                </h3>
                <div className="text-xs sm:text-sm text-zinc-600 tabular-nums">
                  Dostava:{' '}
                  <span className="font-semibold text-zinc-950">Besplatna</span>
                  <span className="mx-2 text-zinc-400">·</span>
                  Plaćanje pouzećem
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-zinc-300 divide-y sm:divide-y-0 sm:divide-x divide-zinc-300">
                {PACKAGE_ITEMS.map((item, idx) => (
                  <div key={item.title} className="py-5 sm:py-7 sm:px-5 lg:px-6 first:sm:pl-0 last:sm:pr-0">
                    <div className="font-mono text-xs text-zinc-500 mb-2">
                      0{idx + 1}
                    </div>
                    <h4 className="font-display text-base font-bold text-zinc-950 mb-1">
                      {item.title}
                    </h4>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div id="pitanja" className="mt-14 sm:mt-20 max-w-3xl">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 mb-6 sm:mb-8">
                Česta pitanja
              </h3>
              <div className="divide-y divide-zinc-300 border-t border-b border-zinc-300">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={item.question}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full min-h-[52px] py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="font-display text-[15px] sm:text-base font-semibold text-zinc-950">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-zinc-500 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                            className="overflow-hidden"
                          >
                            <p className="pb-5 text-sm text-zinc-600 leading-relaxed max-w-2xl">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 10 — ZAVRŠNA KUPOVINA
        ============================================================ */}
        <section
          ref={finalSectionRef}
          id="kupovina"
          className="group relative bg-[#050608] text-white overflow-hidden md:min-h-[76vh] lg:min-h-[84vh] md:flex md:items-center"
        >
          <div className="md:hidden relative w-full aspect-[16/10] overflow-hidden bg-[#050608]">
            {!finalImgFailed ? (
              <img
                src={STORY_IMAGES.finalCta.src}
                alt={STORY_IMAGES.finalCta.alt}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFinalImgFailed(true)}
                className="w-full h-full object-cover object-[80%_center]"
              />
            ) : (
              <div
                className="w-full h-full bg-gradient-to-br from-[#050608] via-[#15181d] to-[#2e180e]"
                aria-hidden="true"
              />
            )}
            <div
              className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050608] to-transparent"
              aria-hidden="true"
            />
          </div>

          {!finalImgFailed ? (
            <div className="hidden md:block absolute inset-0">
              <img
                src={STORY_IMAGES.finalCta.src}
                alt={STORY_IMAGES.finalCta.alt}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFinalImgFailed(true)}
                className="w-full h-full object-cover object-[78%_center] transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
              />
            </div>
          ) : (
            <div
              className="hidden md:block absolute inset-0 bg-gradient-to-br from-[#050608] via-[#15181d] to-[#2e180e]"
              aria-hidden="true"
            />
          )}

          <div
            className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#050608] via-[#050608]/88 lg:via-[#050608]/72 to-[#050608]/12"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-14 md:py-20 lg:py-28">
            <div className="max-w-xl">
              <Reveal>
                <p className="text-xs sm:text-sm font-medium text-orange-400 mb-2.5 sm:mb-3">
                  Završna ponuda · Jednostavna narudžba
                </p>
              </Reveal>
              <TextMaskReveal>
                <h2 className="font-display text-[clamp(1.85rem,7vw,4rem)] font-extrabold leading-[1.04] tracking-tight text-white text-balance">
                  KuKirin G2 čeka na svoju prvu vožnju.
                </h2>
              </TextMaskReveal>

              <Reveal delay={0.1}>
                <div className="mt-6 sm:mt-8 pb-6 sm:pb-8 border-b border-white/15">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs sm:text-sm text-zinc-400">
                    <span>
                      Redovna cijena:{' '}
                      <span className="line-through font-mono text-zinc-500 tabular-nums">
                        {formatKm(PRODUCT_OFFER.referencePriceKm)}
                      </span>
                    </span>
                    {savingsKm > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-zinc-200 font-medium tabular-nums">
                          Ušteda {formatKm(savingsKm)}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="mt-2 font-display text-[clamp(3rem,12vw,4.5rem)] font-extrabold leading-none tracking-tight text-orange-500 tabular-nums">
                    {formatKm(PRODUCT_OFFER.priceKm)}
                  </div>

                  <p className="mt-4 text-sm text-zinc-300 leading-relaxed max-w-md">
                    Unesite podatke za dostavu u kratkoj formi — narudžba se šalje direktno na naš email, a plaćate tek gotovinom pri preuzimanju paketa.
                  </p>
                </div>

                <div className="mt-6 sm:mt-8">
                  <button
                    type="button"
                    onClick={handleOpenCheckout}
                    className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 bg-orange-600 hover:bg-orange-700 active:scale-[0.99] text-white font-display text-sm sm:text-lg font-bold rounded-md transition-all cursor-pointer tabular-nums"
                  >
                    <span>{`KUPI ODMAH — ${formatKm(PRODUCT_OFFER.priceKm)}`}</span>
                    <ArrowRight className="w-5 h-5 shrink-0" />
                  </button>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-zinc-300">
                    <span className="inline-flex items-center gap-2">
                      <Truck className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>Besplatna dostava u BiH</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-orange-400 shrink-0" />
                      <span>2 godine garancije · Plaćanje pouzećem</span>
                    </span>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#050608] border-t border-white/10 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-zinc-400">
          <div>
            <span className="font-display font-bold text-white">KuKirin G2</span>
            <span className="mx-2 text-zinc-700">·</span>
            <span>Bosna i Hercegovina · Plaćanje pouzećem</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#specifikacije" className="hover:text-white transition-colors py-1">
              Specifikacije
            </a>
            <a href="#garancija" className="hover:text-white transition-colors py-1">
              Garancija
            </a>
            <a href="#pitanja" className="hover:text-white transition-colors py-1">
              Pitanja
            </a>
            <button
              type="button"
              onClick={handleOpenCheckout}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              Naruči
            </button>
          </div>
        </div>
      </footer>

      {/* Desktop sticky purchase dock */}
      <AnimatePresence>
        {showStickyCta && !checkoutOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            className="hidden md:flex fixed bottom-6 right-6 lg:right-8 z-30 items-center gap-5 bg-[#0a0b0d]/92 backdrop-blur-md border border-white/15 px-5 py-3 shadow-2xl rounded-lg"
          >
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-base font-extrabold text-white tabular-nums">
                  {formatKm(PRODUCT_OFFER.priceKm)}
                </span>
                <span className="font-mono text-xs text-zinc-500 line-through tabular-nums">
                  {formatKm(PRODUCT_OFFER.referencePriceKm)}
                </span>
              </div>
              <div className="text-[11px] text-orange-400">
                Plaćanje pouzećem
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenCheckout}
              className="min-h-[42px] px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              NARUČI SADA
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed mobile purchase bar with safe-area support */}
      <AnimatePresence>
        {!checkoutOpen && !mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2, ease: EASE_PREMIUM }}
            className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-[#0a0b0d]/96 backdrop-blur-md border-t border-white/12 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="font-display text-xl font-extrabold text-white leading-tight tabular-nums">
                {formatKm(PRODUCT_OFFER.priceKm)}
              </div>
              <div className="text-[11px] text-zinc-400 truncate tabular-nums">
                <span className="line-through font-mono mr-1.5">
                  {formatKm(PRODUCT_OFFER.referencePriceKm)}
                </span>
                <span className="text-orange-400">Pouzećem</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenCheckout}
              className="min-h-[44px] px-5 py-2.5 bg-orange-600 hover:bg-orange-700 active:scale-[0.98] text-white font-display text-xs font-extrabold tracking-wide rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              NARUČI SADA
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <Storefront />
      </ErrorBoundary>
    </MotionConfig>
  );
}

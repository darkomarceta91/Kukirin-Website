import heroImg from '../assets/images/hero_kukirin_g2_1797859535800.jpg';
import introLifestyleImg from '../assets/images/story_intro_lifestyle_1797860485477.jpg';
import motorWheelImg from '../assets/images/gallery_motor_wheel_1797859534226.jpg';
import suspensionImg from '../assets/images/gallery_suspension_frame_1797859535556.jpg';
import batteryDeckImg from '../assets/images/story_battery_range_1797860485987.jpg';
import cockpitImg from '../assets/images/gallery_cockpit_display_1797859536707.jpg';
import nightLightingImg from '../assets/images/story_night_lighting_1797860485989.jpg';
import profileUnfoldedImg from '../assets/images/story_construction_profile_1797860485141.jpg';
import profileFoldedImg from '../assets/images/gallery_full_side_1797859537299.jpg';
import finalCtaImg from '../assets/images/story_final_cta_1797860485094.jpg';

export interface HotspotItem {
  id: string;
  xPercent: number;
  yPercent: number;
  label: string;
  detail: string;
}

export interface SpecRow {
  label: string;
  value: string;
  detail?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const STORY_IMAGES = {
  hero: {
    src: heroImg,
    alt: 'KuKirin G2 električni trotinet u tamnom studiju sa narandžastim amortizerima i uključenim LED farom',
  },
  introLifestyle: {
    src: introLifestyleImg,
    alt: 'KuKirin G2 parkiran na modernom gradskom šetalištu pored rijeke u zalazak sunca',
  },
  motorWheel: {
    src: motorWheelImg,
    alt: 'Krupni plan zadnjeg 800 W motora, 10-inčne tubeless gume, disk kočnice i narandžastog amortizera na KuKirin G2',
  },
  suspension: {
    src: suspensionImg,
    alt: 'Detalj prednjeg amortizovanja, ojačane viljuške i aluminijumskog mehanizma za sklapanje na KuKirin G2',
  },
  batteryDeck: {
    src: batteryDeckImg,
    alt: 'Niski ugao ojačanog aluminijumskog kućišta baterije 48 V 15 Ah i zadnje osovine na KuKirin G2',
  },
  cockpit: {
    src: cockpitImg,
    alt: 'Upravljač KuKirin G2 sa centralnim digitalnim ekranom, ručicama kočnica i prednjim LED svjetlom',
  },
  nightLighting: {
    src: nightLightingImg,
    alt: 'KuKirin G2 u večernjoj vožnji sa snažnim bijelim LED farom i crvenim zadnjim stop svjetlom',
  },
  profileUnfolded: {
    src: profileUnfoldedImg,
    alt: 'Bočni profil rasklopljenog KuKirin G2 električnog trotineta na svijetloj studijskoj pozadini',
  },
  profileFolded: {
    src: profileFoldedImg,
    alt: 'Bočni profil sklopljenog KuKirin G2 električnog trotineta spreman za transport',
  },
  finalCta: {
    src: finalCtaImg,
    alt: 'KuKirin G2 u završnom studijskom kadru sa naglašenim narandžastim vješanjem i LED rasvjetom',
  },
} as const;

export const MOTOR_HOTSPOTS: HotspotItem[] = [
  {
    id: 'motor-hub',
    xPercent: 48,
    yPercent: 52,
    label: 'Motor 800 W',
    detail: 'Zadnji pogon bez četkica pruža snažan obrtni moment za ubrzanje i uzbrdice.',
  },
  {
    id: 'disc-brake',
    xPercent: 44,
    yPercent: 34,
    label: 'Perforirana disk kočnica',
    detail: 'Precizno i pouzdano zaustavljanje na oba točka uz brzo odvođenje toplote.',
  },
  {
    id: 'rear-shock',
    xPercent: 72,
    yPercent: 28,
    label: 'Opružni amortizer',
    detail: 'Ublažava vibracije na neravnom asfaltu, kocki i gradskim prelazima.',
  },
  {
    id: 'tire-grip',
    xPercent: 24,
    yPercent: 60,
    label: '10" tubeless guma',
    detail: 'Širok profil obezbjeđuje stabilno prianjanje i veću otpornost na bušenje.',
  },
];

export const COCKPIT_HOTSPOTS: HotspotItem[] = [
  {
    id: 'display-center',
    xPercent: 48,
    yPercent: 32,
    label: 'Digitalni ekran',
    detail: 'Jasan prikaz brzine, režima vožnje, napunjenosti baterije i pređenih kilometara.',
  },
  {
    id: 'led-bar',
    xPercent: 59,
    yPercent: 60,
    label: 'Prednji LED far',
    detail: 'Širok svjetlosni snop za bezbjednu vidljivost u sumrak i noćnim uslovima.',
  },
  {
    id: 'brake-lever',
    xPercent: 35,
    yPercent: 66,
    label: 'Ergonomska ručica kočnice',
    detail: 'Precizno doziranje kočenja na prednjem i zadnjem disku.',
  },
];

export const NIGHT_HOTSPOTS: HotspotItem[] = [
  {
    id: 'front-beam',
    xPercent: 40,
    yPercent: 53,
    label: 'Snažan prednji snop',
    detail: 'Osvjetljava put daleko ispred točka čak i na slabo osvijetljenim ulicama.',
  },
  {
    id: 'rear-tail',
    xPercent: 71,
    yPercent: 55,
    label: 'Zadnje stop svjetlo',
    detail: 'Jasno signalizira prisustvo i kočenje vozačima iza vas.',
  },
];

export const INTRO_STATS = [
  { value: 800, suffix: ' W', label: 'Snaga motora' },
  { value: 45, suffix: ' km/h', label: 'Maks. brzina' },
  { value: 55, suffix: ' km', label: 'Deklarisani domet' },
  { value: 10, suffix: '"', label: 'Tubeless gume' },
] as const;

export const TECH_SPECS: SpecRow[] = [
  { label: 'Motor', value: '800 W', detail: 'Zadnji pogon bez četkica' },
  { label: 'Baterija', value: '48 V / 15 Ah', detail: 'Litijum-jonska baterija velikog kapaciteta' },
  { label: 'Maksimalna brzina', value: 'do 45 km/h', detail: 'Zavisno od režima vožnje i uslova' },
  { label: 'Deklarisani domet', value: 'do 55 km', detail: 'Zavisno od terena, težine vozača i tempa' },
  { label: 'Gume', value: '10 inča', detail: 'Tubeless gume sa izraženim profilom' },
  { label: 'Maksimalno opterećenje', value: '120 kg', detail: 'Ojačani aluminijumski okvir' },
  { label: 'Amortizovanje', value: 'Prednje i zadnje', detail: 'Dvostruki sistem vješanja' },
  { label: 'Kočioni sistem', value: 'Prednje i zadnje disk kočnice', detail: 'Mehaničke disk kočnice na oba točka' },
  { label: 'Osvjetljenje', value: 'LED osvjetljenje', detail: 'Prednji far i zadnje stop svjetlo' },
  { label: 'Konstrukcija', value: 'Sklopiva', detail: 'Brzo preklapanje za transport i skladištenje' },
];

export const ORIGIN_HIGHLIGHTS = [
  {
    number: '01',
    title: 'Uvoz iz Njemačke',
    text: 'Primjerci su nabavljeni putem veleprodajnog otkupa povrata iz njemačkih prodavnica i distributivnih centara.',
  },
  {
    number: '02',
    title: 'Nekorišteni primjerci',
    text: 'Trotineti su vraćeni zbog pogrešne kupovine ili zamijenjeni za snažnije modele — bez tragova korištenja u vožnji.',
  },
  {
    number: '03',
    title: 'Pregledano i provjereno',
    text: 'Prije prodaje svaki primjerak prolazi vizuelni i tehnički pregled baterije, motora, kočnica, rasvjete i sklapanja.',
  },
];

export const WARRANTY_COVERED = [
  'Elektromotor (800 W) kod fabričkih nedostataka u radu.',
  'Kontroler i osnovna elektronika upravljanja.',
  'Baterijski paket (48 V / 15 Ah) kod iznenadnog tehničkog kvara ćelija ili BMS modula.',
  'Okvir i mehanizam sklapanja kod materijalnih ili proizvodnih nedostataka.',
];

export const WARRANTY_CONDITIONS = [
  'Garancija važi 24 mjeseca od dana isporuke uz sačuvanu potvrdu narudžbe i serijski broj.',
  'Ne obuhvata potrošne dijelove (gume, unutrašnje gume, kočione pločice) niti oštećenja nastala padom, udarcem, vlagom/potapanjem ili neovlaštenim prepravkama.',
  'U slučaju kvara kupac se obraća direktno putem emaila podrške navedenog na potvrdi narudžbe radi dogovora o pregledu i servisu.',
];

export const PACKAGE_ITEMS = [
  {
    title: 'KuKirin G2 električni trotinet',
    detail: 'Pregledan, nekorišten primjerak bez utvrđenih oštećenja.',
  },
  {
    title: 'Originalna oprema',
    detail: 'Punjač i prateća oprema koja dolazi uz konkretan primjerak.',
  },
  {
    title: 'Dokumentacija i uputstvo',
    detail: 'Fabričko uputstvo i papiri ako su dostupni u pakovanju.',
  },
  {
    title: '2 godine garancije',
    detail: 'Garancijski uslovi jasno navedeni i priloženi uz potvrdu kupovine.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Kako funkcioniše plaćanje?',
    answer:
      'Narudžba se plaća isključivo pouzećem — gotovinom kuriru prilikom preuzimanja trotineta na vašoj adresi. Nikakvo plaćanje unaprijed niti unos bankovnih kartica na stranici nije potrebno.',
  },
  {
    question: 'Zašto je cijena 450 KM umjesto 1.200 KM?',
    answer:
      'Trotineti potiču iz njemačkog otkupa povrata od kupaca koji su ih vratili zbog pogrešne kupovine ili zamijenili za snažniji model. Zbog takve nabavke cijena je znatno niža od standardne maloprodajne, dok su primjerci nekorišteni i tehnički provjereni.',
  },
  {
    question: 'Gdje dostavljate i kako se potvrđuje narudžba?',
    answer:
      'Dostavu vršimo na adresu kupca širom Bosne i Hercegovine. Nakon što pošaljete narudžbu, kontaktiraćemo vas telefonom ili emailom radi potvrde podataka i dogovora oko termina isporuke.',
  },
  {
    question: 'Kako da pošaljem narudžbu?',
    answer:
      'Kliknite na dugme za narudžbu, unesite vaše podatke za dostavu i potvrdite. Vaša narudžba se odmah šalje direktno na naš email, nakon čega ćemo vas kontaktirati radi dogovora o isporuci.',
  },
  {
    question: 'Šta tačno pokriva garancija od 2 godine?',
    answer:
      'Dvogodišnja garancija pokriva fabričke i tehničke kvarove motora, kontrolera, baterije i okvira nastale pri uobičajenoj upotrebi. Potrošni dijelovi (gume, pločice), fizički padovi, oštećenja vodom i neovlaštene prepravke nisu obuhvaćeni.',
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  src: string;
  alt: string;
  aspect: 'light' | 'dark';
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

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_kukirin_g2_1797859535800.jpg',
  alt: 'KuKirin G2 električni trotinet — crno kućište sa narandžastim amortizerima i LED svjetlom',
};

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'motor',
    title: 'Motor 800 W i disk kočnice',
    subtitle: 'Zadnji pogon · 10" gume',
    description:
      'Motor bez četkica snage 800 W smješten je u zadnjem točku sa 10-inčnim gumama za stabilno prianjanje na asfaltu i neravnim podlogama, uz perforirani disk kočioni sistem.',
    src: '/src/assets/images/gallery_motor_wheel_1797859534226.jpg',
    alt: 'Detalj zadnjeg 800 W motora, 10-inčne gume, disk kočnice i narandžastog amortizera na KuKirin G2',
    aspect: 'dark',
  },
  {
    id: 'suspension',
    title: 'Prednje i zadnje amortizovanje',
    subtitle: 'Ojačana viljuška · Preklopni mehanizam',
    description:
      'Robusno vješanje na obje osovine efikasno ublažava udarce od ivičnjaka i lošijeg puta. Čvrst mehanizam zaključavanja drži volan bez zazora tokom vožnje.',
    src: '/src/assets/images/gallery_suspension_frame_1797859535556.jpg',
    alt: 'Detalj prednjeg amortizovanja i aluminijumskog mehanizma za sklapanje na KuKirin G2',
    aspect: 'light',
  },
  {
    id: 'cockpit',
    title: 'Digitalni ekran i LED rasvjeta',
    subtitle: 'Kontrolna tabla · Prednji far',
    description:
      'Centralni LED ekran prikazuje trenutnu brzinu, režim vožnje, stanje baterije i pređenu kilometražu. Prednji LED far jasno osvjetljava put u večernjim uslovima.',
    src: '/src/assets/images/gallery_cockpit_display_1797859536707.jpg',
    alt: 'Krupni plan upravljača, digitalnog ekrana i LED fara na KuKirin G2 trotinetu',
    aspect: 'dark',
  },
  {
    id: 'folded',
    title: 'Sklopiva konstrukcija',
    subtitle: 'Kompaktan format · Aluminijumski ram',
    description:
      'Trotinet se sklapa u nekoliko sekundi i lako staje u prtljažnik automobila ili hodnik stana, bez potrebe za dodatnim alatom.',
    src: '/src/assets/images/gallery_full_side_1797859537299.jpg',
    alt: 'Bočni profil sklopljenog KuKirin G2 električnog trotineta na svijetloj podlozi',
    aspect: 'light',
  },
];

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
    text: 'Trotineti su vraćeni kao pogrešno kupljeni ili zamijenjeni za snažnije modele — bez tragova korištenja u vožnji.',
  },
  {
    number: '03',
    title: 'Pregledano i provjereno',
    text: 'Prije oglašavanja svaki primjerak prolazi vizuelni i tehnički pregled baterije, motora, kočnica, rasvjete i sklapanja.',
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
    question: 'Koliko je komada stvarno dostupno?',
    answer:
      'Broj dostupnih primjeraka prikazan na stranici povezan je direktno sa stanjem zaliha u bazi podataka. Početna serija sadrži 4 komada i nakon potvrde narudžbi zaliha se automatski umanjuje.',
  },
  {
    question: 'Šta tačno pokriva garancija od 2 godine?',
    answer:
      'Dvogodišnja garancija pokriva fabričke i tehničke kvarove motora, kontrolera, baterije i okvira nastale pri uobičajenoj upotrebi. Potrošni dijelovi (gume, pločice), fizički padovi, oštećenja vodom i neovlaštene prepravke nisu obuhvaćeni.',
  },
];

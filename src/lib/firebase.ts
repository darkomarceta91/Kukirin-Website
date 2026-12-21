import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, Timestamp } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'mladensavkovic27@gmail.com';
export const CATALOG_DOC_ID = 'kukirin_g2';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Provjerite Firebase konfiguraciju — klijent je offline.');
    }
  }
}

export type OrderStatus = 'nova' | 'prihvacena' | 'poslana' | 'isporucena' | 'otkazana';
export type PaymentStatus = 'na_cekanju' | 'placeno' | 'otkazano';

export interface CatalogProduct {
  productName: string;
  priceKm: number;
  referencePriceKm: number;
  shippingKm: number;
  stock: number;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  productId: 'kukirin_g2';
  fullName: string;
  phone: string;
  email: string;
  city: string;
  street: string;
  postalCode: string;
  note: string;
  quantity: number;
  unitPriceKm: number;
  shippingKm: number;
  totalKm: number;
  paymentMethod: 'pouzecem';
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  stockDeducted: boolean;
  adminNote: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// Validation constraints synced with firebase-blueprint.json and firestore.rules
export const ORDER_CONSTRAINTS = {
  fullName: { min: 2, max: 100 },
  phone: { min: 6, max: 30, pattern: /^[+0-9 ()/-]+$/ },
  email: { min: 5, max: 120, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  city: { min: 2, max: 80 },
  street: { min: 3, max: 140 },
  postalCode: { min: 4, max: 12, pattern: /^[0-9A-Za-z -]+$/ },
  note: { max: 500 },
  adminNote: { max: 500 },
  quantity: { min: 1, max: 10 },
} as const;

export const DEFAULT_CATALOG: CatalogProduct = {
  productName: 'KuKirin G2',
  priceKm: 450,
  referencePriceKm: 1200,
  shippingKm: 0,
  stock: 4,
};

export function formatKm(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} KM`;
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KG2-${year}-${suffix}`;
}

export function generateOrderId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `ord_${ts}_${rand}`;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  nova: 'Nova',
  prihvacena: 'Prihvaćena',
  poslana: 'Poslana',
  isporucena: 'Isporučena',
  otkazana: 'Otkazana',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  na_cekanju: 'Na čekanju',
  placeno: 'Plaćeno',
  otkazano: 'Otkazano',
};

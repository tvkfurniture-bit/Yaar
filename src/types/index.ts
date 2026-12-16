export * from './user';
export * from './service';
export * from './task';
export * from './booking';
export * from './ledger';

export interface PlatformConfig {
  /** Dynamic commission rate between 0.08 (8%) and 0.15 (15%), default 0.10 */
  commissionRate: number;
  activeCities: Record<'Kolkata' | 'Bengaluru' | 'Pune', boolean>;
  escrowAutoProtect: boolean;
  zeroWorkerApplicationFee: boolean;
  enableB2BWorkforce: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export type PortalSection = 'PUBLIC' | 'WORKER' | 'CUSTOMER' | 'ADMIN';

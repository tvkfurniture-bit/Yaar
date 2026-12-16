import { CityZone, WorkMode } from './user';

export type CategoryTrack = 'DIGITAL' | 'HOME_LOCAL' | 'BUSINESS_SUPPORT';

export type AttributeInputType = 'text' | 'select' | 'number';

export interface CategoryAttributeSchema {
  key: string;
  label: string;
  type: AttributeInputType;
  options?: string[];
  placeholder?: string;
  required: boolean;
}

export interface CategoryDefinition {
  id: string;
  name: string;
  track: CategoryTrack;
  iconName: string;
  description: string;
  subcategories: string[];
  attributes: CategoryAttributeSchema[];
  active: boolean;
}

export type PricingModel = 'FIXED' | 'HOURLY' | 'PER_DAY' | 'PER_UNIT';

export type ModerationStatus = 'APPROVED' | 'PENDING_REVIEW' | 'FLAGGED';

export interface ServicePackage {
  id: string;
  workerId: string;
  workerName: string;
  workerSlug: string;
  categoryId: string;
  categoryName: string;
  track: CategoryTrack;
  workMode: WorkMode;
  city: CityZone;
  title: string;
  description: string;
  pricingModel: PricingModel;
  priceInr: number;
  turnaroundLabel: string;
  deliverables: string[];
  cancellationPolicy: string;
  /** Key-value map matching the category's CategoryAttributeSchema definitions */
  customAttributes: Record<string, string>;
  active: boolean;
  moderationStatus: ModerationStatus;
  rating: number;
  bookingsCount: number;
  coverImageUrl: string;
  createdAt: string;
}

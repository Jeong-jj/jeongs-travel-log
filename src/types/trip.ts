export type TripStatus = 'planning' | 'upcoming' | 'ongoing' | 'completed';
export type VisitStatus =
  | 'planned'
  | 'visited'
  | 'skipped'
  | 'changed'
  | 'cancelled';
export type SectionType =
  | 'cards'
  | 'grouped-directory'
  | 'shopping'
  | 'expense-table'
  | 'gallery'
  | 'map'
  | 'reference'
  | 'journal';

export interface ExternalLink {
  id?: string;
  label: string;
  href: string;
  kind?: 'official' | 'map' | 'article' | 'reservation' | 'reference';
}

export interface Money {
  amount: number;
  currency: string;
  display?: string;
}

export interface TripIndexEntry {
  id: string;
  title: string;
  subtitle?: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  thumbnail?: string;
  tags?: string[];
  dataPath: string;
}

export interface TripIndex {
  schemaVersion: 1;
  defaultTripId: string;
  trips: TripIndexEntry[];
}

export interface TripMeta {
  title: string;
  subtitle: string;
  destination: string;
  /** ISO 3166-1 alpha-2 */
  country: string;
  startDate: string;
  endDate: string;
  timezone: string;
  locale: string;
  travelers: number;
  status: TripStatus;
  tags: string[];
}

export type SealStyle = 'hanko' | 'postmark' | 'passport';

export interface TripHero {
  eyebrow: string;
  headline: string[];
  seal?: {
    primary: string;
    secondary?: string;
    style?: SealStyle;
  };
  facts: Array<{
    id: string;
    icon: 'arrival' | 'departure' | 'budget' | 'custom';
    label: string;
  }>;
  accommodation?: {
    name: string;
    detail: string;
    address?: string;
    checkIn?: string;
    checkOut?: string;
    amount?: Money;
    mapUrl?: string;
  };
  savedMap?: ExternalLink & {
    description?: string;
  };
}

export interface EventRecord {
  status: VisitStatus;
  actualTimeLabel?: string;
  note?: string;
  rating?: number;
  photoIds?: string[];
  expenseIds?: string[];
}

export interface ItineraryEvent {
  id: string;
  timeLabel: string;
  title: string;
  description: string;
  placeId?: string;
  links?: ExternalLink[];
  sourceIds?: string[];
  record?: EventRecord;
}

export interface ItineraryDay {
  id: string;
  date: string;
  dateLabel: string;
  title: string;
  state?: string;
  events: ItineraryEvent[];
}

export interface Place {
  id: string;
  name: string;
  region?: string;
  categories?: string[];
  mapUrl?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  visited?: boolean;
  description?: string;
  note?: string;
}

export interface Source {
  id: string;
  title: string;
  url: string;
  publisher?: string;
  accessedAt?: string;
  sourceType: 'official' | 'article' | 'blog' | 'map' | 'personal';
}

export interface SectionBase {
  id: string;
  type: SectionType;
  navLabel: string;
  eyebrow?: string;
  title: string;
  description?: string;
  visible?: boolean;
}

export interface CardItem {
  id: string;
  title: string;
  description: string;
  links?: ExternalLink[];
  placeId?: string;
  sourceIds?: string[];
}

export interface CardsSection extends SectionBase {
  type: 'cards';
  items: CardItem[];
}

export interface DirectoryPlace {
  id: string;
  name: string;
  href: string;
  note?: string;
  placeId?: string;
}

export interface DirectoryGroup {
  id: string;
  label: string;
  places: DirectoryPlace[];
}

export interface DirectoryRegion {
  id: string;
  label: string;
  groups: DirectoryGroup[];
}

export interface GroupedDirectorySection extends SectionBase {
  type: 'grouped-directory';
  regions: DirectoryRegion[];
}

export interface ShoppingListItem {
  id: string;
  store: string;
  item: string;
  criteria: string;
}

export interface ShoppingBenefit {
  id: string;
  store: string;
  payment: string;
  minimum: string;
  discount: string;
  deadline: string;
  href: string;
  note?: string;
  verifiedAt?: string;
  sourceIds?: string[];
}

export interface BenefitCallout {
  id: string;
  label: string;
  title: string;
  description: string;
}

export interface ShoppingSection extends SectionBase {
  type: 'shopping';
  shoppingList: ShoppingListItem[];
  resourceLinks?: ExternalLink[];
  benefitCallouts?: BenefitCallout[];
  benefits?: ShoppingBenefit[];
  benefitNotice?: string;
}

export interface ExpenseItem {
  id: string;
  category: string;
  description: string;
  amount?: Money;
  displayAmount: string;
  paidBy?: string;
  participants?: number;
  date?: string;
}

export interface ExpenseSection extends SectionBase {
  type: 'expense-table';
  summary?: Array<{
    id: string;
    label: string;
    value: string;
  }>;
  items: ExpenseItem[];
}

export interface MapSection extends SectionBase {
  type: 'map';
  placeIds: string[];
}

/** 확정: 예약·결제·공식 안내로 확인함. 예상: 추정치. 미확인: 확인이 필요함. */
export type Certainty = 'confirmed' | 'estimated' | 'unverified';

export interface ReferenceFact {
  label: string;
  value: string;
}

export interface ReferencePhrase {
  /** 현지어 원문 */
  text: string;
  /** 원문 언어 (BCP 47, 예: zh-CN, ja) */
  lang?: string;
  /** 발음 */
  reading?: string;
  /** 뜻 */
  meaning: string;
}

/** 한 주제의 참고 정보. 필요한 형식만 골라 쓴다. */
export interface ReferenceItem {
  id: string;
  title: string;
  certainty?: Certainty;
  summary?: string;
  points?: string[];
  steps?: string[];
  facts?: ReferenceFact[];
  phrases?: ReferencePhrase[];
  caution?: string;
  links?: ExternalLink[];
  placeId?: string;
  sourceIds?: string[];
}

export interface ReferenceGroup {
  id: string;
  label: string;
  description?: string;
  items: ReferenceItem[];
}

export interface ReferenceSection extends SectionBase {
  type: 'reference';
  groups: ReferenceGroup[];
}

export interface GenericSection extends SectionBase {
  type: Exclude<
    SectionType,
    | 'cards'
    | 'grouped-directory'
    | 'shopping'
    | 'expense-table'
    | 'map'
    | 'reference'
  >;
  data: Record<string, unknown>;
}

export type TripSection =
  | CardsSection
  | GroupedDirectorySection
  | ShoppingSection
  | ExpenseSection
  | MapSection
  | ReferenceSection
  | GenericSection;

export interface ChecklistItem {
  id: string;
  label: string;
}

export interface ChecklistGroup {
  id: string;
  label: string;
  /** 목적지가 한국이면 숨긴다 */
  overseasOnly?: boolean;
  lists: Array<{
    id: string;
    label?: string;
    items: ChecklistItem[];
  }>;
}

export interface ChecklistNotice {
  id: string;
  title: string;
  sourceIds?: string[];
  items: Array<{
    id: string;
    label: string;
    description?: string;
  }>;
}

export interface Checklist {
  schemaVersion: 1;
  groups: ChecklistGroup[];
  notices: ChecklistNotice[];
  noticeFooter?: string;
  sources: Source[];
}

export interface TripData {
  schemaVersion: 1;
  id: string;
  meta: TripMeta;
  hero: TripHero;
  itinerary: ItineraryDay[];
  sections: TripSection[];
  /** 공통 체크리스트에 더하는 이 여행만의 항목 */
  checklistItems?: ChecklistItem[];
  places?: Place[];
  sources?: Source[];
}

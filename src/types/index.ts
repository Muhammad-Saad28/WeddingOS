export type UserRole = 'planner' | 'business';

export type PakistaniCity =
  | 'Lahore'
  | 'Karachi'
  | 'Islamabad'
  | 'Rawalpindi'
  | 'Faisalabad'
  | 'Multan'
  | 'Peshawar'
  | 'Quetta'
  | 'Sialkot'
  | 'Gujranwala';

export type BusinessCategory =
  | 'Marriage Hall / Marquee'
  | 'Catering'
  | 'Decoration'
  | 'Photography & Videography'
  | 'Makeup & Salon'
  | 'Bridal & Groom Clothing'
  | 'Jewellery'
  | 'Transportation'
  | 'Wedding Equipment Rental'
  | 'Other Wedding Services';

export type FunctionType =
  | 'Dholki'
  | 'Mayun'
  | 'Mehndi'
  | 'Baraat'
  | 'Walima'
  | 'Custom';

export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Easypaisa' | 'JazzCash' | 'Other';

export type BookingStatus =
  | 'Inquiry'
  | 'Quotation Received'
  | 'Negotiation'
  | 'Awaiting Confirmation'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  city: PakistaniCity;
  avatarInitials: string;
  businessId?: string;
  createdAt: string;
}

export interface HallSpace {
  id: string;
  name: string;
  capacity: number;
  seatingArrangement: string;
  perEventPrice: number;
  facilities: string[];
  timings: string;
  ac: boolean;
  parking: boolean;
  generator: boolean;
  stage: boolean;
  cateringAvailable: boolean;
  decorationAvailable: boolean;
}

export type MenuCategory =
  | 'Starters'
  | 'Main Course'
  | 'BBQ'
  | 'Rice'
  | 'Desserts'
  | 'Beverages'
  | 'Live Counters'
  | 'Other';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  pricePerHead: number;
  description?: string;
}

export interface CateringPackage {
  id: string;
  name: string;
  pricePerHead: number;
  minGuests: number;
  description: string;
  includedItems: string[];
  optionalExtras: { name: string; price: number }[];
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  price: number;
  priceUnit: 'per-event' | 'per-head' | 'package';
  deliverables: string[];
  terms: string;
}

export interface ClothingProduct {
  id: string;
  name: string;
  collection: string;
  price: number;
  type: 'Bridal' | 'Groom' | 'Formal';
  customOrderAvailable: boolean;
}

export interface PortfolioItem {
  id: string;
  businessId: string;
  title: string;
  description?: string;
  imagePath: string;
  imageUrl: string;
  displayOrder: number;
  isFeatured: boolean;
}

export interface Business {
  id: string;
  ownerUserId: string;
  businessName: string;
  ownerName: string;
  category: BusinessCategory;
  city: PakistaniCity;
  address: string;
  phone: string;
  email: string;
  description: string;
  startingPrice: number;
  rating: number;
  reviewCount: number;
  logoUrl?: string;
  coverImageUrl?: string;
  portfolioItems?: PortfolioItem[];
  unavailableDates: string[];
  halls: HallSpace[];
  menuItems: MenuItem[];
  cateringPackages: CateringPackage[];
  packages: ServicePackage[];
  clothingProducts: ClothingProduct[];
  themes: string[];
  teamMembers: { id: string; name: string; role: string }[];
}

export interface Wedding {
  id: string;
  plannerId: string;
  title: string;
  brideName: string;
  groomName: string;
  clientPhone: string;
  clientEmail?: string;
  city: PakistaniCity;
  startDate: string;
  endDate: string;
  estimatedGuests: number;
  originalBudget: number;
  status: 'Active' | 'Completed' | 'Archived';
  notes?: string;
  createdAt: string;
}

export interface WeddingFunction {
  id: string;
  weddingId: string;
  name: string;
  type: FunctionType;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  guestCount: number;
  allocatedBudget: number;
  notes?: string;
}

export interface Expense {
  id: string;
  weddingId: string;
  functionId?: string;
  title: string;
  category: string;
  vendorName?: string;
  businessId?: string;
  bookingId?: string;
  estimatedCost: number;
  quotedCost: number;
  agreedCost: number;
  actualCost: number;
  dueDate?: string;
  notes?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  weddingId: string;
  expenseId?: string;
  bookingId?: string;
  businessId?: string;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  type: 'Advance' | 'Installment' | 'Final';
  notes?: string;
}

export interface Booking {
  id: string;
  plannerId: string;
  weddingId: string;
  functionId?: string;
  businessId?: string; // undefined if external unregistered vendor
  bookingSource?: 'app' | 'manual';
  eventTitle?: string;
  startTime?: string;
  endTime?: string;
  allDay?: boolean;
  resourceName?: string;
  customerName?: string;
  customerPhone?: string;
  eventType?: string;
  advanceAmount?: number;
  externalVendorName?: string;
  externalVendorCategory?: BusinessCategory;
  packageName?: string;
  status: BookingStatus;
  eventDate: string;
  guestCount?: number;
  quotedAmount?: number;
  agreedAmount?: number;
  linkedExpenseId?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Quotation {
  id: string;
  bookingId: string;
  weddingId: string;
  businessId: string;
  title: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  discount: number;
  paymentTerms: string;
  validUntil: string;
  status: 'Sent' | 'Accepted' | 'Rejected';
  createdAt: string;
}

export interface Task {
  id: string;
  weddingId: string;
  functionId?: string;
  title: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
  notes?: string;
}

export interface Review {
  id: string;
  businessId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  weddingId?: string;
  actorName: string;
  action: string;
  timestamp: string;
}

export interface BusinessResource {
  id: string;
  businessId: string;
  name: string;
  resourceType: string;
  description?: string;
  capacity: number;
  quantity: number;
  isActive: boolean;
}

export interface AvailabilityBlock {
  id: string;
  businessId: string;
  resourceId?: string;
  title: string;
  blockDate: string;
  startTime?: string;
  endTime?: string;
  allDay: boolean;
  reason: string;
  notes?: string;
}

export interface TentativeHold {
  id: string;
  businessId: string;
  resourceId?: string;
  title: string;
  holdDate: string;
  startTime?: string;
  endTime?: string;
  expiresAt: string;
  status: 'Active' | 'Confirmed' | 'Expired' | 'Cancelled';
}

export interface ManualBookingPayment {
  id: string;
  bookingId: string;
  businessId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  notes?: string;
}

export interface BookingActivity {
  id: string;
  businessId: string;
  bookingId?: string;
  action: string;
  summary?: string;
  createdAt: string;
}

export interface AppState {
  currentUserId: string | null;
  users: User[];
  businesses: Business[];
  weddings: Wedding[];
  functions: WeddingFunction[];
  expenses: Expense[];
  payments: Payment[];
  bookings: Booking[];
  quotations: Quotation[];
  tasks: Task[];
  reviews: Review[];
  notifications: NotificationItem[];
  activityLogs: ActivityLog[];
  expenseCategories: string[];
  resources: BusinessResource[];
  availabilityBlocks: AvailabilityBlock[];
  tentativeHolds: TentativeHold[];
  manualPayments: ManualBookingPayment[];
  bookingActivities: BookingActivity[];
}

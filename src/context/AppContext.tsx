'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  AppState,
  Booking,
  BookingStatus,
  Business,
  BusinessCategory,
  CateringPackage,
  ClothingProduct,
  Expense,
  HallSpace,
  MenuItem,
  PakistaniCity,
  Payment,
  Quotation,
  ServicePackage,
  Task,
  User,
  Wedding,
  WeddingFunction,
} from '@/types';
import { DEFAULT_EXPENSE_CATEGORIES, SEED_DATA } from '@/data/seed/seedData';
import { createClient } from '@/lib/supabase/client';
import { deleteStorageObject, uploadBusinessImage } from '@/lib/supabase/storage';
import { RealtimeStatus, subscribeWorkspaceRealtime } from '@/lib/supabase/realtime';
import { appRepository } from '@/lib/repositories/LocalStorageRepository';
import { generateId } from '@/lib/formatting';

interface AuthResult {
  ok: boolean;
  error?: string;
  needsVerification?: boolean;
}

interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  realtimeStatus: RealtimeStatus;
  currentUser: User | null;
  currentBusiness: Business | null;

  // Supabase Auth
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<AuthResult>;
  registerPlanner: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    city: PakistaniCity;
  }) => Promise<AuthResult>;
  registerBusiness: (input: {
    businessName: string;
    ownerName: string;
    email: string;
    phone: string;
    password: string;
    city: PakistaniCity;
    category: BusinessCategory;
  }) => Promise<AuthResult>;

  // Backup / Local Import
  resetDemoData: () => void;
  exportBackup: () => string;
  importBackup: (json: string) => void;

  // Planner: Weddings & Functions
  addWedding: (w: Omit<Wedding, 'id' | 'createdAt' | 'plannerId'>) => Wedding;
  updateWedding: (id: string, patch: Partial<Wedding>) => void;
  deleteWedding: (id: string) => void;
  addFunction: (fn: Omit<WeddingFunction, 'id'>) => WeddingFunction;
  deleteFunction: (id: string) => void;

  // Planner: Expenses & Payments
  addExpense: (exp: Omit<Expense, 'id' | 'createdAt'>) => Expense;
  deleteExpense: (id: string) => void;
  addPayment: (pay: Omit<Payment, 'id'>) => Payment;

  // Planner: Tasks
  addTask: (task: Omit<Task, 'id'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Cross-panel: Bookings & Quotations
  createBooking: (input: Omit<Booking, 'id' | 'plannerId' | 'createdAt' | 'updatedAt'>) => Booking;
  updateBookingStatus: (bookingId: string, status: BookingStatus, agreedAmount?: number) => void;
  sendQuotation: (
    bookingId: string,
    items: { description: string; quantity: number; unitPrice: number }[],
    discount: number,
    paymentTerms: string
  ) => void;
  acceptQuotation: (quotationId: string) => void;
  rejectQuotation: (quotationId: string) => void;

  // Business: Profile & Category-Specific CRUD
  updateBusiness: (businessId: string, patch: Partial<Business>) => void;
  addHallSpace: (businessId: string, hall: Omit<HallSpace, 'id'>) => void;
  addMenuItem: (businessId: string, item: Omit<MenuItem, 'id'>) => void;
  deleteMenuItem: (businessId: string, itemId: string) => void;
  addCateringPackage: (businessId: string, pkg: Omit<CateringPackage, 'id'>) => void;
  addServicePackage: (businessId: string, pkg: Omit<ServicePackage, 'id'>) => void;
  addClothingProduct: (businessId: string, product: Omit<ClothingProduct, 'id'>) => void;
  toggleUnavailableDate: (businessId: string, date: string) => void;

  // Manual Bookings & Calendar
  addManualBooking: (input: {
    businessId: string;
    eventTitle: string;
    eventDate: string;
    startTime?: string;
    endTime?: string;
    allDay?: boolean;
    resourceName?: string;
    customerName?: string;
    customerPhone?: string;
    eventType?: string;
    agreedAmount?: number;
    advanceAmount?: number;
    notes?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  cancelManualBooking: (bookingId: string) => void;

  rescheduleManualBooking: (input: {
    bookingId: string;
    newDate: string;
    newStartTime?: string;
    newEndTime?: string;
    newAllDay?: boolean;
    newResourceName?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  addBusinessResource: (input: {
    businessId: string;
    name: string;
    resourceType: string;
    description?: string;
    capacity: number;
    quantity: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  toggleBusinessResource: (resourceId: string, isActive: boolean) => void;
  addAvailabilityBlock: (input: {
    businessId: string;
    resourceId?: string;
    title: string;
    blockDate: string;
    startTime?: string;
    endTime?: string;
    allDay: boolean;
    reason: string;
    notes?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  deleteAvailabilityBlock: (blockId: string) => void;
  addTentativeHold: (input: {
    businessId: string;
    resourceId?: string;
    title: string;
    holdDate: string;
    startTime?: string;
    endTime?: string;
    expiresAt: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  cancelTentativeHold: (holdId: string) => void;
  addManualBookingPayment: (input: {
    bookingId: string;
    businessId: string;
    amount: number;
    paymentMethod: Payment['method'];
    paymentDate: string;
    notes?: string;
  }) => Promise<{ ok: boolean; error?: string }>;

  // Storage & Portfolio
  uploadBusinessLogo: (businessId: string, file: File) => Promise<{ ok: boolean; error?: string }>;
  uploadBusinessCover: (businessId: string, file: File) => Promise<{ ok: boolean; error?: string }>;
  addPortfolioItem: (input: { businessId: string; title: string; description?: string; file: File; isFeatured?: boolean }) => Promise<{ ok: boolean; error?: string }>;
  deletePortfolioItem: (businessId: string, itemId: string, imagePath: string) => Promise<{ ok: boolean; error?: string }>;

  // Reviews & Notifications
  submitReview: (input: { businessId: string; bookingId: string; rating: number; comment: string }) => Promise<{ ok: boolean; error?: string }>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const EMPTY_STATE: AppState = {
  currentUserId: null,
  users: [],
  businesses: [],
  weddings: [],
  functions: [],
  expenses: [],
  payments: [],
  bookings: [],
  quotations: [],
  tasks: [],
  reviews: [],
  notifications: [],
  activityLogs: [],
  expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
  resources: [],
  availabilityBlocks: [],
  tentativeHolds: [],
  manualPayments: [],
  bookingActivities: [],
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const supabase = useMemo(() => createClient(), []);
  const [state, setState] = useState<AppState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>('disconnected');

  const loadAuthenticatedWorkspace = useCallback(
    async (authUserId: string) => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUserId)
        .single();

      if (!profile) {
        setState((prev) => ({ ...prev, currentUserId: null }));
        return;
      }

      const { data: businesses } = await supabase
        .from('business_profiles')
        .select('*');

      const mappedBusinesses: Business[] = (businesses || []).map((b) => ({
        id: b.id,
        ownerUserId: b.owner_id,
        businessName: b.business_name,
        ownerName: profile.full_name,
        category: b.category as BusinessCategory,
        city: (b.city || 'Lahore') as PakistaniCity,
        address: b.address || '',
        phone: b.phone || '',
        email: b.email || '',
        description: b.description || '',
        startingPrice: 50000,
        rating: 5.0,
        reviewCount: 0,
        logoUrl: b.logo_url || undefined,
        coverImageUrl: b.cover_image_url || undefined,
        portfolioItems: [],
        unavailableDates: [],
        halls: [],
        menuItems: [],
        cateringPackages: [],
        packages: [],
        clothingProducts: [],
        themes: [],
        teamMembers: [],
      }));

      const ownBiz = mappedBusinesses.find((b) => b.ownerUserId === authUserId);
      const userObj: User = {
        id: profile.id,
        name: profile.full_name,
        email: profile.email,
        phone: profile.phone || '',
        password: '',
        role: profile.account_type,
        city: (profile.city || 'Lahore') as PakistaniCity,
        avatarInitials: profile.full_name
          .split(' ')
          .map((p: string) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        businessId: ownBiz?.id,
        createdAt: profile.created_at,
      };

      const { data: weddings } = await supabase.from('weddings').select('*');
      const { data: functions } = await supabase.from('wedding_functions').select('*');
      const { data: expenses } = await supabase.from('expenses').select('*');
      const { data: payments } = await supabase.from('payments').select('*');
      const { data: tasks } = await supabase.from('tasks').select('*');
      const { data: bookings } = await supabase.from('bookings').select('*');
      const { data: services } = await supabase.from('business_services').select('*');
      const { data: packages } = await supabase.from('business_packages').select('*');
      const { data: bookingRequests } = await supabase.from('booking_requests').select('*');
      const { data: quotations } = await supabase.from('quotations').select('*');
      const { data: reviews } = await supabase.from('reviews').select('*');
      const { data: notifications } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
      const { data: resources } = await supabase.from('business_resources').select('*');
      const { data: availabilityBlocks } = await supabase.from('availability_blocks').select('*');
      const { data: tentativeHolds } = await supabase.from('tentative_holds').select('*');
      const { data: manualPayments } = await supabase.from('manual_booking_payments').select('*');
      const { data: bookingActivities } = await supabase.from('booking_activity_history').select('*').order('created_at', { ascending: false });
      const { data: portfolioItems } = await supabase.from('business_portfolio_items').select('*').order('display_order', { ascending: true });

      for (const biz of mappedBusinesses) {
        const bizSvcs = (services || []).filter((s) => s.business_id === biz.id);
        const bizPkgs = (packages || []).filter((p) => p.business_id === biz.id);
        biz.halls = bizSvcs.filter((s) => s.service_type === 'HallSpace').map((s) => ({ ...(s.metadata || {}), id: s.id, name: s.name, perEventPrice: Number(s.base_price) }));
        biz.menuItems = bizSvcs.filter((s) => String(s.service_type || '').startsWith('MenuItem:')).map((s) => ({ id: s.id, name: s.name, category: (String(s.service_type).split(':')[1] || 'Other') as MenuItem['category'], pricePerHead: Number(s.base_price) }));
        biz.clothingProducts = bizSvcs.filter((s) => String(s.service_type || '').startsWith('Clothing:')).map((s) => ({ ...(s.metadata || {}), id: s.id, name: s.name, price: Number(s.base_price) }));
        biz.packages = bizPkgs.map((p) => ({ id: p.id, name: p.name, description: p.description || '', price: Number(p.price), priceUnit: 'per-event', deliverables: Array.isArray(p.inclusions) ? p.inclusions : [], terms: '' }));
        biz.portfolioItems = (portfolioItems || [])
          .filter((pi) => pi.business_id === biz.id)
          .map((pi) => ({
            id: pi.id,
            businessId: pi.business_id,
            title: pi.title,
            description: pi.description || undefined,
            imagePath: pi.image_path,
            imageUrl: pi.image_url,
            displayOrder: pi.display_order,
            isFeatured: pi.is_featured,
          }));
      }

      setState({
        ...EMPTY_STATE,
        currentUserId: userObj.id,
        users: [userObj],
        businesses: mappedBusinesses,
        weddings: (weddings || []).map((w) => ({
          id: w.id,
          plannerId: w.planner_id,
          title: w.title,
          brideName: w.bride_name,
          groomName: w.groom_name,
          clientPhone: '',
          city: (w.city || 'Lahore') as PakistaniCity,
          startDate: w.wedding_date || new Date().toISOString().slice(0, 10),
          endDate: w.wedding_date || new Date().toISOString().slice(0, 10),
          estimatedGuests: Number(w.guest_count || 0),
          originalBudget: Number(w.estimated_budget || 0),
          status: (w.status || 'Active') as Wedding['status'],
          notes: w.notes || '',
          createdAt: w.created_at,
        })),
        functions: (functions || []).map((f) => ({
          id: f.id,
          weddingId: f.wedding_id,
          name: f.name,
          type: (f.function_type || 'Custom') as WeddingFunction['type'],
          date: f.function_date || '',
          startTime: f.start_time || '',
          endTime: f.end_time || '',
          venue: f.venue_details || '',
          guestCount: Number(f.guest_count || 0),
          allocatedBudget: Number(f.budget || 0),
          notes: f.notes || '',
        })),
        expenses: (expenses || []).map((e) => ({
          id: e.id,
          weddingId: e.wedding_id,
          functionId: e.function_id || undefined,
          bookingId: e.booking_id || undefined,
          title: e.description,
          category: e.category,
          estimatedCost: Number(e.amount || 0),
          quotedCost: Number(e.amount || 0),
          agreedCost: Number(e.amount || 0),
          actualCost: Number(e.amount || 0),
          dueDate: e.expense_date,
          createdAt: e.created_at,
        })),
        payments: (payments || []).map((p) => ({
          id: p.id,
          weddingId: p.wedding_id,
          bookingId: p.booking_id || undefined,
          businessId: p.business_id || undefined,
          amount: Number(p.amount || 0),
          paymentDate: p.payment_date,
          method: (p.payment_method || 'Bank Transfer') as Payment['method'],
          type: 'Advance',
          notes: p.notes || '',
        })),
        tasks: (tasks || []).map((t) => ({
          id: t.id,
          weddingId: t.wedding_id,
          functionId: t.function_id || undefined,
          title: t.title,
          dueDate: t.due_date || '',
          priority: (t.priority || 'Medium') as Task['priority'],
          completed: t.status === 'Completed',
        })),
        bookings: [
          ...(bookings || []).map((b) => ({
            id: b.id,
            plannerId: b.planner_id || '',
            weddingId: b.wedding_id || '',
            functionId: b.function_id || undefined,
            businessId: b.business_id,
            bookingSource: (b.booking_source || 'app') as 'app' | 'manual',
            eventTitle: b.event_title || undefined,
            startTime: b.start_time || undefined,
            endTime: b.end_time || undefined,
            allDay: b.all_day ?? true,
            resourceName: b.resource_name || undefined,
            customerName: b.customer_name || undefined,
            customerPhone: b.customer_phone || undefined,
            eventType: b.event_type || undefined,
            advanceAmount: Number(b.advance_amount || 0),
            status: (b.status || 'Confirmed') as BookingStatus,
            eventDate: b.booking_date,
            agreedAmount: Number(b.agreed_amount || 0),
            notes: b.notes || '',
            createdAt: b.created_at,
            updatedAt: b.updated_at,
          })),
          ...(bookingRequests || [])
            .filter((r) => r.status !== 'Accepted')
            .map((r) => ({
              id: r.id,
              plannerId: r.planner_id,
              weddingId: r.wedding_id,
              functionId: r.function_id || undefined,
              businessId: r.business_id,
              status: (r.status === 'Quoted' ? 'Quotation Received' : 'Inquiry') as BookingStatus,
              eventDate: r.requested_date,
              guestCount: Number(r.guest_count || 0),
              notes: r.requirements || '',
              createdAt: r.created_at,
              updatedAt: r.updated_at,
            })),
        ],
        quotations: (quotations || []).map((q) => ({
          id: q.id,
          bookingId: q.booking_request_id,
          weddingId: '',
          businessId: q.business_id,
          title: 'Quotation',
          items: [{ description: q.notes || 'Service', quantity: 1, unitPrice: Number(q.total_amount) }],
          discount: Number(q.discount || 0),
          paymentTerms: q.notes || '',
          validUntil: q.valid_until || '',
          status: (q.status || 'Sent') as Quotation['status'],
          createdAt: q.created_at,
        })),
        reviews: (reviews || []).map((r) => ({
          id: r.id,
          businessId: r.business_id,
          authorName: 'Verified Planner',
          rating: Number(r.rating),
          comment: r.comment || '',
          createdAt: r.created_at,
        })),
        notifications: (notifications || []).map((n) => ({
          id: n.id,
          userId: n.recipient_id,
          title: n.title,
          message: n.message,
          read: !!n.is_read,
          createdAt: n.created_at,
        })),
        resources: (resources || []).map((r) => ({
          id: r.id,
          businessId: r.business_id,
          name: r.name,
          resourceType: r.resource_type,
          description: r.description || undefined,
          capacity: r.capacity,
          quantity: r.quantity,
          isActive: r.is_active,
        })),
        availabilityBlocks: (availabilityBlocks || []).map((b) => ({
          id: b.id,
          businessId: b.business_id,
          resourceId: b.resource_id || undefined,
          title: b.title,
          blockDate: b.block_date,
          startTime: b.start_time || undefined,
          endTime: b.end_time || undefined,
          allDay: b.all_day,
          reason: b.reason,
          notes: b.notes || undefined,
        })),
        tentativeHolds: (tentativeHolds || []).map((h) => ({
          id: h.id,
          businessId: h.business_id,
          resourceId: h.resource_id || undefined,
          title: h.title,
          holdDate: h.hold_date,
          startTime: h.start_time || undefined,
          endTime: h.end_time || undefined,
          expiresAt: h.expires_at,
          status: h.status,
        })),
        manualPayments: (manualPayments || []).map((mp) => ({
          id: mp.id,
          bookingId: mp.booking_id,
          businessId: mp.business_id,
          amount: Number(mp.amount),
          paymentMethod: mp.payment_method,
          paymentDate: mp.payment_date,
          notes: mp.notes || undefined,
        })),
        bookingActivities: (bookingActivities || []).map((a) => ({
          id: a.id,
          businessId: a.business_id,
          bookingId: a.booking_id || undefined,
          action: a.action,
          summary: a.summary || undefined,
          createdAt: a.created_at,
        })),
      });
    },
    [supabase]
  );

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      if (data.user) {
        loadAuthenticatedWorkspace(data.user.id).finally(() => setHydrated(true));
      } else {
        setHydrated(true);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadAuthenticatedWorkspace(session.user.id);
      } else {
        setState(EMPTY_STATE);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase, loadAuthenticatedWorkspace]);

  useEffect(() => {
    if (!state.currentUserId) {
      setRealtimeStatus('disconnected');
      return;
    }
    const uid = state.currentUserId;
    const unsubscribe = subscribeWorkspaceRealtime({
      userId: uid,
      onStatusChange: setRealtimeStatus,
      onNotificationsChange: async () => {
        const { data } = await supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false });
        if (data) {
          setState((prev) => ({
            ...prev,
            notifications: data.map((n) => ({
              id: n.id,
              userId: n.recipient_id,
              title: n.title,
              message: n.message,
              read: !!n.is_read,
              createdAt: n.created_at,
            })),
          }));
        }
      },
      onBookingsChange: () => {
        loadAuthenticatedWorkspace(uid);
      },
      onAvailabilityChange: async () => {
        const [{ data: blks }, { data: hlds }] = await Promise.all([
          supabase.from('availability_blocks').select('*'),
          supabase.from('tentative_holds').select('*'),
        ]);
        setState((prev) => ({
          ...prev,
          availabilityBlocks: (blks || []).map((b) => ({
            id: b.id,
            businessId: b.business_id,
            resourceId: b.resource_id || undefined,
            title: b.title,
            blockDate: b.block_date,
            startTime: b.start_time || undefined,
            endTime: b.end_time || undefined,
            allDay: b.all_day,
            reason: b.reason,
            notes: b.notes || undefined,
          })),
          tentativeHolds: (hlds || []).map((h) => ({
            id: h.id,
            businessId: h.business_id,
            resourceId: h.resource_id || undefined,
            title: h.title,
            holdDate: h.hold_date,
            startTime: h.start_time || undefined,
            endTime: h.end_time || undefined,
            expiresAt: h.expires_at,
            status: h.status,
          })),
        }));
      },
      onActivityChange: async () => {
        const { data } = await supabase
          .from('booking_activity_history')
          .select('*')
          .order('created_at', { ascending: false });
        if (data) {
          setState((prev) => ({
            ...prev,
            bookingActivities: data.map((a) => ({
              id: a.id,
              businessId: a.business_id,
              bookingId: a.booking_id || undefined,
              action: a.action,
              summary: a.summary || undefined,
              createdAt: a.created_at,
            })),
          }));
        }
      },
      onReviewsChange: async () => {
        const { data } = await supabase.from('reviews').select('*');
        if (data) {
          setState((prev) => ({
            ...prev,
            reviews: data.map((r) => ({
              id: r.id,
              businessId: r.business_id,
              authorName: 'Verified Planner',
              rating: Number(r.rating),
              comment: r.comment || '',
              createdAt: r.created_at,
            })),
          }));
        }
      },
    });
    return unsubscribe;
  }, [state.currentUserId, supabase, loadAuthenticatedWorkspace]);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) || null;
  const currentBusiness =
    currentUser?.role === 'business' && currentUser.businessId
      ? state.businesses.find((b) => b.id === currentUser.businessId) || null
      : null;

  const login: AppContextValue['login'] = useCallback(
    async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { ok: false, error: error.message };
      if (data.user) await loadAuthenticatedWorkspace(data.user.id);
      return { ok: true };
    },
    [supabase, loadAuthenticatedWorkspace]
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setState(EMPTY_STATE);
  }, [supabase]);

  const resetPassword: AppContextValue['resetPassword'] = useCallback(
    async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    [supabase]
  );

  const registerPlanner: AppContextValue['registerPlanner'] = useCallback(
    async (input) => {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
      });
      if (error) return { ok: false, error: error.message };
      if (!data.user) return { ok: false, error: 'Registration failed.' };

      const { error: profileErr } = await supabase.from('profiles').insert({
        id: data.user.id,
        full_name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        city: input.city,
        account_type: 'planner',
      });
      if (profileErr) return { ok: false, error: profileErr.message };

      if (!data.session) return { ok: true, needsVerification: true };
      await loadAuthenticatedWorkspace(data.user.id);
      return { ok: true };
    },
    [supabase, loadAuthenticatedWorkspace]
  );

  const registerBusiness: AppContextValue['registerBusiness'] = useCallback(
    async (input) => {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
      });
      if (error) return { ok: false, error: error.message };
      if (!data.user) return { ok: false, error: 'Registration failed.' };

      const { error: profileErr } = await supabase.from('profiles').insert({
        id: data.user.id,
        full_name: input.ownerName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        city: input.city,
        account_type: 'business',
      });
      if (profileErr) return { ok: false, error: profileErr.message };

      const { error: bizErr } = await supabase.from('business_profiles').insert({
        owner_id: data.user.id,
        business_name: input.businessName.trim(),
        category: input.category,
        email: input.email.trim(),
        phone: input.phone.trim(),
        city: input.city,
        status: 'active',
      });
      if (bizErr) return { ok: false, error: bizErr.message };

      if (!data.session) return { ok: true, needsVerification: true };
      await loadAuthenticatedWorkspace(data.user.id);
      return { ok: true };
    },
    [supabase, loadAuthenticatedWorkspace]
  );

  const resetDemoData = useCallback(() => {
    appRepository.reset();
  }, []);

  const exportBackup = useCallback(() => JSON.stringify(state, null, 2), [state]);
  const importBackup = useCallback((json: string) => {
    const parsed = JSON.parse(json) as Partial<AppState>;
    setState((prev) => ({ ...prev, ...parsed }));
  }, []);

  const addWedding: AppContextValue['addWedding'] = useCallback(
    (w) => {
      const tempId = generateId('wed');
      const created: Wedding = {
        ...w,
        id: tempId,
        plannerId: currentUser?.id || '',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, weddings: [created, ...prev.weddings] }));
      if (currentUser) {
        supabase
          .from('weddings')
          .insert({
            planner_id: currentUser.id,
            title: w.title,
            bride_name: w.brideName,
            groom_name: w.groomName,
            wedding_date: w.startDate,
            city: w.city,
            guest_count: w.estimatedGuests,
            estimated_budget: w.originalBudget,
            status: 'Active',
          })
          .select()
          .single()
          .then(({ data }) => {
            if (data) {
              setState((prev) => ({
                ...prev,
                weddings: prev.weddings.map((item) =>
                  item.id === tempId ? { ...item, id: data.id } : item
                ),
              }));
            }
          });
      }
      return created;
    },
    [currentUser, supabase]
  );

  const updateWedding: AppContextValue['updateWedding'] = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      weddings: prev.weddings.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  }, []);

  const deleteWedding: AppContextValue['deleteWedding'] = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        weddings: prev.weddings.filter((w) => w.id !== id),
      }));
      supabase.from('weddings').delete().eq('id', id);
    },
    [supabase]
  );

  const addFunction: AppContextValue['addFunction'] = useCallback(
    (fn) => {
      const created: WeddingFunction = { ...fn, id: generateId('fn') };
      setState((prev) => ({ ...prev, functions: [...prev.functions, created] }));
      supabase.from('wedding_functions').insert({
        wedding_id: fn.weddingId,
        name: fn.name,
        function_type: fn.type,
        function_date: fn.date,
        start_time: fn.startTime,
        end_time: fn.endTime,
        venue_details: fn.venue,
        guest_count: fn.guestCount,
        budget: fn.allocatedBudget,
      });
      return created;
    },
    [supabase]
  );

  const deleteFunction: AppContextValue['deleteFunction'] = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        functions: prev.functions.filter((f) => f.id !== id),
      }));
      supabase.from('wedding_functions').delete().eq('id', id);
    },
    [supabase]
  );

  const addExpense: AppContextValue['addExpense'] = useCallback(
    (exp) => {
      const created: Expense = {
        ...exp,
        id: generateId('exp'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, expenses: [created, ...prev.expenses] }));
      supabase.from('expenses').insert({
        wedding_id: exp.weddingId,
        function_id: exp.functionId || null,
        category: exp.category,
        description: exp.title,
        amount: exp.actualCost || exp.agreedCost || exp.estimatedCost,
        expense_date: exp.dueDate || new Date().toISOString().slice(0, 10),
      });
      return created;
    },
    [supabase]
  );

  const deleteExpense: AppContextValue['deleteExpense'] = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
      supabase.from('expenses').delete().eq('id', id);
    },
    [supabase]
  );

  const addPayment: AppContextValue['addPayment'] = useCallback(
    (pay) => {
      const created: Payment = { ...pay, id: generateId('pay') };
      setState((prev) => ({ ...prev, payments: [created, ...prev.payments] }));
      if (currentUser) {
        supabase.from('payments').insert({
          wedding_id: pay.weddingId,
          planner_id: currentUser.id,
          booking_id: pay.bookingId || null,
          business_id: pay.businessId || null,
          amount: pay.amount,
          payment_date: pay.paymentDate,
          payment_method: pay.method,
          notes: pay.notes,
        });
      }
      return created;
    },
    [currentUser, supabase]
  );

  const addTask: AppContextValue['addTask'] = useCallback(
    (task) => {
      const created: Task = { ...task, id: generateId('tsk') };
      setState((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
      supabase.from('tasks').insert({
        wedding_id: task.weddingId,
        function_id: task.functionId || null,
        title: task.title,
        due_date: task.dueDate || null,
        priority: task.priority,
        status: task.completed ? 'Completed' : 'Pending',
      });
    },
    [supabase]
  );

  const toggleTask = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (target) {
          supabase
            .from('tasks')
            .update({ status: !target.completed ? 'Completed' : 'Pending' })
            .eq('id', id);
        }
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        };
      });
    },
    [supabase]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      supabase.from('tasks').delete().eq('id', id);
    },
    [supabase]
  );

  const createBooking: AppContextValue['createBooking'] = useCallback(
    (input) => {
      const now = new Date().toISOString();
      const created: Booking = {
        ...input,
        id: generateId('bk'),
        plannerId: currentUser?.id || '',
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({ ...prev, bookings: [created, ...prev.bookings] }));
      if (currentUser && input.businessId) {
        supabase.from('booking_requests').insert({
          planner_id: currentUser.id,
          business_id: input.businessId,
          wedding_id: input.weddingId,
          function_id: input.functionId || null,
          requested_date: input.eventDate,
          guest_count: input.guestCount || 0,
          requirements: input.notes,
          status: 'Pending',
        });
      }
      return created;
    },
    [currentUser, supabase]
  );

  const updateBookingStatus = useCallback((bookingId: string, status: BookingStatus, agreedAmount?: number) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status, agreedAmount: agreedAmount ?? b.agreedAmount } : b
      ),
    }));
  }, []);

  const sendQuotation: AppContextValue['sendQuotation'] = useCallback(
    (bookingId, items, discount, paymentTerms) => {
      const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
      const total = Math.max(0, subtotal - discount);
      const booking = state.bookings.find((b) => b.id === bookingId);

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'Quotation Received', quotedAmount: total } : b
        ),
      }));

      if (booking && booking.businessId) {
        supabase
          .from('quotations')
          .insert({
            booking_request_id: bookingId,
            business_id: booking.businessId,
            planner_id: booking.plannerId,
            subtotal,
            discount,
            tax: 0,
            total_amount: total,
            notes: paymentTerms,
            status: 'Sent',
          })
          .select()
          .single()
          .then(({ data }) => {
            if (data) {
              supabase.from('quotation_items').insert(
                items.map((i) => ({
                  quotation_id: data.id,
                  description: i.description,
                  quantity: i.quantity,
                  unit_price: i.unitPrice,
                  total_price: i.quantity * i.unitPrice,
                }))
              );
              supabase
                .from('booking_requests')
                .update({ status: 'Quoted' })
                .eq('id', bookingId);
            }
          });
      }
    },
    [state.bookings, supabase]
  );

  const acceptQuotation = useCallback(
    (quotationId: string) => {
      supabase.rpc('accept_quotation_and_confirm_booking', { p_quotation_id: quotationId });
      setState((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) =>
          q.id === quotationId ? { ...q, status: 'Accepted' } : q
        ),
      }));
    },
    [supabase]
  );

  const rejectQuotation = useCallback(
    (quotationId: string) => {
      supabase.from('quotations').update({ status: 'Rejected' }).eq('id', quotationId);
      setState((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) =>
          q.id === quotationId ? { ...q, status: 'Rejected' } : q
        ),
      }));
    },
    [supabase]
  );

  const updateBusiness: AppContextValue['updateBusiness'] = useCallback((businessId, patch) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) => (b.id === businessId ? { ...b, ...patch } : b)),
    }));
  }, []);

  const addHallSpace: AppContextValue['addHallSpace'] = useCallback(
    (businessId, hall) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId ? { ...b, halls: [...b.halls, { ...hall, id: generateId('hall') }] } : b
        ),
      }));
      supabase.from('business_services').insert({
        business_id: businessId,
        name: hall.name,
        service_type: 'HallSpace',
        base_price: hall.perEventPrice,
        price_type: 'Per event',
        metadata: hall,
      });
    },
    [supabase]
  );

  const addMenuItem: AppContextValue['addMenuItem'] = useCallback(
    (businessId, item) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId ? { ...b, menuItems: [...b.menuItems, { ...item, id: generateId('mi') }] } : b
        ),
      }));
      supabase.from('business_services').insert({
        business_id: businessId,
        name: item.name,
        service_type: `MenuItem:${item.category}`,
        base_price: item.pricePerHead,
        price_type: 'Per person',
        metadata: item,
      });
    },
    [supabase]
  );

  const deleteMenuItem: AppContextValue['deleteMenuItem'] = useCallback(
    (businessId, itemId) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId ? { ...b, menuItems: b.menuItems.filter((m) => m.id !== itemId) } : b
        ),
      }));
      supabase.from('business_services').delete().eq('id', itemId);
    },
    [supabase]
  );

  const addCateringPackage: AppContextValue['addCateringPackage'] = useCallback(
    (businessId, pkg) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId
            ? { ...b, cateringPackages: [...b.cateringPackages, { ...pkg, id: generateId('catpkg') }] }
            : b
        ),
      }));
      supabase.from('business_packages').insert({
        business_id: businessId,
        name: pkg.name,
        description: pkg.description,
        price: pkg.pricePerHead,
        minimum_guests: pkg.minGuests,
        inclusions: pkg.includedItems,
      });
    },
    [supabase]
  );

  const addServicePackage: AppContextValue['addServicePackage'] = useCallback(
    (businessId, pkg) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId ? { ...b, packages: [...b.packages, { ...pkg, id: generateId('pkg') }] } : b
        ),
      }));
      supabase.from('business_packages').insert({
        business_id: businessId,
        name: pkg.name,
        description: pkg.description,
        price: pkg.price,
        inclusions: pkg.deliverables,
      });
    },
    [supabase]
  );

  const addClothingProduct: AppContextValue['addClothingProduct'] = useCallback(
    (businessId, product) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId
            ? { ...b, clothingProducts: [...b.clothingProducts, { ...product, id: generateId('clo') }] }
            : b
        ),
      }));
      supabase.from('business_services').insert({
        business_id: businessId,
        name: product.name,
        service_type: `Clothing:${product.type}`,
        base_price: product.price,
        price_type: 'Fixed',
        metadata: product,
      });
    },
    [supabase]
  );

  const toggleUnavailableDate: AppContextValue['toggleUnavailableDate'] = useCallback((businessId, date) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) => {
        if (b.id !== businessId) return b;
        const exists = b.unavailableDates.includes(date);
        return {
          ...b,
          unavailableDates: exists
            ? b.unavailableDates.filter((d) => d !== date)
            : [...b.unavailableDates, date],
        };
      }),
    }));
  }, []);

  const addManualBooking: AppContextValue['addManualBooking'] = useCallback(
    async (input) => {
      const { data, error } = await supabase.rpc('create_manual_booking_safe', {
        p_business_id: input.businessId,
        p_event_title: input.eventTitle,
        p_booking_date: input.eventDate,
        p_start_time: input.startTime || null,
        p_end_time: input.endTime || null,
        p_all_day: input.allDay ?? true,
        p_resource_name: input.resourceName || null,
        p_customer_name: input.customerName || null,
        p_customer_phone: input.customerPhone || null,
        p_event_type: input.eventType || 'Wedding',
        p_agreed_amount: input.agreedAmount || 0,
        p_advance_amount: input.advanceAmount || 0,
        p_notes: input.notes || null,
      });
      if (error) return { ok: false, error: error.message };
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        bookings: [
          {
            id: String(data || generateId('mbk')),
            plannerId: '',
            weddingId: '',
            businessId: input.businessId,
            bookingSource: 'manual',
            eventTitle: input.eventTitle,
            eventDate: input.eventDate,
            startTime: input.startTime,
            endTime: input.endTime,
            allDay: input.allDay ?? true,
            resourceName: input.resourceName,
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            eventType: input.eventType || 'Wedding',
            agreedAmount: input.agreedAmount || 0,
            advanceAmount: input.advanceAmount || 0,
            status: 'Confirmed',
            notes: input.notes || '',
            createdAt: now,
            updatedAt: now,
          },
          ...prev.bookings,
        ],
      }));
      return { ok: true };
    },
    [supabase]
  );

  const cancelManualBooking = useCallback(
    (bookingId: string) => {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'Cancelled' } : b
        ),
      }));
      supabase.from('bookings').update({ status: 'Cancelled' }).eq('id', bookingId);
    },
    [supabase]
  );

  const rescheduleManualBooking: AppContextValue['rescheduleManualBooking'] = useCallback(
    async (input) => {
      const { error } = await supabase.rpc('reschedule_manual_booking_safe', {
        p_booking_id: input.bookingId,
        p_new_date: input.newDate,
        p_new_start_time: input.newStartTime || null,
        p_new_end_time: input.newEndTime || null,
        p_new_all_day: input.newAllDay ?? true,
        p_new_resource_name: input.newResourceName || null,
      });
      if (error) return { ok: false, error: error.message };
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === input.bookingId
            ? { ...b, eventDate: input.newDate, startTime: input.newStartTime, endTime: input.newEndTime, allDay: input.newAllDay ?? true, resourceName: input.newResourceName }
            : b
        ),
      }));
      return { ok: true };
    },
    [supabase]
  );

  const addBusinessResource: AppContextValue['addBusinessResource'] = useCallback(
    async (input) => {
      const { data, error } = await supabase
        .from('business_resources')
        .insert({
          business_id: input.businessId,
          name: input.name,
          resource_type: input.resourceType,
          description: input.description || null,
          capacity: input.capacity,
          quantity: input.quantity,
          is_active: true,
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      if (data) {
        setState((prev) => ({
          ...prev,
          resources: [
            ...prev.resources,
            {
              id: data.id,
              businessId: data.business_id,
              name: data.name,
              resourceType: data.resource_type,
              description: data.description || undefined,
              capacity: data.capacity,
              quantity: data.quantity,
              isActive: data.is_active,
            },
          ],
        }));
      }
      return { ok: true };
    },
    [supabase]
  );

  const toggleBusinessResource = useCallback(
    (resourceId: string, isActive: boolean) => {
      setState((prev) => ({
        ...prev,
        resources: prev.resources.map((r) => (r.id === resourceId ? { ...r, isActive } : r)),
      }));
      supabase.from('business_resources').update({ is_active: isActive }).eq('id', resourceId);
    },
    [supabase]
  );

  const addAvailabilityBlock: AppContextValue['addAvailabilityBlock'] = useCallback(
    async (input) => {
      const { data, error } = await supabase
        .from('availability_blocks')
        .insert({
          business_id: input.businessId,
          resource_id: input.resourceId || null,
          title: input.title,
          block_date: input.blockDate,
          start_time: input.startTime || null,
          end_time: input.endTime || null,
          all_day: input.allDay,
          reason: input.reason,
          notes: input.notes || null,
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      if (data) {
        setState((prev) => ({
          ...prev,
          availabilityBlocks: [
            ...prev.availabilityBlocks,
            {
              id: data.id,
              businessId: data.business_id,
              resourceId: data.resource_id || undefined,
              title: data.title,
              blockDate: data.block_date,
              startTime: data.start_time || undefined,
              endTime: data.end_time || undefined,
              allDay: data.all_day,
              reason: data.reason,
              notes: data.notes || undefined,
            },
          ],
        }));
      }
      return { ok: true };
    },
    [supabase]
  );

  const deleteAvailabilityBlock = useCallback(
    (blockId: string) => {
      setState((prev) => ({
        ...prev,
        availabilityBlocks: prev.availabilityBlocks.filter((b) => b.id !== blockId),
      }));
      supabase.from('availability_blocks').delete().eq('id', blockId);
    },
    [supabase]
  );

  const addTentativeHold: AppContextValue['addTentativeHold'] = useCallback(
    async (input) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated' };
      const { data, error } = await supabase
        .from('tentative_holds')
        .insert({
          business_id: input.businessId,
          resource_id: input.resourceId || null,
          created_by: currentUser.id,
          title: input.title,
          hold_date: input.holdDate,
          start_time: input.startTime || null,
          end_time: input.endTime || null,
          expires_at: input.expiresAt,
          status: 'Active',
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      if (data) {
        setState((prev) => ({
          ...prev,
          tentativeHolds: [
            ...prev.tentativeHolds,
            {
              id: data.id,
              businessId: data.business_id,
              resourceId: data.resource_id || undefined,
              title: data.title,
              holdDate: data.hold_date,
              startTime: data.start_time || undefined,
              endTime: data.end_time || undefined,
              expiresAt: data.expires_at,
              status: data.status,
            },
          ],
        }));
      }
      return { ok: true };
    },
    [currentUser, supabase]
  );

  const cancelTentativeHold = useCallback(
    (holdId: string) => {
      setState((prev) => ({
        ...prev,
        tentativeHolds: prev.tentativeHolds.map((h) =>
          h.id === holdId ? { ...h, status: 'Cancelled' } : h
        ),
      }));
      supabase.from('tentative_holds').update({ status: 'Cancelled' }).eq('id', holdId);
    },
    [supabase]
  );

  const addManualBookingPayment: AppContextValue['addManualBookingPayment'] = useCallback(
    async (input) => {
      const { data, error } = await supabase
        .from('manual_booking_payments')
        .insert({
          booking_id: input.bookingId,
          business_id: input.businessId,
          amount: input.amount,
          payment_method: input.paymentMethod,
          payment_date: input.paymentDate,
          notes: input.notes || null,
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      if (data) {
        setState((prev) => ({
          ...prev,
          manualPayments: [
            ...prev.manualPayments,
            {
              id: data.id,
              bookingId: data.booking_id,
              businessId: data.business_id,
              amount: Number(data.amount),
              paymentMethod: data.payment_method,
              paymentDate: data.payment_date,
              notes: data.notes || undefined,
            },
          ],
        }));
      }
      return { ok: true };
    },
    [supabase]
  );

  const uploadBusinessLogo: AppContextValue['uploadBusinessLogo'] = useCallback(
    async (businessId, file) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated' };
      const up = await uploadBusinessImage({ bucket: 'business-assets', userId: currentUser.id, folder: 'logo', file, maxMb: 5 });
      if (!up.ok) return up;
      const { error } = await supabase.from('business_profiles').update({ logo_url: up.publicUrl }).eq('id', businessId);
      if (error) return { ok: false, error: error.message };
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) => (b.id === businessId ? { ...b, logoUrl: up.publicUrl } : b)),
      }));
      return { ok: true };
    },
    [currentUser, supabase]
  );

  const uploadBusinessCover: AppContextValue['uploadBusinessCover'] = useCallback(
    async (businessId, file) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated' };
      const up = await uploadBusinessImage({ bucket: 'business-assets', userId: currentUser.id, folder: 'cover', file, maxMb: 8 });
      if (!up.ok) return up;
      const { error } = await supabase.from('business_profiles').update({ cover_image_url: up.publicUrl }).eq('id', businessId);
      if (error) return { ok: false, error: error.message };
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) => (b.id === businessId ? { ...b, coverImageUrl: up.publicUrl } : b)),
      }));
      return { ok: true };
    },
    [currentUser, supabase]
  );

  const addPortfolioItem: AppContextValue['addPortfolioItem'] = useCallback(
    async (input) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated' };
      const up = await uploadBusinessImage({ bucket: 'business-portfolios', userId: currentUser.id, folder: 'portfolio', file: input.file, maxMb: 8 });
      if (!up.ok) return up;
      const { data, error } = await supabase
        .from('business_portfolio_items')
        .insert({
          business_id: input.businessId,
          title: input.title,
          description: input.description || null,
          image_path: up.path,
          image_url: up.publicUrl,
          is_featured: !!input.isFeatured,
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      if (data) {
        setState((prev) => ({
          ...prev,
          businesses: prev.businesses.map((b) =>
            b.id === input.businessId
              ? {
                  ...b,
                  portfolioItems: [
                    ...(b.portfolioItems || []),
                    {
                      id: data.id,
                      businessId: data.business_id,
                      title: data.title,
                      description: data.description || undefined,
                      imagePath: data.image_path,
                      imageUrl: data.image_url,
                      displayOrder: data.display_order,
                      isFeatured: data.is_featured,
                    },
                  ],
                }
              : b
          ),
        }));
      }
      return { ok: true };
    },
    [currentUser, supabase]
  );

  const deletePortfolioItem: AppContextValue['deletePortfolioItem'] = useCallback(
    async (businessId, itemId, imagePath) => {
      const rem = await deleteStorageObject('business-portfolios', imagePath);
      if (!rem.ok) return { ok: false, error: rem.error || 'Storage delete failed' };
      const { error } = await supabase.from('business_portfolio_items').delete().eq('id', itemId);
      if (error) return { ok: false, error: error.message };
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId
            ? { ...b, portfolioItems: (b.portfolioItems || []).filter((p) => p.id !== itemId) }
            : b
        ),
      }));
      return { ok: true };
    },
    [supabase]
  );

  const submitReview: AppContextValue['submitReview'] = useCallback(
    async (input) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated' };
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          business_id: input.businessId,
          planner_id: currentUser.id,
          booking_id: input.bookingId,
          rating: input.rating,
          comment: input.comment,
        })
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      if (data) {
        setState((prev) => ({
          ...prev,
          reviews: [
            {
              id: data.id,
              businessId: data.business_id,
              authorName: currentUser.name,
              rating: Number(data.rating),
              comment: data.comment || '',
              createdAt: data.created_at,
            },
            ...prev.reviews,
          ],
        }));
      }
      return { ok: true };
    },
    [currentUser, supabase]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
      supabase.from('notifications').update({ is_read: true }).eq('id', id);
    },
    [supabase]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    supabase.from('notifications').update({ is_read: true }).eq('recipient_id', currentUser.id);
  }, [currentUser, supabase]);

  void SEED_DATA;

  return (
    <AppContext.Provider
      value={{
        state,
        hydrated,
        realtimeStatus,
        currentUser,
        currentBusiness,
        login,
        logout,
        resetPassword,
        registerPlanner,
        registerBusiness,
        resetDemoData,
        exportBackup,
        importBackup,
        addWedding,
        updateWedding,
        deleteWedding,
        addFunction,
        deleteFunction,
        addExpense,
        deleteExpense,
        addPayment,
        addTask,
        toggleTask,
        deleteTask,
        createBooking,
        updateBookingStatus,
        sendQuotation,
        acceptQuotation,
        rejectQuotation,
        updateBusiness,
        addHallSpace,
        addMenuItem,
        deleteMenuItem,
        addCateringPackage,
        addServicePackage,
        addClothingProduct,
        toggleUnavailableDate,
        addManualBooking,
        cancelManualBooking,
        rescheduleManualBooking,
        addBusinessResource,
        toggleBusinessResource,
        addAvailabilityBlock,
        deleteAvailabilityBlock,
        addTentativeHold,
        cancelTentativeHold,
        addManualBookingPayment,
        uploadBusinessLogo,
        uploadBusinessCover,
        addPortfolioItem,
        deletePortfolioItem,
        submitReview,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

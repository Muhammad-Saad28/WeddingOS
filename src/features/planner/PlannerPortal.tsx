'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { PortalShell, NavItem } from '@/components/layout/PortalShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import {
  IconBarChart,
  IconCalendar,
  IconCheck,
  IconCheckSquare,
  IconClipboard,
  IconCreditCard,
  IconDownload,
  IconHeart,
  IconHome,
  IconPlus,
  IconSearch,
  IconSettings,
  IconSparkles,
  IconStar,
  IconStore,
  IconTrash,
  IconWallet,
} from '@/components/ui/Icons';
import {
  calculateExpensePaid,
  calculateFunctionFinancials,
  calculateWeddingFinancials,
} from '@/lib/calculations/finance';
import { downloadCSV, formatDatePK, formatPKR } from '@/lib/formatting';
import { Business, BusinessCategory, FunctionType, PakistaniCity, PaymentMethod } from '@/types';
import { LeaveReviewModal } from './components/LeaveReviewModal';

const CITIES: PakistaniCity[] = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
];

const FUNCTION_TYPES: FunctionType[] = ['Dholki', 'Mayun', 'Mehndi', 'Baraat', 'Walima', 'Custom'];
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Bank Transfer', 'Easypaisa', 'JazzCash', 'Other'];

export const PlannerPortal: React.FC = () => {
  const {
    state,
    currentUser,
    addWedding,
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
    acceptQuotation,
    rejectQuotation,
    resetDemoData,
    exportBackup,
    importBackup,
  } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const myWeddings = useMemo(
    () => state.weddings.filter((w) => w.plannerId === currentUser?.id || state.weddings.length > 0),
    [state.weddings, currentUser]
  );

  const [selectedWeddingId, setSelectedWeddingId] = useState<string>(myWeddings[0]?.id || '');
  const activeWedding = myWeddings.find((w) => w.id === selectedWeddingId) || myWeddings[0] || null;

  const weddingFunctions = useMemo(
    () => (activeWedding ? state.functions.filter((f) => f.weddingId === activeWedding.id) : []),
    [state.functions, activeWedding]
  );
  const weddingExpenses = useMemo(
    () => (activeWedding ? state.expenses.filter((e) => e.weddingId === activeWedding.id) : []),
    [state.expenses, activeWedding]
  );
  const weddingPayments = useMemo(
    () => (activeWedding ? state.payments.filter((p) => p.weddingId === activeWedding.id) : []),
    [state.payments, activeWedding]
  );
  const weddingBookings = useMemo(
    () => (activeWedding ? state.bookings.filter((b) => b.weddingId === activeWedding.id) : []),
    [state.bookings, activeWedding]
  );
  const weddingTasks = useMemo(
    () => (activeWedding ? state.tasks.filter((t) => t.weddingId === activeWedding.id) : []),
    [state.tasks, activeWedding]
  );

  const financials = useMemo(() => {
    if (!activeWedding) return null;
    return calculateWeddingFinancials(activeWedding, state.functions, state.expenses, state.payments);
  }, [activeWedding, state.functions, state.expenses, state.payments]);

  // Modals
  const [weddingModalOpen, setWeddingModalOpen] = useState(false);
  const [fnModalOpen, setFnModalOpen] = useState(false);
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [externalModalOpen, setExternalModalOpen] = useState(false);
  const [inquiryBiz, setInquiryBiz] = useState<Business | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{ bookingId: string; businessId: string; businessName: string } | null>(null);

  // Filters
  const [bizSearch, setBizSearch] = useState('');
  const [bizCity, setBizCity] = useState('All');

  // Forms
  const [wForm, setWForm] = useState({
    title: '',
    brideName: '',
    groomName: '',
    clientPhone: '',
    city: 'Lahore' as PakistaniCity,
    startDate: '2027-03-10',
    endDate: '2027-03-13',
    estimatedGuests: 400,
    originalBudget: 3500000,
  });

  const [fnForm, setFnForm] = useState({
    name: '',
    type: 'Mehndi' as FunctionType,
    date: '2027-03-10',
    startTime: '19:30',
    endTime: '23:30',
    venue: '',
    guestCount: 300,
    allocatedBudget: 800000,
  });

  const [expForm, setExpForm] = useState({
    title: '',
    category: 'Venue',
    functionId: '',
    estimatedCost: 0,
    agreedCost: 0,
    actualCost: 0,
    dueDate: '2027-02-15',
  });

  const [payForm, setPayForm] = useState({
    expenseId: '',
    amount: 0,
    paymentDate: new Date().toISOString().slice(0, 10),
    method: 'Bank Transfer' as PaymentMethod,
    type: 'Advance' as 'Advance' | 'Installment' | 'Final',
    notes: '',
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    dueDate: '2027-02-10',
    priority: 'Medium' as 'Low' | 'Medium' | 'High',
    functionId: '',
  });

  const [inquiryForm, setInquiryForm] = useState({
    functionId: '',
    packageName: '',
    guestCount: 350,
    quotedAmount: 0,
    notes: '',
  });

  const [extForm, setExtForm] = useState({
    externalVendorName: '',
    externalVendorCategory: 'Other Wedding Services' as BusinessCategory,
    functionId: '',
    agreedAmount: 150000,
    notes: '',
  });

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
    { id: 'weddings', label: 'Weddings', icon: <IconHeart size={17} />, badge: myWeddings.length },
    { id: 'functions', label: 'Functions', icon: <IconCalendar size={17} />, badge: weddingFunctions.length },
    { id: 'budget', label: 'Budget & Expenses', icon: <IconWallet size={17} /> },
    { id: 'venues', label: 'Venues & Halls', icon: <IconStore size={17} /> },
    { id: 'catering', label: 'Catering & Food', icon: <IconSparkles size={17} /> },
    { id: 'decoration', label: 'Decoration', icon: <IconSparkles size={17} /> },
    { id: 'photography', label: 'Photography', icon: <IconStar size={17} /> },
    { id: 'other-vendors', label: 'Other Vendors', icon: <IconStore size={17} /> },
    { id: 'bookings', label: 'Bookings', icon: <IconClipboard size={17} />, badge: weddingBookings.length },
    { id: 'payments', label: 'Payments', icon: <IconCreditCard size={17} /> },
    { id: 'tasks', label: 'Tasks & Schedule', icon: <IconCheckSquare size={17} /> },
    { id: 'reports', label: 'Reports', icon: <IconBarChart size={17} /> },
    { id: 'settings', label: 'Settings', icon: <IconSettings size={17} /> },
  ];

  const handleCreateWedding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wForm.title.trim()) return;
    const created = addWedding({ ...wForm, status: 'Active' });
    setSelectedWeddingId(created.id);
    setWeddingModalOpen(false);
    setWForm({ ...wForm, title: '', brideName: '', groomName: '' });
    showToast(`Wedding "${created.title}" created.`);
  };

  const handleCreateFunction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWedding || !fnForm.name.trim()) return;
    addFunction({ ...fnForm, weddingId: activeWedding.id });
    setFnModalOpen(false);
    setFnForm({ ...fnForm, name: '', venue: '' });
    showToast('Function added.');
  };

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWedding || !expForm.title.trim()) return;
    addExpense({
      weddingId: activeWedding.id,
      functionId: expForm.functionId || undefined,
      title: expForm.title,
      category: expForm.category,
      estimatedCost: Number(expForm.estimatedCost) || 0,
      quotedCost: Number(expForm.agreedCost) || 0,
      agreedCost: Number(expForm.agreedCost) || 0,
      actualCost: Number(expForm.actualCost) || 0,
      dueDate: expForm.dueDate,
    });
    setExpModalOpen(false);
    showToast('Expense recorded.');
  };

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWedding || payForm.amount <= 0) return;
    addPayment({
      weddingId: activeWedding.id,
      expenseId: payForm.expenseId || undefined,
      amount: Number(payForm.amount),
      paymentDate: payForm.paymentDate,
      method: payForm.method,
      type: payForm.type,
      notes: payForm.notes,
    });
    setPayModalOpen(false);
    setPayForm({ ...payForm, amount: 0, notes: '' });
    showToast('Payment recorded.');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWedding || !taskForm.title.trim()) return;
    addTask({ ...taskForm, weddingId: activeWedding.id, completed: false });
    setTaskModalOpen(false);
    setTaskForm({ ...taskForm, title: '' });
    showToast('Task added.');
  };

  const handleSendBookingInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWedding || !inquiryBiz) return;
    const fn = weddingFunctions.find((f) => f.id === inquiryForm.functionId);
    createBooking({
      weddingId: activeWedding.id,
      functionId: inquiryForm.functionId || undefined,
      businessId: inquiryBiz.id,
      packageName: inquiryForm.packageName || inquiryBiz.category,
      status: 'Inquiry',
      eventDate: fn?.date || activeWedding.startDate,
      guestCount: Number(inquiryForm.guestCount),
      quotedAmount: Number(inquiryForm.quotedAmount) || inquiryBiz.startingPrice,
      notes: inquiryForm.notes || `Inquiry for ${activeWedding.title}`,
    });
    setInquiryBiz(null);
    showToast(`Booking inquiry sent to ${inquiryBiz.businessName}.`);
  };

  const handleAddExternalVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWedding || !extForm.externalVendorName.trim()) return;
    const fn = weddingFunctions.find((f) => f.id === extForm.functionId);
    createBooking({
      weddingId: activeWedding.id,
      functionId: extForm.functionId || undefined,
      externalVendorName: extForm.externalVendorName,
      externalVendorCategory: extForm.externalVendorCategory,
      packageName: 'External Vendor',
      status: 'Confirmed',
      eventDate: fn?.date || activeWedding.startDate,
      agreedAmount: Number(extForm.agreedAmount),
      notes: extForm.notes || 'Manually added external vendor.',
    });
    setExternalModalOpen(false);
    setExtForm({ ...extForm, externalVendorName: '', notes: '' });
    showToast('External vendor added & confirmed.');
  };

  const renderVendorDirectory = (title: string, subtitle: string, categories: BusinessCategory[]) => {
    const list = state.businesses.filter((b) => {
      if (!categories.includes(b.category)) return false;
      if (bizCity !== 'All' && b.city !== bizCity) return false;
      if (bizSearch && !b.businessName.toLowerCase().includes(bizSearch.toLowerCase())) return false;
      return true;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">{title}</h1>
            <p className="text-sm text-[#82747A]">{subtitle}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setExternalModalOpen(true)}>
            <IconPlus size={15} /> Add External Vendor
          </Button>
        </div>

        <Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <IconSearch size={16} className="absolute left-3 top-3 text-[#82747A]" />
              <input
                type="text"
                placeholder="Search registered businesses..."
                value={bizSearch}
                onChange={(e) => setBizSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#E8DCCE] bg-[#FAF6EF]"
              />
            </div>
            <select
              value={bizCity}
              onChange={(e) => setBizCity(e.target.value)}
              className="px-3 py-2 text-sm rounded-xl border border-[#E8DCCE] bg-[#FAF6EF]"
            >
              <option value="All">All Cities</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </Card>

        {list.length === 0 ? (
          <EmptyState
            icon={<IconStore size={22} />}
            title="No Registered Businesses Found"
            description="No registered businesses match your filter, or you can manually add an external vendor."
            actionLabel="Add External Vendor"
            onAction={() => setExternalModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map((b) => (
              <Card key={b.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {b.logoUrl && (
                        <img src={b.logoUrl} alt={b.businessName} className="w-10 h-10 rounded-xl object-cover border border-[#E8DCCE] shrink-0" />
                      )}
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-[#431323]">{b.businessName}</h3>
                        <p className="text-xs text-[#82747A]">{b.category} • {b.city}</p>
                      </div>
                    </div>
                    <Badge variant="gold">★ {b.rating}</Badge>
                  </div>
                  <p className="text-sm text-[#30232A] mt-2">{b.description}</p>

                  {/* Category-specific preview */}
                  {b.halls.length > 0 && (
                    <div className="mt-3 space-y-1 text-xs text-[#82747A]">
                      {b.halls.map((h) => (
                        <div key={h.id} className="flex justify-between p-2 rounded-lg bg-[#FAF6EF]">
                          <span>{h.name} ({h.capacity} guests)</span>
                          <span className="font-semibold text-[#681F36]">{formatPKR(h.perEventPrice)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {b.cateringPackages.length > 0 && (
                    <div className="mt-3 space-y-1 text-xs text-[#82747A]">
                      {b.cateringPackages.map((cp) => (
                        <div key={cp.id} className="flex justify-between p-2 rounded-lg bg-[#FAF6EF]">
                          <span>{cp.name} (Min {cp.minGuests})</span>
                          <span className="font-semibold text-[#681F36]">{formatPKR(cp.pricePerHead)}/head</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {b.packages.length > 0 && (
                    <div className="mt-3 space-y-1 text-xs text-[#82747A]">
                      {b.packages.map((p) => (
                        <div key={p.id} className="flex justify-between p-2 rounded-lg bg-[#FAF6EF]">
                          <span>{p.name}</span>
                          <span className="font-semibold text-[#681F36]">{formatPKR(p.price)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#E8DCCE] flex justify-end">
                  <Button
                    size="sm"
                    onClick={() => {
                      setInquiryBiz(b);
                      setInquiryForm({
                        functionId: weddingFunctions[0]?.id || '',
                        packageName: b.halls[0]?.name || b.cateringPackages[0]?.name || b.packages[0]?.name || b.category,
                        guestCount: activeWedding?.estimatedGuests || 300,
                        quotedAmount: b.halls[0]?.perEventPrice || b.packages[0]?.price || b.startingPrice,
                        notes: '',
                      });
                    }}
                  >
                    Select / Request Quote
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  const headerExtra = activeWedding ? (
    <div className="flex items-center gap-2 mt-0.5">
      <select
        value={activeWedding.id}
        onChange={(e) => setSelectedWeddingId(e.target.value)}
        className="text-sm font-serif font-semibold text-[#30232A] bg-transparent border-none focus:outline-none cursor-pointer"
      >
        {myWeddings.map((w) => (
          <option key={w.id} value={w.id}>
            {w.title} ({w.city})
          </option>
        ))}
      </select>
    </div>
  ) : null;

  return (
    <PortalShell
      portalTitle="Planner Panel"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      headerExtra={headerExtra}
    >
      {/* 1. OVERVIEW (Wedding Workspace Centerpiece) */}
      {activeTab === 'overview' && activeWedding && financials && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#431323]">
                {activeWedding.title} — Wedding Workspace
              </h1>
              <p className="text-sm text-[#82747A] mt-1">
                {activeWedding.city} • {formatDatePK(activeWedding.startDate)} – {formatDatePK(activeWedding.endDate)} • {activeWedding.estimatedGuests} Guests
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setFnModalOpen(true)}>
                <IconPlus size={15} /> Add Function
              </Button>
              <Button size="sm" onClick={() => setWeddingModalOpen(true)}>
                <IconPlus size={15} /> New Wedding
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Budget" value={formatPKR(financials.originalBudget)} subtext={`Allocated: ${formatPKR(financials.allocatedBudget)}`} icon={<IconWallet size={20} />} accent="maroon" />
            <StatCard label="Agreed / Actual" value={formatPKR(Math.max(financials.actualExpenditure, financials.agreedExpenditure))} subtext={`Remaining: ${formatPKR(financials.remainingAvailableBudget)}`} icon={<IconBarChart size={20} />} accent="gold" />
            <StatCard label="Total Paid" value={formatPKR(financials.totalPaid)} subtext={`${weddingPayments.length} payments`} icon={<IconCreditCard size={20} />} accent="emerald" />
            <StatCard label="Outstanding" value={formatPKR(financials.outstandingPayments)} subtext={`${weddingBookings.length} bookings`} icon={<IconClipboard size={20} />} accent="amber" />
          </div>

          {/* Function-by-Function Workspace */}
          <Card>
            <CardHeader
              title="Functions & Vendor Assignments"
              subtitle="Mehndi, Baraat, Walima & custom events"
              action={<Button variant="ghost" size="sm" onClick={() => setActiveTab('functions')}>Manage All</Button>}
            />
            <div className="space-y-3">
              {weddingFunctions.map((fn) => {
                const fnFin = calculateFunctionFinancials(fn, state.expenses, state.payments);
                const fnBookings = weddingBookings.filter((b) => b.functionId === fn.id);
                return (
                  <div key={fn.id} className="p-4 rounded-xl bg-[#FAF6EF] border border-[#E8DCCE]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif text-base font-semibold text-[#431323]">{fn.name}</h4>
                          <Badge variant="maroon">{fn.type}</Badge>
                        </div>
                        <p className="text-xs text-[#82747A] mt-0.5">
                          {formatDatePK(fn.date)} • {fn.venue || 'Venue TBD'} • {fn.guestCount} guests
                        </p>
                      </div>
                      <div className="text-xs sm:text-right">
                        <span className="text-[#82747A] block">Allocated: {formatPKR(fn.allocatedBudget)}</span>
                        <span className="font-semibold text-[#681F36]">Actual: {formatPKR(fnFin.actual)}</span>
                      </div>
                    </div>
                    {fnBookings.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#E8DCCE] flex flex-wrap gap-2">
                        {fnBookings.map((b) => {
                          const biz = state.businesses.find((x) => x.id === b.businessId);
                          return (
                            <Badge key={b.id} variant={b.status === 'Confirmed' ? 'success' : 'gold'}>
                              {biz?.businessName || b.externalVendorName} ({b.status})
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* 2. WEDDINGS */}
      {activeTab === 'weddings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Weddings</h1>
            <Button onClick={() => setWeddingModalOpen(true)}><IconPlus size={15} /> Create Wedding</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myWeddings.map((w) => (
              <Card key={w.id} className={w.id === activeWedding?.id ? 'ring-2 ring-[#681F36]' : ''}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#431323]">{w.title}</h3>
                    <p className="text-xs text-[#82747A]">{w.city} • {formatDatePK(w.startDate)} • {w.estimatedGuests} guests</p>
                  </div>
                  <Badge variant="maroon">{w.status}</Badge>
                </div>
                <p className="text-sm font-semibold text-[#681F36] mt-3">{formatPKR(w.originalBudget)}</p>
                <div className="flex justify-between mt-4 pt-3 border-t border-[#E8DCCE]">
                  <Button size="sm" variant="secondary" onClick={() => { setSelectedWeddingId(w.id); setActiveTab('overview'); }}>
                    Open Workspace
                  </Button>
                  {myWeddings.length > 1 && (
                    <Button size="sm" variant="ghost" onClick={() => { deleteWedding(w.id); showToast('Wedding deleted.'); }}>
                      <IconTrash size={15} className="text-red-700" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. FUNCTIONS */}
      {activeTab === 'functions' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Wedding Functions</h1>
            <Button onClick={() => setFnModalOpen(true)}><IconPlus size={15} /> Add Function</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {weddingFunctions.map((fn) => (
              <Card key={fn.id}>
                <div className="flex justify-between items-start">
                  <Badge variant="gold">{fn.type}</Badge>
                  <button onClick={() => deleteFunction(fn.id)} className="text-[#82747A] hover:text-red-700 cursor-pointer">
                    <IconTrash size={15} />
                  </button>
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#431323] mt-2">{fn.name}</h3>
                <p className="text-xs text-[#82747A] mt-1">{formatDatePK(fn.date)} • {fn.venue || 'Venue TBD'}</p>
                <p className="text-xs font-semibold text-[#681F36] mt-3">Budget: {formatPKR(fn.allocatedBudget)}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 4. BUDGET & EXPENSES */}
      {activeTab === 'budget' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Budget & Expenses</h1>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPayModalOpen(true)}>Record Payment</Button>
              <Button size="sm" onClick={() => setExpModalOpen(true)}><IconPlus size={15} /> Add Expense</Button>
            </div>
          </div>
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF6EF] border-b border-[#E8DCCE] text-xs uppercase text-[#82747A]">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Agreed</th>
                    <th className="px-4 py-3 text-right">Actual</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DCCE]">
                  {weddingExpenses.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-3 font-medium">{e.title}</td>
                      <td className="px-4 py-3"><Badge>{e.category}</Badge></td>
                      <td className="px-4 py-3 text-right">{formatPKR(e.agreedCost)}</td>
                      <td className="px-4 py-3 text-right font-semibold">{formatPKR(e.actualCost)}</td>
                      <td className="px-4 py-3 text-right text-emerald-700">{formatPKR(calculateExpensePaid(e.id, state.payments))}</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => deleteExpense(e.id)} className="text-red-700 cursor-pointer"><IconTrash size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* 5-9. VENDOR DISCOVERY TABS */}
      {activeTab === 'venues' && renderVendorDirectory('Venues & Marriage Halls', 'Select registered halls or add an external venue', ['Marriage Hall / Marquee'])}
      {activeTab === 'catering' && renderVendorDirectory('Catering & Food', 'Browse caterers, menus, and per-head packages', ['Catering'])}
      {activeTab === 'decoration' && renderVendorDirectory('Decoration', 'Stage designs, floral themes & lighting', ['Decoration'])}
      {activeTab === 'photography' && renderVendorDirectory('Photography & Videography', 'Candid photography, 4K cinema & albums', ['Photography & Videography'])}
      {activeTab === 'other-vendors' &&
        renderVendorDirectory('Other Wedding Vendors', 'Makeup, clothing, jewellery, transport & rentals', [
          'Makeup & Salon',
          'Bridal & Groom Clothing',
          'Jewellery',
          'Transportation',
          'Wedding Equipment Rental',
          'Other Wedding Services',
        ])}

      {/* 10. BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Bookings & Quotations</h1>
            <Button size="sm" variant="outline" onClick={() => setExternalModalOpen(true)}>
              <IconPlus size={15} /> Add External Vendor
            </Button>
          </div>
          <div className="space-y-3">
            {weddingBookings.map((b) => {
              const biz = state.businesses.find((x) => x.id === b.businessId);
              const quote = state.quotations.find((q) => q.bookingId === b.id);
              return (
                <Card key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-lg font-semibold text-[#431323]">
                        {biz?.businessName || b.externalVendorName}
                      </h3>
                      <Badge variant={b.status === 'Confirmed' ? 'success' : 'gold'}>{b.status}</Badge>
                    </div>
                    <p className="text-xs text-[#82747A] mt-0.5">
                      {b.packageName} • {formatDatePK(b.eventDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-serif font-semibold text-[#681F36]">
                      {formatPKR(b.agreedAmount || b.quotedAmount || 0)}
                    </span>
                    {quote && quote.status === 'Sent' && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => { acceptQuotation(quote.id); showToast('Quotation accepted & booking confirmed!'); }}>
                          Accept
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => rejectQuotation(quote.id)}>
                          Decline
                        </Button>
                      </div>
                    )}
                    {b.status === 'Completed' && b.businessId && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setReviewTarget({
                            bookingId: b.id,
                            businessId: b.businessId!,
                            businessName: biz?.businessName || 'Business',
                          })
                        }
                      >
                        Leave Review
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 11. PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Payments</h1>
            <Button onClick={() => setPayModalOpen(true)}><IconPlus size={15} /> Record Payment</Button>
          </div>
          <Card padding="none">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6EF] border-b border-[#E8DCCE] text-xs uppercase text-[#82747A]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCCE]">
                {weddingPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">{formatDatePK(p.paymentDate)}</td>
                    <td className="px-4 py-3"><Badge variant="gold">{p.type}</Badge></td>
                    <td className="px-4 py-3">{p.method}</td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700">{formatPKR(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* 12. TASKS */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Tasks & Schedule</h1>
            <Button onClick={() => setTaskModalOpen(true)}><IconPlus size={15} /> Add Task</Button>
          </div>
          <div className="space-y-2">
            {weddingTasks.map((t) => (
              <Card key={t.id} padding="sm" className="flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={t.completed} onChange={() => toggleTask(t.id)} className="accent-[#681F36]" />
                  <span className={t.completed ? 'line-through text-[#82747A] text-sm' : 'text-sm font-medium'}>{t.title}</span>
                </label>
                <div className="flex items-center gap-2">
                  <Badge variant={t.priority === 'High' ? 'danger' : 'gold'}>{t.priority}</Badge>
                  <button onClick={() => deleteTask(t.id)} className="text-[#82747A] hover:text-red-700 cursor-pointer"><IconTrash size={15} /></button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 13. REPORTS */}
      {activeTab === 'reports' && activeWedding && financials && (
        <div className="space-y-6">
          <div className="flex items-center justify-between no-print">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Financial Reports</h1>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  downloadCSV(
                    `${activeWedding.title}-report.csv`,
                    ['Title', 'Category', 'Agreed', 'Actual', 'Paid'],
                    weddingExpenses.map((e) => [e.title, e.category, e.agreedCost, e.actualCost, calculateExpensePaid(e.id, state.payments)])
                  );
                  showToast('CSV exported.');
                }}
              >
                <IconDownload size={15} /> Export CSV
              </Button>
              <Button size="sm" onClick={() => window.print()}>Print Report</Button>
            </div>
          </div>
          <Card>
            <CardHeader title={`${activeWedding.title} — Summary`} />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div><span className="text-xs text-[#82747A] block">Budget</span><strong>{formatPKR(financials.originalBudget)}</strong></div>
              <div><span className="text-xs text-[#82747A] block">Actual</span><strong>{formatPKR(financials.actualExpenditure)}</strong></div>
              <div><span className="text-xs text-[#82747A] block">Paid</span><strong className="text-emerald-700">{formatPKR(financials.totalPaid)}</strong></div>
              <div><span className="text-xs text-[#82747A] block">Outstanding</span><strong className="text-amber-700">{formatPKR(financials.outstandingPayments)}</strong></div>
            </div>
          </Card>
        </div>
      )}

      {/* 14. SETTINGS */}
      {activeTab === 'settings' && (
        <Card className="max-w-xl">
          <CardHeader title="Backup & Demo Reset" />
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => {
                const json = exportBackup();
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'weddingos-backup.json';
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Export JSON
            </Button>
            <label className="px-4 py-2 text-sm rounded-xl border border-[#C5A36A] text-[#681F36] cursor-pointer">
              Import JSON
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => {
                    try {
                      importBackup(String(r.result));
                      showToast('Backup restored.');
                    } catch {
                      showToast('Invalid JSON.', 'error');
                    }
                  };
                  r.readAsText(f);
                }}
              />
            </label>
            <Button variant="danger" onClick={() => { resetDemoData(); showToast('Demo data reset.'); }}>
              Reset Demo Data
            </Button>
          </div>
        </Card>
      )}

      {/* MODALS */}
      <Modal isOpen={weddingModalOpen} onClose={() => setWeddingModalOpen(false)} title="Create Wedding">
        <form onSubmit={handleCreateWedding} className="space-y-3">
          <input required placeholder="Wedding Title (e.g., Ahmed & Ayesha) *" value={wForm.title} onChange={(e) => setWForm({ ...wForm, title: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Bride Name" value={wForm.brideName} onChange={(e) => setWForm({ ...wForm, brideName: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input placeholder="Groom Name" value={wForm.groomName} onChange={(e) => setWForm({ ...wForm, groomName: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={wForm.city} onChange={(e) => setWForm({ ...wForm, city: e.target.value as PakistaniCity })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" placeholder="Budget (PKR)" value={wForm.originalBudget || ''} onChange={(e) => setWForm({ ...wForm, originalBudget: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setWeddingModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Wedding</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={fnModalOpen} onClose={() => setFnModalOpen(false)} title="Add Wedding Function">
        <form onSubmit={handleCreateFunction} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Function Name *" value={fnForm.name} onChange={(e) => setFnForm({ ...fnForm, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <select value={fnForm.type} onChange={(e) => setFnForm({ ...fnForm, type: e.target.value as FunctionType })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              {FUNCTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={fnForm.date} onChange={(e) => setFnForm({ ...fnForm, date: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input type="number" placeholder="Allocated Budget (PKR)" value={fnForm.allocatedBudget || ''} onChange={(e) => setFnForm({ ...fnForm, allocatedBudget: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <input placeholder="Venue" value={fnForm.venue} onChange={(e) => setFnForm({ ...fnForm, venue: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setFnModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Function</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={expModalOpen} onClose={() => setExpModalOpen(false)} title="Add Expense">
        <form onSubmit={handleCreateExpense} className="space-y-3">
          <input required placeholder="Expense Title *" value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <select value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              {state.expenseCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={expForm.functionId} onChange={(e) => setExpForm({ ...expForm, functionId: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              <option value="">Wedding-level</option>
              {weddingFunctions.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Agreed (PKR)" value={expForm.agreedCost || ''} onChange={(e) => setExpForm({ ...expForm, agreedCost: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input type="number" placeholder="Actual (PKR)" value={expForm.actualCost || ''} onChange={(e) => setExpForm({ ...expForm, actualCost: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setExpModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Expense</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={payModalOpen} onClose={() => setPayModalOpen(false)} title="Record Payment">
        <form onSubmit={handleCreatePayment} className="space-y-3">
          <select value={payForm.expenseId} onChange={(e) => setPayForm({ ...payForm, expenseId: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
            <option value="">General Wedding Payment</option>
            {weddingExpenses.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" required min={1} placeholder="Amount (PKR)" value={payForm.amount || ''} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <select value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value as PaymentMethod })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setPayModalOpen(false)}>Cancel</Button>
            <Button type="submit">Record Payment</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Add Task">
        <form onSubmit={handleCreateTask} className="space-y-3">
          <input required placeholder="Task Title *" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as 'Low' | 'Medium' | 'High' })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setTaskModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Task</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!inquiryBiz} onClose={() => setInquiryBiz(null)} title={`Book / Request Quote — ${inquiryBiz?.businessName || ''}`}>
        <form onSubmit={handleSendBookingInquiry} className="space-y-3">
          <select value={inquiryForm.functionId} onChange={(e) => setInquiryForm({ ...inquiryForm, functionId: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
            <option value="">Select Function</option>
            {weddingFunctions.map((f) => <option key={f.id} value={f.id}>{f.name} ({formatDatePK(f.date)})</option>)}
          </select>
          <input placeholder="Package / Service Name" value={inquiryForm.packageName} onChange={(e) => setInquiryForm({ ...inquiryForm, packageName: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Guest Count" value={inquiryForm.guestCount || ''} onChange={(e) => setInquiryForm({ ...inquiryForm, guestCount: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input type="number" placeholder="Estimated Amount (PKR)" value={inquiryForm.quotedAmount || ''} onChange={(e) => setInquiryForm({ ...inquiryForm, quotedAmount: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <textarea rows={2} placeholder="Notes for business..." value={inquiryForm.notes} onChange={(e) => setInquiryForm({ ...inquiryForm, notes: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setInquiryBiz(null)}>Cancel</Button>
            <Button type="submit">Send Inquiry</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={externalModalOpen} onClose={() => setExternalModalOpen(false)} title="Add External Unregistered Vendor">
        <form onSubmit={handleAddExternalVendor} className="space-y-3">
          <input required placeholder="Vendor Name *" value={extForm.externalVendorName} onChange={(e) => setExtForm({ ...extForm, externalVendorName: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <select value={extForm.functionId} onChange={(e) => setExtForm({ ...extForm, functionId: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
            <option value="">Select Function</option>
            {weddingFunctions.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <input type="number" placeholder="Agreed Amount (PKR)" value={extForm.agreedAmount || ''} onChange={(e) => setExtForm({ ...extForm, agreedAmount: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setExternalModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add &amp; Confirm</Button>
          </div>
        </form>
      </Modal>
      {reviewTarget && (
        <LeaveReviewModal
          isOpen={!!reviewTarget}
          onClose={() => setReviewTarget(null)}
          businessId={reviewTarget.businessId}
          businessName={reviewTarget.businessName}
          bookingId={reviewTarget.bookingId}
        />
      )}
    </PortalShell>
  );
};

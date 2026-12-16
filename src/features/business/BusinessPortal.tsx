'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { PortalShell, NavItem } from '@/components/layout/PortalShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import {
  IconCalendar,
  IconCheck,
  IconClipboard,
  IconCreditCard,
  IconFileText,
  IconHome,
  IconPlus,
  IconSettings,
  IconSparkles,
  IconStar,
  IconStore,
  IconTrash,
  IconUsers,
  IconWallet,
} from '@/components/ui/Icons';
import { formatDatePK, formatPKR } from '@/lib/formatting';
import { BookingActivityTimeline } from './components/BookingActivityTimeline';
import { BusinessCategory, MenuCategory } from '@/types';

const MENU_CATEGORIES: MenuCategory[] = [
  'Starters',
  'Main Course',
  'BBQ',
  'Rice',
  'Desserts',
  'Beverages',
  'Live Counters',
  'Other',
];

function getCategoryNavItems(category: BusinessCategory, inquiryCount: number, confirmedCount: number): NavItem[] {
  const commonTail: NavItem[] = [
    { id: 'availability', label: 'Availability', icon: <IconCalendar size={17} /> },
    { id: 'requests', label: 'Booking Requests', icon: <IconClipboard size={17} />, badge: inquiryCount },
    { id: 'confirmed', label: 'Confirmed Bookings', icon: <IconCheck size={17} />, badge: confirmedCount },
    { id: 'quotations', label: 'Quotations', icon: <IconFileText size={17} /> },
    { id: 'payments', label: 'Payments', icon: <IconCreditCard size={17} /> },
    { id: 'reviews', label: 'Reviews', icon: <IconStar size={17} /> },
    { id: 'settings', label: 'Settings', icon: <IconSettings size={17} /> },
  ];

  switch (category) {
    case 'Marriage Hall / Marquee':
      return [
        { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
        { id: 'profile', label: 'Hall Profile', icon: <IconStore size={17} /> },
        { id: 'halls', label: 'Halls & Spaces', icon: <IconSparkles size={17} /> },
        { id: 'packages', label: 'Packages & Pricing', icon: <IconWallet size={17} /> },
        ...commonTail,
      ];
    case 'Catering':
      return [
        { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
        { id: 'profile', label: 'Catering Profile', icon: <IconStore size={17} /> },
        { id: 'food-menu', label: 'Food Menu', icon: <IconSparkles size={17} /> },
        { id: 'catering-packages', label: 'Catering Packages', icon: <IconWallet size={17} /> },
        ...commonTail,
      ];
    case 'Decoration':
      return [
        { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
        { id: 'profile', label: 'Decoration Profile', icon: <IconStore size={17} /> },
        { id: 'themes', label: 'Themes & Stage Designs', icon: <IconSparkles size={17} /> },
        { id: 'packages', label: 'Decoration Packages', icon: <IconWallet size={17} /> },
        ...commonTail,
      ];
    case 'Photography & Videography':
      return [
        { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
        { id: 'profile', label: 'Photography Profile', icon: <IconStore size={17} /> },
        { id: 'packages', label: 'Photo & Video Packages', icon: <IconWallet size={17} /> },
        ...commonTail,
      ];
    case 'Makeup & Salon':
      return [
        { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
        { id: 'profile', label: 'Salon Profile', icon: <IconStore size={17} /> },
        { id: 'packages', label: 'Bridal & Groom Packages', icon: <IconWallet size={17} /> },
        { id: 'team', label: 'Team Members', icon: <IconUsers size={17} /> },
        ...commonTail,
      ];
    case 'Bridal & Groom Clothing':
      return [
        { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
        { id: 'profile', label: 'Boutique Profile', icon: <IconStore size={17} /> },
        { id: 'products', label: 'Collections & Products', icon: <IconSparkles size={17} /> },
        ...commonTail,
      ];
    default:
      return [
        { id: 'overview', label: 'Overview', icon: <IconHome size={17} /> },
        { id: 'profile', label: 'Business Profile', icon: <IconStore size={17} /> },
        { id: 'packages', label: 'Services & Packages', icon: <IconWallet size={17} /> },
        ...commonTail,
      ];
  }
}

export const BusinessPortal: React.FC = () => {
  const {
    state,
    currentBusiness,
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
    sendQuotation,
    updateBookingStatus,
    resetDemoData,
  } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const biz = currentBusiness || state.businesses[0];

  const myBookings = useMemo(
    () => state.bookings.filter((b) => b.businessId === biz.id),
    [state.bookings, biz.id]
  );
  const pendingInquiries = myBookings.filter((b) => b.status === 'Inquiry' || b.status === 'Quotation Received');
  const confirmedBookings = myBookings.filter((b) => b.status === 'Confirmed' || b.status === 'Completed');
  const bookingValue = confirmedBookings.reduce((s, b) => s + (b.agreedAmount || 0), 0);
  const receivedPayments = state.payments
    .filter((p) => p.businessId === biz.id)
    .reduce((s, p) => s + p.amount, 0);

  const navItems = useMemo(
    () => getCategoryNavItems(biz.category, pendingInquiries.length, confirmedBookings.length),
    [biz.category, pendingInquiries.length, confirmedBookings.length]
  );

  // Modals & Forms
  const [hallModal, setHallModal] = useState(false);
  const [menuModal, setMenuModal] = useState(false);
  const [catPkgModal, setCatPkgModal] = useState(false);
  const [pkgModal, setPkgModal] = useState(false);
  const [clothModal, setClothModal] = useState(false);
  const [quoteBookingId, setQuoteBookingId] = useState<string | null>(null);
  const [quoteAmount, setQuoteAmount] = useState(500000);
  const [quoteDesc, setQuoteDesc] = useState('Complete Event Package');
  const [newDate, setNewDate] = useState('2027-02-28');
  const [calView, setCalView] = useState<'list' | 'month' | 'week' | 'day'>('list');
  const [calFilter, setCalFilter] = useState<'all' | 'app' | 'manual'>('all');
  const [manualModal, setManualModal] = useState(false);
  const [resourceModal, setResourceModal] = useState(false);
  const [blockModal, setBlockModal] = useState(false);
  const [holdModal, setHoldModal] = useState(false);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('2027-03-25');
  const [payBookingId, setPayBookingId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState(50000);
  const [portTitle, setPortTitle] = useState('');
  const [portFile, setPortFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [resForm, setResForm] = useState({ name: '', resourceType: 'Exclusive', capacity: 1, quantity: 1 });
  const [blkForm, setBlkForm] = useState({ title: '', blockDate: '2027-03-10', reason: 'Maintenance', allDay: true });
  const [hldForm, setHldForm] = useState({ title: '', holdDate: '2027-03-15', expiresAt: '2027-03-12T18:00' });
  const [manualForm, setManualForm] = useState({
    eventTitle: '',
    eventDate: '2027-03-20',
    startTime: '19:00',
    endTime: '23:30',
    allDay: true,
    resourceName: '',
    customerName: '',
    customerPhone: '',
    eventType: 'Wedding',
    agreedAmount: 0,
    advanceAmount: 0,
    notes: '',
  });

  const [hallForm, setHallForm] = useState({
    name: '',
    capacity: 400,
    seatingArrangement: 'Round Banquet Tables',
    perEventPrice: 650000,
    timings: '7:00 PM – 11:30 PM',
    ac: true,
    parking: true,
    generator: true,
    stage: true,
  });

  const [menuForm, setMenuForm] = useState({
    name: '',
    category: 'Main Course' as MenuCategory,
    pricePerHead: 650,
  });

  const [catPkgForm, setCatPkgForm] = useState({
    name: '',
    pricePerHead: 2500,
    minGuests: 200,
    description: '',
  });

  const [pkgForm, setPkgForm] = useState({
    name: '',
    description: '',
    price: 250000,
    terms: '40% advance.',
  });

  const [clothForm, setClothForm] = useState({
    name: '',
    collection: 'Shahi 2027',
    price: 220000,
    type: 'Bridal' as 'Bridal' | 'Groom' | 'Formal',
  });

  return (
    <PortalShell
      portalTitle={biz.category}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#431323]">
              {biz.businessName}
            </h1>
            <p className="text-sm text-[#82747A]">
              {biz.category} • {biz.city}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Pending Inquiries" value={pendingInquiries.length} icon={<IconClipboard size={20} />} accent="amber" />
            <StatCard label="Confirmed Bookings" value={confirmedBookings.length} icon={<IconCheck size={20} />} accent="maroon" />
            <StatCard label="Booking Value" value={formatPKR(bookingValue)} icon={<IconWallet size={20} />} accent="gold" />
            <StatCard label="Received Payments" value={formatPKR(receivedPayments)} icon={<IconCreditCard size={20} />} accent="emerald" />
          </div>

          <Card>
            <CardHeader title="Recent Planner Inquiries" />
            <div className="space-y-3">
              {myBookings.map((b) => (
                <div key={b.id} className="p-3.5 rounded-xl bg-[#FAF6EF] border border-[#E8DCCE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{b.packageName || biz.category}</span>
                      <Badge variant={b.status === 'Confirmed' ? 'success' : 'gold'}>{b.status}</Badge>
            </div>
                    <p className="text-xs text-[#82747A] mt-0.5">
                      {formatDatePK(b.eventDate)} • {b.guestCount || '—'} guests • {b.notes}
                    </p>
            </div>
                  <div className="flex gap-2">
                    {b.status === 'Inquiry' && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setQuoteBookingId(b.id);
                          setQuoteAmount(b.quotedAmount || biz.startingPrice);
                          setQuoteDesc(b.packageName || biz.category);
                        }}
                      >
                        Send Quotation
                      </Button>
                    )}
                    {b.status === 'Confirmed' && (
                      <Button size="sm" variant="outline" onClick={() => { updateBookingStatus(b.id, 'Completed'); showToast('Marked completed.'); }}>
                        Mark Completed
                      </Button>
                    )}
            </div>
            </div>
              ))}
            </div>
          </Card>

          <BookingActivityTimeline
            activities={state.bookingActivities.filter((a) => a.businessId === biz.id)}
          />
        </div>
      )}

      {/* HALLS & SPACES (Marriage Hall) */}
      {activeTab === 'halls' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Halls &amp; Spaces</h1>
            <Button onClick={() => setHallModal(true)}><IconPlus size={15} /> Add Hall / Space</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {biz.halls.map((h) => (
              <Card key={h.id}>
                <div className="flex justify-between items-start">
                  <h3 className="font-serif text-lg font-semibold text-[#431323]">{h.name}</h3>
                  <span className="font-serif font-semibold text-[#681F36]">{formatPKR(h.perEventPrice)}</span>
            </div>
                <p className="text-xs text-[#82747A] mt-1">Capacity: {h.capacity} guests • {h.seatingArrangement}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {h.ac && <Badge variant="gold">AC</Badge>}
                  {h.parking && <Badge variant="gold">Parking</Badge>}
                  {h.generator && <Badge variant="gold">Generator</Badge>}
                  {h.stage && <Badge variant="gold">Stage</Badge>}
            </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* FOOD MENU (Catering) */}
      {activeTab === 'food-menu' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Food Menu Items</h1>
            <Button onClick={() => setMenuModal(true)}><IconPlus size={15} /> Add Menu Item</Button>
          </div>
          <Card padding="none">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6EF] border-b border-[#E8DCCE] text-xs uppercase text-[#82747A]">
                <tr>
                  <th className="px-4 py-3">Dish Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Per-Head Price</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCCE]">
                {biz.menuItems.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-medium">{m.name}</td>
                    <td className="px-4 py-3"><Badge>{m.category}</Badge></td>
                    <td className="px-4 py-3 text-right font-semibold text-[#681F36]">{formatPKR(m.pricePerHead)}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => deleteMenuItem(biz.id, m.id)} className="text-red-700 cursor-pointer"><IconTrash size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* CATERING PACKAGES */}
      {activeTab === 'catering-packages' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Catering Packages</h1>
            <Button onClick={() => setCatPkgModal(true)}><IconPlus size={15} /> Add Package</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {biz.cateringPackages.map((cp) => (
              <Card key={cp.id}>
                <div className="flex justify-between items-start">
                  <h3 className="font-serif text-lg font-semibold text-[#431323]">{cp.name}</h3>
                  <span className="font-serif font-semibold text-[#681F36]">{formatPKR(cp.pricePerHead)}/head</span>
            </div>
                <p className="text-xs text-[#82747A] mt-1">Min Guests: {cp.minGuests}</p>
                <p className="text-sm text-[#30232A] mt-2">{cp.description}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* GENERIC PACKAGES (Decor, Photo, Salon, Hall, Other) */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Packages &amp; Pricing</h1>
            <Button onClick={() => setPkgModal(true)}><IconPlus size={15} /> Add Package</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {biz.packages.map((p) => (
              <Card key={p.id}>
                <div className="flex justify-between items-start">
                  <h3 className="font-serif text-lg font-semibold text-[#431323]">{p.name}</h3>
                  <span className="font-serif font-semibold text-[#681F36]">{formatPKR(p.price)}</span>
            </div>
                <p className="text-sm text-[#30232A] mt-2">{p.description}</p>
                <p className="text-xs text-[#82747A] mt-2">Terms: {p.terms}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* CLOTHING PRODUCTS */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl font-semibold text-[#431323]">Collections &amp; Products</h1>
            <Button onClick={() => setClothModal(true)}><IconPlus size={15} /> Add Product</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {biz.clothingProducts.map((cp) => (
              <Card key={cp.id}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#431323]">{cp.name}</h3>
                    <p className="text-xs text-[#82747A]">{cp.collection} • {cp.type}</p>
            </div>
                  <span className="font-serif font-semibold text-[#681F36]">{formatPKR(cp.price)}</span>
            </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* THEMES / TEAM */}
      {activeTab === 'themes' && (
        <Card>
          <CardHeader title="Themes &amp; Stage Designs" />
          <div className="flex flex-wrap gap-2">
            {biz.themes.map((t) => <Badge key={t} variant="maroon">{t}</Badge>)}
          </div>
        </Card>
      )}

      {activeTab === 'team' && (
        <Card>
          <CardHeader title="Salon Team Members" />
          <div className="space-y-2">
            {biz.teamMembers.map((tm) => (
              <div key={tm.id} className="p-3 rounded-xl bg-[#FAF6EF] flex justify-between text-sm">
                <span className="font-medium">{tm.name}</span>
                <span className="text-[#82747A]">{tm.role}</span>
            </div>
            ))}
          </div>
        </Card>
      )}

      {/* UNIFIED AVAILABILITY CALENDAR */}
      {activeTab === 'availability' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#431323]">Unified Availability Calendar</h1>
              <p className="text-sm text-[#82747A]">App bookings, manual/external reservations &amp; blocked dates</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setResourceModal(true)}>+ Resource</Button>
              <Button variant="outline" size="sm" onClick={() => setBlockModal(true)}>+ Block</Button>
              <Button variant="outline" size="sm" onClick={() => setHoldModal(true)}>+ Hold</Button>
              <Button size="sm" onClick={() => setManualModal(true)}>
                <IconPlus size={15} /> Add Manual Booking
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {(['list', 'month', 'week', 'day'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setCalView(v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    calView === v
                      ? 'bg-[#681F36] text-white'
                      : 'bg-[#FFFCF8] border border-[#E8DCCE] text-[#30232A]'
                  }`}
                >
                  {v} View
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              {(['all', 'app', 'manual'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setCalFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    calFilter === f
                      ? 'bg-[#C5A36A] text-[#431323] font-semibold'
                      : 'bg-[#FFFCF8] border border-[#E8DCCE] text-[#82747A]'
                  }`}
                >
                  {f === 'all' ? 'All Events' : f === 'app' ? 'WeddingOS' : 'Manual'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader title={`Scheduled Bookings (${calView.toUpperCase()})`} />
              <div className="space-y-3">
                {myBookings.filter((b) => calFilter === 'all' || (b.bookingSource || 'app') === calFilter).length === 0 ? (
                  <p className="text-sm text-[#82747A]">No bookings match the selected filter.</p>
                ) : (
                  myBookings
                    .filter((b) => calFilter === 'all' || (b.bookingSource || 'app') === calFilter)
                    .map((b) => (
                    <div key={b.id} className="p-3.5 rounded-xl bg-[#FAF6EF] border border-[#E8DCCE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-sm text-[#30232A]">
                            {b.eventTitle || b.packageName || biz.category}
                          </span>
                          <Badge variant={b.bookingSource === 'manual' ? 'gold' : 'maroon'}>
                            {b.bookingSource === 'manual' ? 'Manual Booking' : 'App Booking'}
                          </Badge>
                          <Badge variant={b.status === 'Confirmed' ? 'success' : b.status === 'Cancelled' ? 'danger' : 'default'}>
                            {b.status}
                          </Badge>
            </div>
                        <p className="text-xs text-[#82747A] mt-1">
                          {formatDatePK(b.eventDate)} {b.allDay === false && b.startTime ? `• ${b.startTime}–${b.endTime}` : '• All Day'}
                          {b.resourceName ? ` • ${b.resourceName}` : ''}
                          {b.customerName ? ` • ${b.customerName}` : ''}
                        </p>
            </div>
                      <div className="flex items-center gap-2">
                        {b.agreedAmount ? (
                          <span className="font-serif font-semibold text-sm text-[#681F36]">
                            {formatPKR(b.agreedAmount)}
                          </span>
                        ) : null}
                        {b.bookingSource === 'manual' && b.status !== 'Cancelled' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRescheduleId(b.id);
                                setRescheduleDate(b.eventDate);
                              }}
                            >
                              Reschedule
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setPayBookingId(b.id)}
                            >
                              + Payment
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                cancelManualBooking(b.id);
                                showToast('Manual booking cancelled.');
                              }}
                            >
                              Cancel
                            </Button>
                          </>
                        )}
            </div>
            </div>
                  ))
                )}
            </div>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader title="Resources" />
                <div className="space-y-2 text-xs">
                  {state.resources.filter((r) => r.businessId === biz.id).length === 0 ? (
                    <p className="text-[#82747A]">No resources added yet.</p>
                  ) : (
                    state.resources.filter((r) => r.businessId === biz.id).map((r) => (
                      <div key={r.id} className="flex items-center justify-between p-2 rounded-lg bg-[#FAF6EF]">
                        <span>{r.name} ({r.resourceType})</span>
                        <button onClick={() => toggleBusinessResource(r.id, !r.isActive)} className="text-[#681F36] underline cursor-pointer">
                          {r.isActive ? 'Disable' : 'Enable'}
                        </button>
            </div>
                    ))
                  )}
            </div>
              </Card>
              <Card>
                <CardHeader title="Availability Blocks &amp; Holds" />
                <div className="space-y-2 text-xs">
                  {state.availabilityBlocks.filter((b) => b.businessId === biz.id).map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-2 rounded-lg bg-red-50">
                      <span>{b.title} ({formatDatePK(b.blockDate)})</span>
                      <button onClick={() => deleteAvailabilityBlock(b.id)} className="text-red-700 cursor-pointer">×</button>
            </div>
                  ))}
                  {state.tentativeHolds.filter((h) => h.businessId === biz.id && h.status === 'Active').map((h) => (
                    <div key={h.id} className="flex items-center justify-between p-2 rounded-lg bg-amber-50">
                      <span>Hold: {h.title} ({formatDatePK(h.holdDate)})</span>
                      <button onClick={() => cancelTentativeHold(h.id)} className="text-amber-800 cursor-pointer">Cancel</button>
            </div>
                  ))}
            </div>
              </Card>
              <Card>
                <CardHeader title="Blocked Dates" subtitle="Mark dates unavailable" />
                <div className="flex gap-2 mb-4">
                  <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="flex-1 px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
                  <Button size="sm" onClick={() => { toggleUnavailableDate(biz.id, newDate); showToast('Availability updated.'); }}>
                    Block
                  </Button>
            </div>
                <div className="flex flex-wrap gap-2">
                  {biz.unavailableDates.map((d) => (
                    <button key={d} onClick={() => toggleUnavailableDate(biz.id, d)} className="px-3 py-1 rounded-full text-xs bg-red-50 text-red-800 border border-red-200 cursor-pointer">
                      {formatDatePK(d)} ×
                    </button>
                  ))}
            </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* BUSINESS PROFILE & PORTFOLIO */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <Card>
            <CardHeader title="Business Profile &amp; Branding" subtitle={`${biz.businessName} (${biz.category})`} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#FAF6EF] border border-[#E8DCCE] space-y-2">
                <p className="text-xs font-semibold text-[#431323]">Business Logo (JPEG/PNG/WebP, max 5MB)</p>
                {biz.logoUrl && <img src={biz.logoUrl} alt="Logo" className="w-16 h-16 rounded-xl object-cover border border-[#E8DCCE]" />}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploading(true);
                    const r = await uploadBusinessLogo(biz.id, f);
                    setUploading(false);
                    showToast(r.ok ? 'Logo updated!' : r.error || 'Upload failed', r.ok ? 'success' : 'error');
                  }}
                  className="text-xs"
                />
              </div>
              <div className="p-4 rounded-xl bg-[#FAF6EF] border border-[#E8DCCE] space-y-2">
                <p className="text-xs font-semibold text-[#431323]">Cover Banner (JPEG/PNG/WebP, max 8MB)</p>
                {biz.coverImageUrl && <img src={biz.coverImageUrl} alt="Cover" className="w-full h-24 rounded-xl object-cover border border-[#E8DCCE]" />}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploading(true);
                    const r = await uploadBusinessCover(biz.id, f);
                    setUploading(false);
                    showToast(r.ok ? 'Cover updated!' : r.error || 'Upload failed', r.ok ? 'success' : 'error');
                  }}
                  className="text-xs"
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Portfolio Gallery" subtitle="Showcase your work to wedding planners" />
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!portFile || !portTitle.trim()) return;
                setUploading(true);
                const r = await addPortfolioItem({ businessId: biz.id, title: portTitle, file: portFile });
                setUploading(false);
                if (r.ok) {
                  setPortTitle('');
                  setPortFile(null);
                  showToast('Portfolio image uploaded!');
                } else {
                  showToast(r.error || 'Upload failed', 'error');
                }
              }}
              className="flex flex-wrap items-center gap-2 mb-4"
            >
              <input required placeholder="Image Title *" value={portTitle} onChange={(e) => setPortTitle(e.target.value)} className="px-3 py-2 text-xs rounded-xl border border-[#E8DCCE]" />
              <input type="file" required accept="image/jpeg,image/png,image/webp" onChange={(e) => setPortFile(e.target.files?.[0] || null)} className="text-xs" />
              <Button type="submit" size="sm" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</Button>
            </form>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(biz.portfolioItems || []).map((item) => (
                <div key={item.id} className="rounded-xl overflow-hidden border border-[#E8DCCE] bg-[#FAF6EF]">
                  <img src={item.imageUrl} alt={item.title} loading="lazy" className="w-full h-32 object-cover" />
                  <div className="p-2 flex items-center justify-between text-xs">
                    <span className="truncate font-medium">{item.title}</span>
                    <button onClick={() => deletePortfolioItem(biz.id, item.id, item.imagePath)} className="text-red-700 cursor-pointer">×</button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* REQUESTS / CONFIRMED / QUOTATIONS / PAYMENTS / REVIEWS */}
      {['requests', 'confirmed', 'quotations', 'payments', 'reviews'].includes(activeTab) && (
        <Card>
          <CardHeader title={activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} />
          <p className="text-sm text-[#82747A]">
            {activeTab === 'profile' && `${biz.businessName} (${biz.category}) — ${biz.address}, ${biz.city}. Phone: ${biz.phone}`}
            {activeTab === 'requests' && `${pendingInquiries.length} pending booking requests.`}
            {activeTab === 'confirmed' && `${confirmedBookings.length} confirmed bookings totaling ${formatPKR(bookingValue)}.`}
            {activeTab === 'quotations' && `${state.quotations.filter((q) => q.businessId === biz.id).length} quotations sent.`}
            {activeTab === 'payments' && `Total received payments: ${formatPKR(receivedPayments)}.`}
            {activeTab === 'reviews' && `Rating: ${biz.rating}/5 across ${biz.reviewCount} reviews.`}
          </p>
        </Card>
      )}

      {activeTab === 'settings' && (
        <Card className="max-w-xl">
          <CardHeader title="Business Settings" />
          <Button variant="danger" onClick={() => { resetDemoData(); showToast('Demo data reset.'); }}>
            Reset Demo Data
          </Button>
        </Card>
      )}

      {/* MODALS */}
      <Modal isOpen={hallModal} onClose={() => setHallModal(false)} title="Add Hall / Space">
        <form onSubmit={(e) => { e.preventDefault(); addHallSpace(biz.id, { ...hallForm, facilities: ['AC', 'Parking', 'Generator'], cateringAvailable: true, decorationAvailable: true }); setHallModal(false); showToast('Hall added.'); }} className="space-y-3">
          <input required placeholder="Hall Name *" value={hallForm.name} onChange={(e) => setHallForm({ ...hallForm, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Capacity" value={hallForm.capacity || ''} onChange={(e) => setHallForm({ ...hallForm, capacity: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input type="number" placeholder="Per-Event Price (PKR)" value={hallForm.perEventPrice || ''} onChange={(e) => setHallForm({ ...hallForm, perEventPrice: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setHallModal(false)}>Cancel</Button><Button type="submit">Save Hall</Button></div>
        </form>
      </Modal>

      <Modal isOpen={menuModal} onClose={() => setMenuModal(false)} title="Add Food Menu Item">
        <form onSubmit={(e) => { e.preventDefault(); addMenuItem(biz.id, menuForm); setMenuModal(false); showToast('Menu item added.'); }} className="space-y-3">
          <input required placeholder="Dish Name *" value={menuForm.name} onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <select value={menuForm.category} onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value as MenuCategory })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" placeholder="Price / Head (PKR)" value={menuForm.pricePerHead || ''} onChange={(e) => setMenuForm({ ...menuForm, pricePerHead: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setMenuModal(false)}>Cancel</Button><Button type="submit">Add Item</Button></div>
        </form>
      </Modal>

      <Modal isOpen={catPkgModal} onClose={() => setCatPkgModal(false)} title="Add Catering Package">
        <form onSubmit={(e) => { e.preventDefault(); addCateringPackage(biz.id, { ...catPkgForm, includedItems: [], optionalExtras: [] }); setCatPkgModal(false); showToast('Package added.'); }} className="space-y-3">
          <input required placeholder="Package Name *" value={catPkgForm.name} onChange={(e) => setCatPkgForm({ ...catPkgForm, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Price / Head (PKR)" value={catPkgForm.pricePerHead || ''} onChange={(e) => setCatPkgForm({ ...catPkgForm, pricePerHead: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input type="number" placeholder="Min Guests" value={catPkgForm.minGuests || ''} onChange={(e) => setCatPkgForm({ ...catPkgForm, minGuests: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setCatPkgModal(false)}>Cancel</Button><Button type="submit">Save Package</Button></div>
        </form>
      </Modal>

      <Modal isOpen={pkgModal} onClose={() => setPkgModal(false)} title="Add Service Package">
        <form onSubmit={(e) => { e.preventDefault(); addServicePackage(biz.id, { ...pkgForm, priceUnit: 'per-event', deliverables: [] }); setPkgModal(false); showToast('Package added.'); }} className="space-y-3">
          <input required placeholder="Package Name *" value={pkgForm.name} onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <input type="number" placeholder="Price (PKR)" value={pkgForm.price || ''} onChange={(e) => setPkgForm({ ...pkgForm, price: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <textarea rows={2} placeholder="Description" value={pkgForm.description} onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setPkgModal(false)}>Cancel</Button><Button type="submit">Save Package</Button></div>
        </form>
      </Modal>

      <Modal isOpen={clothModal} onClose={() => setClothModal(false)} title="Add Clothing Product">
        <form onSubmit={(e) => { e.preventDefault(); addClothingProduct(biz.id, { ...clothForm, customOrderAvailable: true }); setClothModal(false); showToast('Product added.'); }} className="space-y-3">
          <input required placeholder="Product Name *" value={clothForm.name} onChange={(e) => setClothForm({ ...clothForm, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <input type="number" placeholder="Price (PKR)" value={clothForm.price || ''} onChange={(e) => setClothForm({ ...clothForm, price: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setClothModal(false)}>Cancel</Button><Button type="submit">Save Product</Button></div>
        </form>
      </Modal>

      <Modal isOpen={resourceModal} onClose={() => setResourceModal(false)} title="Add Business Resource">
        <form onSubmit={async (e) => { e.preventDefault(); const r = await addBusinessResource({ businessId: biz.id, ...resForm }); if (r.ok) { setResourceModal(false); showToast('Resource added.'); } else { showToast(r.error || 'Error', 'error'); } }} className="space-y-3">
          <input required placeholder="Resource Name (e.g. Hall A) *" value={resForm.name} onChange={(e) => setResForm({ ...resForm, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <select value={resForm.resourceType} onChange={(e) => setResForm({ ...resForm, resourceType: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]">
              <option value="Exclusive">Exclusive</option>
              <option value="Quantity">Quantity-based</option>
            </select>
            <input type="number" min={1} placeholder="Capacity / Qty" value={resForm.capacity} onChange={(e) => setResForm({ ...resForm, capacity: Number(e.target.value), quantity: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setResourceModal(false)}>Cancel</Button><Button type="submit">Save Resource</Button></div>
        </form>
      </Modal>

      <Modal isOpen={blockModal} onClose={() => setBlockModal(false)} title="Add Availability Block">
        <form onSubmit={async (e) => { e.preventDefault(); const r = await addAvailabilityBlock({ businessId: biz.id, ...blkForm }); if (r.ok) { setBlockModal(false); showToast('Block added.'); } else { showToast(r.error || 'Error', 'error'); } }} className="space-y-3">
          <input required placeholder="Block Title *" value={blkForm.title} onChange={(e) => setBlkForm({ ...blkForm, title: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <input type="date" required value={blkForm.blockDate} onChange={(e) => setBlkForm({ ...blkForm, blockDate: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <input placeholder="Reason (Maintenance, Leave...)" value={blkForm.reason} onChange={(e) => setBlkForm({ ...blkForm, reason: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setBlockModal(false)}>Cancel</Button><Button type="submit">Save Block</Button></div>
        </form>
      </Modal>

      <Modal isOpen={holdModal} onClose={() => setHoldModal(false)} title="Create Tentative Hold">
        <form onSubmit={async (e) => { e.preventDefault(); const r = await addTentativeHold({ businessId: biz.id, ...hldForm }); if (r.ok) { setHoldModal(false); showToast('Hold created.'); } else { showToast(r.error || 'Error', 'error'); } }} className="space-y-3">
          <input required placeholder="Hold Title *" value={hldForm.title} onChange={(e) => setHldForm({ ...hldForm, title: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <input type="date" required value={hldForm.holdDate} onChange={(e) => setHldForm({ ...hldForm, holdDate: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <input type="datetime-local" required value={hldForm.expiresAt} onChange={(e) => setHldForm({ ...hldForm, expiresAt: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setHoldModal(false)}>Cancel</Button><Button type="submit">Create Hold</Button></div>
        </form>
      </Modal>

      <Modal isOpen={!!rescheduleId} onClose={() => setRescheduleId(null)} title="Reschedule Manual Booking">
        <form onSubmit={async (e) => { e.preventDefault(); if (!rescheduleId) return; const r = await rescheduleManualBooking({ bookingId: rescheduleId, newDate: rescheduleDate }); if (r.ok) { setRescheduleId(null); showToast('Booking rescheduled.'); } else { showToast(r.error || 'Conflict', 'error'); } }} className="space-y-3">
          <input type="date" required value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setRescheduleId(null)}>Cancel</Button><Button type="submit">Confirm Reschedule</Button></div>
        </form>
      </Modal>

      <Modal isOpen={!!payBookingId} onClose={() => setPayBookingId(null)} title="Record Manual Booking Payment">
        <form onSubmit={async (e) => { e.preventDefault(); if (!payBookingId) return; const r = await addManualBookingPayment({ bookingId: payBookingId, businessId: biz.id, amount: payAmount, paymentMethod: 'Cash', paymentDate: new Date().toISOString().slice(0, 10) }); if (r.ok) { setPayBookingId(null); showToast('Payment recorded.'); } else { showToast(r.error || 'Error', 'error'); } }} className="space-y-3">
          <input type="number" min={1} required value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setPayBookingId(null)}>Cancel</Button><Button type="submit">Record Payment</Button></div>
        </form>
      </Modal>

      <Modal isOpen={manualModal} onClose={() => setManualModal(false)} title="Add Manual / External Booking">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!manualForm.eventTitle.trim()) return;
            const res = await addManualBooking({
              businessId: biz.id,
              ...manualForm,
            });
            if (!res.ok) {
              showToast(res.error || 'Could not create manual booking.', 'error');
            } else {
              setManualModal(false);
              setManualForm({ ...manualForm, eventTitle: '', customerName: '', customerPhone: '', notes: '' });
              showToast('Manual booking added to calendar!');
            }
          }}
          className="space-y-3"
        >
          <input required placeholder="Event Title / Reference (e.g. WhatsApp Baraat) *" value={manualForm.eventTitle} onChange={(e) => setManualForm({ ...manualForm, eventTitle: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" required value={manualForm.eventDate} onChange={(e) => setManualForm({ ...manualForm, eventDate: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input placeholder="Resource / Hall (optional)" value={manualForm.resourceName} onChange={(e) => setManualForm({ ...manualForm, resourceName: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Customer Name (optional)" value={manualForm.customerName} onChange={(e) => setManualForm({ ...manualForm, customerName: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input placeholder="Customer Phone (optional)" value={manualForm.customerPhone} onChange={(e) => setManualForm({ ...manualForm, customerPhone: e.target.value })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Agreed Amount (PKR)" value={manualForm.agreedAmount || ''} onChange={(e) => setManualForm({ ...manualForm, agreedAmount: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
            <input type="number" placeholder="Advance Received (PKR)" value={manualForm.advanceAmount || ''} onChange={(e) => setManualForm({ ...manualForm, advanceAmount: Number(e.target.value) || 0 })} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setManualModal(false)}>Cancel</Button>
            <Button type="submit">Save Manual Booking</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!quoteBookingId} onClose={() => setQuoteBookingId(null)} title="Send Quotation to Planner">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!quoteBookingId) return;
            sendQuotation(
              quoteBookingId,
              [{ description: quoteDesc, quantity: 1, unitPrice: Number(quoteAmount) }],
              0,
              '40% advance to confirm booking.'
            );
            setQuoteBookingId(null);
            showToast('Quotation sent to planner!');
          }}
          className="space-y-3"
        >
          <input required placeholder="Service Description" value={quoteDesc} onChange={(e) => setQuoteDesc(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <input type="number" required placeholder="Quoted Amount (PKR)" value={quoteAmount} onChange={(e) => setQuoteAmount(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-xl border border-[#E8DCCE]" />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setQuoteBookingId(null)}>Cancel</Button><Button type="submit">Send Quotation</Button></div>
        </form>
      </Modal>
    </PortalShell>
  );
};

'use client';

import React, { useState } from 'react';
import { BRAND_CONFIG } from '@/config/brand';
import { useApp } from '@/context/AppContext';
import {
  IconMenu,
  IconSparkles,
  IconX,
} from '@/components/ui/Icons';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { Badge } from '@/components/ui/Badge';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
}

interface PortalShellProps {
  portalTitle: string;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const PortalShell: React.FC<PortalShellProps> = ({
  portalTitle,
  navItems,
  activeTab,
  onSelectTab,
  headerExtra,
  children,
}) => {
  const { currentUser, currentBusiness, logout, state } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = currentUser
    ? state.notifications.filter((n) => n.userId === currentUser.id && !n.read).length
    : 0;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#431323] to-[#681F36] text-[#FFFCF8]">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C5A36A] to-[#E2D1AE] flex items-center justify-center text-[#431323] shadow-sm">
              <IconSparkles size={18} />
            </div>
            <div>
              <span className="font-serif text-xl font-semibold tracking-tight text-[#FFFCF8]">
                {BRAND_CONFIG.name}
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-[#E2D1AE]/80 truncate max-w-[140px]">
                {portalTitle}
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
            aria-label="Close navigation"
          >
            <IconX size={18} />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#FFFCF8] text-[#431323] shadow-sm'
                  : 'text-[#FAF6EF]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <span className={isActive ? 'text-[#681F36]' : 'text-[#E2D1AE]'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`ml-2 px-2 py-0.5 text-[11px] rounded-full font-semibold ${
                    isActive
                      ? 'bg-[#681F36]/10 text-[#681F36]'
                      : 'bg-white/15 text-[#E2D1AE]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Account Footer */}
      <div className="p-4 border-t border-white/10 bg-black/15">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#FFFCF8] truncate">
              {currentBusiness ? currentBusiness.businessName : currentUser?.name}
            </p>
            <p className="text-[11px] text-[#E2D1AE]/80 truncate">
              {currentBusiness ? currentBusiness.category : 'Wedding Planner'}
            </p>
          </div>
          <button
            onClick={logout}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-[#FAF6EF] hover:bg-[#C5A36A] hover:text-[#431323] transition-colors cursor-pointer shrink-0"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF6EF]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FFFCF8]/90 backdrop-blur-md border-b border-[#E8DCCE] px-4 lg:px-8 py-3.5 no-print">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-[#E8DCCE] text-[#431323] hover:bg-[#F1E8DB]"
                aria-label="Open menu"
              >
                <IconMenu size={18} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8D3A53]">
                    {portalTitle}
                  </span>
                  <Badge variant="gold" className="hidden sm:inline-flex">
                    {BRAND_CONFIG.demoBadge}
                  </Badge>
                </div>
                {headerExtra}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <NotificationDropdown />
              {currentUser && (
                <div className="flex items-center gap-2.5 pl-2 border-l border-[#E8DCCE]">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#681F36] to-[#8D3A53] text-[#FFFCF8] text-xs font-semibold flex items-center justify-center">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-[#30232A] leading-tight">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] text-[#82747A]">{currentUser.city}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

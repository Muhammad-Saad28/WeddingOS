'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { IconBell } from '@/components/ui/Icons';
import { formatDatePK } from '@/lib/formatting';

export const NotificationDropdown: React.FC = () => {
  const { state, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();
  const [open, setOpen] = useState(false);

  const myNotifs = currentUser
    ? state.notifications.filter((n) => n.userId === currentUser.id)
    : [];
  const unreadCount = myNotifs.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-xl border border-[#E8DCCE] bg-[#FAF6EF] text-[#431323] hover:bg-[#F1E8DB] cursor-pointer"
        aria-label="Notifications"
      >
        <IconBell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#681F36] text-white text-[10px] flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-[#FFFCF8] border border-[#E8DCCE] rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8DCCE] bg-[#FAF6EF]">
            <span className="font-serif font-semibold text-sm text-[#431323]">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="text-xs text-[#681F36] hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#E8DCCE]">
            {myNotifs.length === 0 ? (
              <p className="p-4 text-xs text-[#82747A] text-center">No notifications yet.</p>
            ) : (
              myNotifs.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`w-full text-left p-3.5 hover:bg-[#FAF6EF] transition-colors cursor-pointer ${
                    !n.read ? 'bg-[#F1E8DB]/40' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#30232A]">{n.title}</p>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-[#681F36] shrink-0" />}
                  </div>
                  <p className="text-xs text-[#82747A] mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-[#82747A] mt-1">{formatDatePK(n.createdAt)}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

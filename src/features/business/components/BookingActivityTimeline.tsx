'use client';

import React from 'react';
import { BookingActivity } from '@/types';
import { Card, CardHeader } from '@/components/ui/Card';
import { formatDatePK } from '@/lib/formatting';

export const BookingActivityTimeline: React.FC<{ activities: BookingActivity[] }> = ({
  activities,
}) => {
  return (
    <Card>
      <CardHeader title="Booking Activity History" subtitle="Append-only audit timeline" />
      {activities.length === 0 ? (
        <p className="text-xs text-[#82747A]">No activity recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {activities.map((a) => (
            <div key={a.id} className="flex items-start gap-2.5 text-xs pb-2.5 border-b border-[#E8DCCE] last:border-0">
              <span className="w-2 h-2 rounded-full bg-[#681F36] mt-1.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#30232A]">{a.action}</p>
                {a.summary && <p className="text-[#82747A] mt-0.5">{a.summary}</p>}
                <p className="text-[10px] text-[#82747A] mt-0.5">{formatDatePK(a.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

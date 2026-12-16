import { createClient } from './client';
import type { RealtimeChannel } from '@supabase/supabase-js';

export type RealtimeStatus = 'connecting' | 'connected' | 'disconnected';

export function subscribeWorkspaceRealtime(params: {
  userId: string;
  onNotificationsChange: () => void;
  onBookingsChange: () => void;
  onAvailabilityChange: () => void;
  onActivityChange: () => void;
  onReviewsChange: () => void;
  onStatusChange?: (status: RealtimeStatus) => void;
}): () => void {
  const supabase = createClient();
  params.onStatusChange?.('connecting');

  const channel: RealtimeChannel = supabase
    .channel(`weddingos-workspace-${params.userId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${params.userId}` },
      () => params.onNotificationsChange()
    )
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => params.onBookingsChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'quotations' }, () => params.onBookingsChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'booking_requests' }, () => params.onBookingsChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'availability_blocks' }, () => params.onAvailabilityChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tentative_holds' }, () => params.onAvailabilityChange())
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'booking_activity_history' }, () => params.onActivityChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => params.onReviewsChange())
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        params.onStatusChange?.('connected');
      } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        params.onStatusChange?.('disconnected');
      }
    });

  return () => {
    supabase.removeChannel(channel);
    params.onStatusChange?.('disconnected');
  };
}

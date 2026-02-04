import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type TripDetail = {
  id: string;
  name: string;
  destination: string | null;
  start_date: string | null;
  end_date: string | null;
  owner_id: string;
  created_at: string;
};

export function useTrip(tripId: string | null) {
  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTrip = useCallback(async () => {
    if (!tripId) {
      setTrip(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data, error: e } = await supabase
        .from('trips')
        .select('id, name, destination, start_date, end_date, owner_id, created_at')
        .eq('id', tripId)
        .single();
      if (e) throw e;
      setTrip(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchTrip();
  }, [fetchTrip]);

  const updateTrip = useCallback(
    async (updates: {
      name?: string;
      destination?: string | null;
      start_date?: string | null;
      end_date?: string | null;
    }) => {
      if (!tripId) return;
      const { error: e } = await supabase.from('trips').update(updates).eq('id', tripId);
      if (e) throw e;
      setTrip((prev) => (prev ? { ...prev, ...updates } : null));
    },
    [tripId]
  );

  const deleteTrip = useCallback(async () => {
    if (!tripId) return;
    const { error: e } = await supabase.from('trips').delete().eq('id', tripId);
    if (e) throw e;
    setTrip(null);
  }, [tripId]);

  return { trip, loading, error, refetch: fetchTrip, updateTrip, deleteTrip };
}

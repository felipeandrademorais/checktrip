import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type TripWithProgress = {
  id: string;
  name: string;
  destination: string | null;
  start_date: string | null;
  end_date: string | null;
  owner_id: string;
  created_at: string;
  role: string;
  total_items: number;
  completed_items: number;
};

export function useTrips() {
  const [trips, setTrips] = useState<TripWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: e } = await supabase.rpc('get_my_trips');
      if (e) throw e;
      setTrips((data ?? []).map((row: Record<string, unknown>) => ({
        id: row.id as string,
        name: row.name as string,
        destination: row.destination as string | null,
        start_date: row.start_date as string | null,
        end_date: row.end_date as string | null,
        owner_id: row.owner_id as string,
        created_at: row.created_at as string,
        role: row.role as string,
        total_items: Number(row.total_items ?? 0),
        completed_items: Number(row.completed_items ?? 0),
      })));
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  return { trips, loading, error, refetch: fetchTrips };
}

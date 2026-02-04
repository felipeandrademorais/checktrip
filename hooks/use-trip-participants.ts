import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type TripParticipantWithEmail = {
  id: string;
  trip_id: string;
  user_id: string;
  role: string;
  added_at: string;
  email: string | null;
};

export function useTripParticipants(tripId: string | null) {
  const [participants, setParticipants] = useState<TripParticipantWithEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchParticipants = useCallback(async () => {
    if (!tripId) {
      setParticipants([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data: rows, error: e1 } = await supabase
        .from('trip_participants')
        .select('id, trip_id, user_id, role, added_at')
        .eq('trip_id', tripId);
      if (e1) throw e1;

      if (!rows?.length) {
        setParticipants([]);
        return;
      }

      const userIds = [...new Set(rows.map((r) => r.user_id))];
      const { data: profiles, error: e2 } = await supabase
        .from('profiles')
        .select('id, email')
        .in('id', userIds);
      if (e2) throw e2;

      const emailByUserId = new Map(
        (profiles ?? []).map((p) => [p.id, p.email ?? null])
      );

      const result: TripParticipantWithEmail[] = rows.map((r) => ({
        ...r,
        email: emailByUserId.get(r.user_id) ?? null,
      }));
      setParticipants(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  const removeParticipant = useCallback(async (userId: string) => {
    if (!tripId) return;
    const { error: e } = await supabase
      .from('trip_participants')
      .delete()
      .eq('trip_id', tripId)
      .eq('user_id', userId);
    if (e) throw e;
    setParticipants((prev) => prev.filter((p) => p.user_id !== userId));
  }, [tripId]);

  return {
    participants,
    loading,
    error,
    refetch: fetchParticipants,
    removeParticipant,
  };
}

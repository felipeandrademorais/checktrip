import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export function useTripRole(tripId: string | null) {
  const [role, setRole] = useState<'OWNER' | 'MEMBER' | null>(null);

  const fetchRole = useCallback(async () => {
    if (!tripId) {
      setRole(null);
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setRole(null);
      return;
    }
    const { data, error } = await supabase
      .from('trip_participants')
      .select('role')
      .eq('trip_id', tripId)
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) {
      setRole(null);
      return;
    }
    setRole((data?.role as 'OWNER' | 'MEMBER') ?? null);
  }, [tripId]);

  useEffect(() => {
    fetchRole();
  }, [fetchRole]);

  return { role, refetch: fetchRole };
}

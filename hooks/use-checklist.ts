import { useCallback, useEffect, useRef, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type ChecklistCategoryWithItems = {
  id: string;
  trip_id: string;
  name: string;
  order: number;
  checklist_items: Array<{
    id: string;
    category_id: string;
    name: string;
    completed: boolean;
    created_by: string | null;
    created_at: string;
  }>;
};

export function useChecklist(tripId: string | null) {
  const [categories, setCategories] = useState<ChecklistCategoryWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const categoryIdsRef = useRef<string[]>([]);
  categoryIdsRef.current = categories.map((c) => c.id);

  const fetchChecklist = useCallback(async () => {
    if (!tripId) {
      setCategories([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data: categoriesData, error: e1 } = await supabase
        .from('checklist_categories')
        .select('id, trip_id, name, order')
        .eq('trip_id', tripId)
        .order('order');
      if (e1) throw e1;

      if (!categoriesData?.length) {
        setCategories([]);
        return;
      }

      const { data: itemsData, error: e2 } = await supabase
        .from('checklist_items')
        .select('id, category_id, name, completed, created_by, created_at')
        .in(
          'category_id',
          categoriesData.map((c) => c.id)
        );
      if (e2) throw e2;

      const itemsByCategory = new Map<string, typeof itemsData>();
      for (const i of itemsData ?? []) {
        const list = itemsByCategory.get(i.category_id) ?? [];
        list.push(i);
        itemsByCategory.set(i.category_id, list);
      }

      const result: ChecklistCategoryWithItems[] = categoriesData.map((c) => ({
        ...c,
        checklist_items: (itemsByCategory.get(c.id) ?? []).sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        ),
      }));
      setCategories(result);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : String(err);
      setError(new Error(message));
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  useEffect(() => {
    if (!tripId) return;
    const channel = supabase
      .channel(`checklist:${tripId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'checklist_items',
        },
        (payload) => {
          const catId =
            (payload.new as { category_id?: string } | null)?.category_id ??
            (payload.old as { category_id?: string } | null)?.category_id;
          if (catId && categoryIdsRef.current.includes(catId)) {
            fetchChecklist();
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'checklist_categories',
          filter: `trip_id=eq.${tripId}`,
        },
        () => {
          fetchChecklist();
        }
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [tripId, fetchChecklist]);

  const addCategory = useCallback(
    async (tid: string, name: string) => {
      const nextOrder =
        categories.length > 0
          ? Math.max(...categories.map((c) => c.order), 0) + 1
          : 0;
      const { data, error: e } = await supabase
        .from('checklist_categories')
        .insert({ trip_id: tid, name: name.trim(), order: nextOrder })
        .select('id, trip_id, name, order')
        .single();
      if (e) throw e;
      setCategories((prev) => [
        ...prev,
        { ...data, checklist_items: [] } as ChecklistCategoryWithItems,
      ]);
      return data.id;
    },
    [categories]
  );

  const removeCategory = useCallback(async (categoryId: string) => {
    const { error: e } = await supabase
      .from('checklist_categories')
      .delete()
      .eq('id', categoryId);
    if (e) throw e;
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  }, []);

  const updateCategoryName = useCallback(async (categoryId: string, name: string) => {
    const { error: e } = await supabase
      .from('checklist_categories')
      .update({ name: name.trim() })
      .eq('id', categoryId);
    if (e) throw e;
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, name: name.trim() } : c))
    );
  }, []);

  const toggleItem = useCallback(async (itemId: string, completed: boolean) => {
    const { error: e } = await supabase
      .from('checklist_items')
      .update({ completed })
      .eq('id', itemId);
    if (e) throw e;
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        checklist_items: cat.checklist_items.map((it) =>
          it.id === itemId ? { ...it, completed } : it
        ),
      }))
    );
  }, []);

  const addItem = useCallback(
    async (categoryId: string, itemName: string) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data, error: e } = await supabase
        .from('checklist_items')
        .insert({
          category_id: categoryId,
          name: itemName.trim(),
          completed: false,
          created_by: user?.id ?? null,
        })
        .select('id, category_id, name, completed, created_by, created_at')
        .single();
      if (e) throw e;
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === categoryId
            ? {
                ...cat,
                checklist_items: [...cat.checklist_items, data],
              }
            : cat
        )
      );
    },
    []
  );

  const updateItemName = useCallback(async (itemId: string, name: string) => {
    const { error: e } = await supabase
      .from('checklist_items')
      .update({ name: name.trim() })
      .eq('id', itemId);
    if (e) throw e;
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        checklist_items: cat.checklist_items.map((it) =>
          it.id === itemId ? { ...it, name: name.trim() } : it
        ),
      }))
    );
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    const { error: e } = await supabase
      .from('checklist_items')
      .delete()
      .eq('id', itemId);
    if (e) throw e;
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        checklist_items: cat.checklist_items.filter((it) => it.id !== itemId),
      }))
    );
  }, []);

  return {
    categories,
    loading,
    error,
    refetch: fetchChecklist,
    addCategory,
    removeCategory,
    updateCategoryName,
    toggleItem,
    addItem,
    updateItemName,
    removeItem,
  };
}

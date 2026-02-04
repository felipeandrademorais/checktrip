import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type TemplateCategoryWithItems = {
  id: string;
  template_id: string;
  name: string;
  order: number;
  template_items: Array<{ id: string; name: string }>;
};

export type TemplateWithCategories = {
  id: string;
  name: string;
  owner_id: string | null;
  template_categories: TemplateCategoryWithItems[];
};

export function useTemplate(templateId: string | null) {
  const [template, setTemplate] = useState<TemplateWithCategories | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTemplate = useCallback(async () => {
    if (!templateId) {
      setTemplate(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data: tData, error: e1 } = await supabase
        .from('templates')
        .select('id, name, owner_id')
        .eq('id', templateId)
        .maybeSingle();
      if (e1) throw e1;
      if (!tData) {
        setTemplate(null);
        return;
      }

      const { data: categoriesData, error: e2 } = await supabase
        .from('template_categories')
        .select('id, template_id, name, order')
        .eq('template_id', templateId)
        .order('order');
      if (e2) throw e2;

      if (!categoriesData?.length) {
        setTemplate({
          ...tData,
          owner_id: (tData as { owner_id?: string | null }).owner_id ?? null,
          template_categories: [],
        });
        return;
      }

      const { data: itemsData, error: e3 } = await supabase
        .from('template_items')
        .select('id, template_category_id, name')
        .in(
          'template_category_id',
          categoriesData.map((c) => c.id)
        );
      if (e3) throw e3;

      const itemsByCategory = new Map<string, Array<{ id: string; name: string }>>();
      for (const i of itemsData ?? []) {
        const list = itemsByCategory.get(i.template_category_id) ?? [];
        list.push({ id: i.id, name: i.name });
        itemsByCategory.set(i.template_category_id, list);
      }

      const template_categories: TemplateCategoryWithItems[] = categoriesData.map(
        (c) => ({
          ...c,
          template_items: itemsByCategory.get(c.id) ?? [],
        })
      );

      setTemplate({
        ...tData,
        owner_id: (tData as { owner_id?: string | null }).owner_id ?? null,
        template_categories,
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [templateId]);

  useEffect(() => {
    fetchTemplate();
  }, [fetchTemplate]);

  const addCategory = useCallback(
    async (name: string) => {
      if (!templateId || !template) return;
      const nextOrder =
        template.template_categories.length > 0
          ? Math.max(...template.template_categories.map((c) => c.order), 0) + 1
          : 0;
      const { data, error: e } = await supabase
        .from('template_categories')
        .insert({ template_id: templateId, name: name.trim(), order: nextOrder })
        .select('id, template_id, name, order')
        .single();
      if (e) throw e;
      setTemplate((prev) =>
        prev
          ? {
              ...prev,
              template_categories: [
                ...prev.template_categories,
                { ...data, template_items: [] },
              ],
            }
          : null
      );
      return data.id;
    },
    [templateId, template]
  );

  const addItem = useCallback(
    async (categoryId: string, itemName: string) => {
      const { data, error: e } = await supabase
        .from('template_items')
        .insert({
          template_category_id: categoryId,
          name: itemName.trim(),
        })
        .select('id, name')
        .single();
      if (e) throw e;
      setTemplate((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          template_categories: prev.template_categories.map((cat) =>
            cat.id === categoryId
              ? { ...cat, template_items: [...cat.template_items, data] }
              : cat
          ),
        };
      });
    },
    []
  );

  const removeItem = useCallback(async (itemId: string) => {
    const { error: e } = await supabase
      .from('template_items')
      .delete()
      .eq('id', itemId);
    if (e) throw e;
    setTemplate((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        template_categories: prev.template_categories.map((cat) => ({
          ...cat,
          template_items: cat.template_items.filter((it) => it.id !== itemId),
        })),
      };
    });
  }, []);

  const removeCategory = useCallback(async (categoryId: string) => {
    const { error: e } = await supabase
      .from('template_categories')
      .delete()
      .eq('id', categoryId);
    if (e) throw e;
    setTemplate((prev) =>
      prev
        ? {
            ...prev,
            template_categories: prev.template_categories.filter(
              (c) => c.id !== categoryId
            ),
          }
        : null
    );
  }, []);

  const updateCategoryName = useCallback(
    async (categoryId: string, name: string) => {
      const { error: e } = await supabase
        .from('template_categories')
        .update({ name: name.trim() })
        .eq('id', categoryId);
      if (e) throw e;
      setTemplate((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          template_categories: prev.template_categories.map((c) =>
            c.id === categoryId ? { ...c, name: name.trim() } : c
          ),
        };
      });
    },
    []
  );

  const updateItemName = useCallback(async (itemId: string, name: string) => {
    const { error: e } = await supabase
      .from('template_items')
      .update({ name: name.trim() })
      .eq('id', itemId);
    if (e) throw e;
    setTemplate((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        template_categories: prev.template_categories.map((cat) => ({
          ...cat,
          template_items: cat.template_items.map((it) =>
            it.id === itemId ? { ...it, name: name.trim() } : it
          ),
        })),
      };
    });
  }, []);

  return {
    template,
    loading,
    error,
    refetch: fetchTemplate,
    addCategory,
    addItem,
    removeItem,
    removeCategory,
    updateCategoryName,
    updateItemName,
  };
}

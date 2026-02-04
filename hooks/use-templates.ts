import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type TemplateWithCategories = {
  id: string;
  name: string;
  owner_id: string | null;
  template_categories: Array<{
    id: string;
    name: string;
    order: number;
    template_items: Array<{ id: string; name: string }>;
  }>;
};

export function useTemplates() {
  const [templates, setTemplates] = useState<TemplateWithCategories[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: rpcError } = await supabase.rpc('get_visible_templates');
      if (rpcError) throw rpcError;

      const raw = (data ?? []) as Array<{
        id: string;
        name: string;
        owner_id: string | null;
        template_categories: Array<{
          id: string;
          name: string;
          order: number;
          template_items: Array<{ id: string; name: string }>;
        }>;
      }>;

      const result: TemplateWithCategories[] = raw.map((t) => ({
        id: t.id,
        name: t.name,
        owner_id: t.owner_id ?? null,
        template_categories: (t.template_categories ?? []).map((c) => ({
          id: c.id,
          name: c.name,
          order: c.order ?? 0,
          template_items: c.template_items ?? [],
        })),
      }));

      setTemplates(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return { templates, loading, error, refetch: fetchTemplates };
}

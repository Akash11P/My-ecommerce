import { supabase } from '@/lib/supabase';

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

/**
 * Resolves a product identifier (UUID, slug, or fallback ID string) into a valid Supabase Product UUID.
 * Prevents PostgreSQL 'invalid input syntax for type uuid' (22P02) errors.
 */
export async function resolveProductId(identifier: string): Promise<string | null> {
  if (!identifier) return null;
  const strId = String(identifier).trim();

  // If already a valid UUID, return immediately
  if (UUID_REGEX.test(strId)) {
    return strId;
  }

  try {
    // 1. Try resolving by exact slug match
    const { data: bySlug } = await supabase
      .from('products')
      .select('id')
      .eq('slug', strId)
      .maybeSingle();

    if (bySlug?.id && UUID_REGEX.test(bySlug.id)) {
      return bySlug.id;
    }

    // 2. Fallback: match by list index or slug / name
    const { data: allProducts } = await supabase
      .from('products')
      .select('id, name, slug')
      .order('created_at', { ascending: true });

    if (allProducts && allProducts.length > 0) {
      // Check numeric index match (e.g. "1" -> 1st product in database)
      const num = parseInt(strId, 10);
      if (!isNaN(num) && num > 0 && num <= allProducts.length) {
        return allProducts[num - 1].id;
      }

      // Check case-insensitive slug or name match
      const match = allProducts.find(
        (p) =>
          p.slug.toLowerCase() === strId.toLowerCase() ||
          p.name.toLowerCase() === strId.toLowerCase()
      );
      if (match?.id && UUID_REGEX.test(match.id)) {
        return match.id;
      }
    }
  } catch (err) {
    console.error('Error in resolveProductId:', err);
  }

  return null;
}

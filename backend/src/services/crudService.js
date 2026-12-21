import { getAdminClient, publicSupabase } from '../config/supabase.js';
import { HttpError } from '../utils/httpError.js';

/**
 * Shared Supabase CRUD service to keep all resource controllers DRY and consistent.
 */
export function createResourceService(tableName, options = {}) {
  const orderBy = options.orderBy || 'sort_order';
  const ascending = options.ascending !== undefined ? options.ascending : true;
  const hasPublishedFlag = options.hasPublishedFlag !== false;

  return {
    async listPublic(filters = {}) {
      let query = publicSupabase
        .from(tableName)
        .select('*')
        .order(orderBy, { ascending })
        .order('created_at', { ascending: false });

      if (hasPublishedFlag) {
        query = query.eq('is_published', true);
      }

      for (const [col, val] of Object.entries(filters)) {
        if (val !== undefined && val !== null && val !== '' && val !== 'all') {
          query = query.eq(col, val);
        }
      }

      const { data, error } = await query;
      if (error) throw new HttpError(500, `Failed to load ${tableName}: ${error.message}`);
      return data || [];
    },

    async listAdmin(req) {
      const client = getAdminClient(req);
      const { data, error } = await client
        .from(tableName)
        .select('*')
        .order(orderBy, { ascending })
        .order('created_at', { ascending: false });

      if (error) throw new HttpError(500, `Failed to load ${tableName}: ${error.message}`);
      return data || [];
    },

    async getById(id, req = null) {
      const client = req ? getAdminClient(req) : publicSupabase;
      const { data, error } = await client.from(tableName).select('*').eq('id', id).maybeSingle();
      if (error) throw new HttpError(500, `Failed to fetch ${tableName} item: ${error.message}`);
      if (!data) throw new HttpError(404, `${tableName} record not found.`);
      return data;
    },

    async create(req, payload) {
      const client = getAdminClient(req);
      const { data, error } = await client.from(tableName).insert(payload).select().single();
      if (error) throw new HttpError(400, `Failed to create ${tableName} record: ${error.message}`);
      return data;
    },

    async update(req, id, updates) {
      const client = getAdminClient(req);
      const { data, error } = await client
        .from(tableName)
        .update(updates)
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new HttpError(400, `Failed to update ${tableName} record: ${error.message}`);
      if (!data) throw new HttpError(404, `${tableName} record not found.`);
      return data;
    },

    async remove(req, id) {
      const client = getAdminClient(req);
      const { data, error } = await client
        .from(tableName)
        .delete()
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new HttpError(400, `Failed to delete ${tableName} record: ${error.message}`);
      if (!data) throw new HttpError(404, `${tableName} record not found.`);
      return data;
    },
  };
}

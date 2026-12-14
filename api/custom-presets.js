import { createClient } from '@supabase/supabase-js';

let client = null;

/** Prefer the shared resilient client; fall back to the public key if the
 *  service role key is not present in this environment. */
async function db() {
  if (client) return client;
  try {
    const mod = await import('./db-client.js');
    client = mod.default;
  } catch {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );
  }
  return client;
}

export default async function handler(req, res) {
  const supabase = await db();
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('custom_presets')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { module_slug, label, step_index } = req.body || {};
      if (!module_slug || !label || typeof step_index !== 'number') {
        return res.status(400).json({ error: 'module_slug, label and step_index are required' });
      }
      const { data, error } = await supabase
        .from('custom_presets')
        .insert({ module_slug, label: String(label).slice(0, 24), step_index })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'DELETE') {
      const id = (req.body && req.body.id) || Number(req.query && req.query.id);
      if (!id) return res.status(400).json({ error: 'id is required' });
      const { error } = await supabase.from('custom_presets').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}

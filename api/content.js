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
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const [mods, presets, demos] = await Promise.all([
      supabase.from('modules').select('*').order('order_index', { ascending: true }),
      supabase.from('module_presets').select('*').order('order_index', { ascending: true }),
      supabase.from('demo_steps').select('*').order('step_order', { ascending: true }),
    ]);

    if (mods.error) throw mods.error;
    if (presets.error) throw presets.error;
    if (demos.error) throw demos.error;

    const modules = (mods.data || []).map((m) => ({
      ...m,
      presets: (presets.data || []).filter((p) => p.module_id === m.id),
      demo: (demos.data || []).filter((d) => d.module_id === m.id),
    }));

    return res.status(200).json({ modules });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message });
  }
}

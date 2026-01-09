const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SERVICE_ROLE_KEY;
const anonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !serviceRoleKey || !anonKey) {
  throw new Error('SUPABASE_URL, SERVICE_ROLE_KEY, and SUPABASE_ANON_KEY must be set in environment variables');
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const verifySupabaseToken = async (token) => {
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) {
    throw new Error('Invalid token');
  }
  return data.user;
};

const createUserSupabaseClient = (token) => {
  const supabase = createClient(supabaseUrl, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
  supabase.auth.setSession({ access_token: token, refresh_token: null });
  return supabase;
};

module.exports = {
  supabaseAdmin,
  verifySupabaseToken,
  createUserSupabaseClient
};
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set in environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const verifySupabaseToken = async (token) => {
  const { data, error } = await supabase.auth.getUser(token);
  if (error) {
    throw new Error('Invalid token');
  }
  return data.user;
};

module.exports = {
  supabase,
  verifySupabaseToken
};
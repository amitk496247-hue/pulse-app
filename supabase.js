import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://qrgiidqvvzyaooysnhyd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_TL4Oidnn_FqLT1yqEETpSQ_ufE5vi-E';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

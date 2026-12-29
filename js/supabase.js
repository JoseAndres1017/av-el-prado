// Pega aquí los datos de tu proyecto en Supabase (Settings -> API)
// Mientras estén vacíos, la app funcionará 100% en modo Local (localStorage)
export const SUPABASE_URL = 'https://sjskcnabvdstdgtusaij.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_JQJuCpd7iwRmCRUfryZ4KQ_S7rrBnWM';

export const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

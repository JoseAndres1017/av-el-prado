import { supabase } from './supabase.js';
import { DEFAULT_TEAM, DEFAULT_SCHEDULE, DEFAULT_GUIDELINES } from './data.js';

const STORAGE_KEY = 'el_prado_av_state_v1';

export const state = {
  team: structuredClone(DEFAULT_TEAM),
  affinities: [],
  schedule: structuredClone(DEFAULT_SCHEDULE),
  guidelines: structuredClone(DEFAULT_GUIDELINES),
  online: false
};

export function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    team: state.team,
    affinities: state.affinities,
    schedule: state.schedule,
    guidelines: state.guidelines
  }));
}

export async function loadState() {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try { Object.assign(state, JSON.parse(local)); } catch {}
  }
  if (!supabase) { state.online = false; return state; }

  try {
    const [t, a, s, g] = await Promise.all([
      supabase.from('team_members').select('*').order('name'),
      supabase.from('affinities').select('*'),
      supabase.from('schedule_entries').select('*').order('date'),
      supabase.from('guidelines').select('*').order('sort_order')
    ]);
    if (t.data?.length) state.team = t.data;
    if (a.data) state.affinities = a.data;
    if (s.data?.length) state.schedule = s.data;
    if (g.data?.length) state.guidelines = g.data;
    state.online = true;
    saveLocal();
  } catch (e) {
    console.warn('Usando respaldo local:', e);
    state.online = false;
  }
  return state;
}

export async function syncSchedule(entries) {
  state.schedule = entries;
  saveLocal();
  if (supabase) await supabase.from('schedule_entries').upsert(entries);
}

export async function syncMember(member) {
  saveLocal();
  if (supabase) await supabase.from('team_members').upsert(member);
}

export async function syncGuideline(item) {
  saveLocal();
  if (supabase) await supabase.from('guidelines').upsert(item);
}

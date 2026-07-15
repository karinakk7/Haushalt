// ==========================================================
// Supabase Client + Datenzugriffs-Helfer
// Wird von allen Seiten (game.js, achievements.js, ...) genutzt.
// ==========================================================

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const DB = {
  // ---------------- CHARAKTERE ----------------
  async getCharacters() {
    const { data, error } = await supabaseClient
      .from('characters')
      .select('*')
      .order('slot', { ascending: true });
    if (error) throw error;
    return data;
  },

  async upsertCharacter({ slot, gamertag, avatar_url }) {
    const { data, error } = await supabaseClient
      .from('characters')
      .upsert({ slot, gamertag, avatar_url }, { onConflict: 'slot' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async uploadAvatar(file, slot) {
    const ext = file.name.split('.').pop();
    const path = `char-${slot}-${Date.now()}.${ext}`;
    const { error } = await supabaseClient.storage.from(AVATAR_BUCKET).upload(path, file, {
      upsert: true,
    });
    if (error) throw error;
    const { data } = supabaseClient.storage.from(AVATAR_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  },

  // ---------------- AUFGABEN (Tasks) ----------------
  async getTasks() {
    const { data, error } = await supabaseClient
      .from('tasks')
      .select('*')
      .order('points', { ascending: true });
    if (error) throw error;
    return data;
  },

  async addTask({ name, points, is_custom }) {
    const { data, error } = await supabaseClient
      .from('tasks')
      .insert({ name, points, is_custom })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteTask(id) {
    const { error } = await supabaseClient.from('tasks').delete().eq('id', id);
    if (error) throw error;
  },

  // ---------------- ERLEDIGUNGEN (Completions / Punkte-Log) ----------------
  async addCompletion({ character_id, task_id, task_name, points }) {
    const { data, error } = await supabaseClient
      .from('completions')
      .insert({ character_id, task_id, task_name, points })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getCompletionsForYear(year) {
    const start = `${year}-01-01T00:00:00Z`;
    const end = `${year + 1}-01-01T00:00:00Z`;
    const { data, error } = await supabaseClient
      .from('completions')
      .select('*')
      .gte('completed_at', start)
      .lt('completed_at', end)
      .order('completed_at', { ascending: true });
    if (error) throw error;
    return data;
  },

  async getRecentCompletions(limit = 15) {
    const { data, error } = await supabaseClient
      .from('completions')
      .select('*')
      .order('completed_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  },

  async deleteCompletion(id) {
    const { error } = await supabaseClient.from('completions').delete().eq('id', id);
    if (error) throw error;
  },

  // ---------------- MEILENSTEINE ----------------
  async getClaimedMilestones(year) {
    const { data, error } = await supabaseClient
      .from('milestones_claimed')
      .select('*')
      .eq('year', year);
    if (error) throw error;
    return data;
  },

  async claimMilestone({ character_id, milestone, year }) {
    const { data, error } = await supabaseClient
      .from('milestones_claimed')
      .insert({ character_id, milestone, year })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------------- EINKAUFSLISTE ----------------
  async getShoppingItems() {
    const { data, error } = await supabaseClient
      .from('shopping_items')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },

  async addShoppingItem(text) {
    const { data, error } = await supabaseClient
      .from('shopping_items')
      .insert({ text, is_checked: false })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async toggleShoppingItem(id, is_checked) {
    const { error } = await supabaseClient
      .from('shopping_items')
      .update({ is_checked })
      .eq('id', id);
    if (error) throw error;
  },

  async deleteShoppingItem(id) {
    const { error } = await supabaseClient.from('shopping_items').delete().eq('id', id);
    if (error) throw error;
  },

  // ---------------- REMINDER ----------------
  async getReminders() {
    const { data, error } = await supabaseClient
      .from('reminders')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false });
    if (error) throw error;
    return data;
  },

  async addReminder({ text, due_date }) {
    const { data, error } = await supabaseClient
      .from('reminders')
      .insert({ text, due_date: due_date || null, is_done: false })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async toggleReminder(id, is_done) {
    const { error } = await supabaseClient.from('reminders').update({ is_done }).eq('id', id);
    if (error) throw error;
  },

  async deleteReminder(id) {
    const { error } = await supabaseClient.from('reminders').delete().eq('id', id);
    if (error) throw error;
  },

  // ---------------- KALENDER ----------------
  async getCalendarEvents(fromISO, toISO) {
    const { data, error } = await supabaseClient
      .from('calendar_events')
      .select('*')
      .gte('event_date', fromISO)
      .lt('event_date', toISO)
      .order('event_date', { ascending: true });
    if (error) throw error;
    return data;
  },

  async addCalendarEvent({ title, event_date, notes }) {
    const { data, error } = await supabaseClient
      .from('calendar_events')
      .insert({ title, event_date, notes: notes || null })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteCalendarEvent(id) {
    const { error } = await supabaseClient.from('calendar_events').delete().eq('id', id);
    if (error) throw error;
  },
};

// ---------------- Hilfsfunktionen (ohne DB) ----------------
function computePoints(completions, characterId) {
  return completions
    .filter((c) => c.character_id === characterId)
    .reduce((sum, c) => sum + c.points, 0);
}

function currentYear() {
  return new Date().getFullYear();
}

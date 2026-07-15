// ==========================================================
// KONFIGURATION
// Trage hier die Zugangsdaten deines Supabase-Projekts ein.
// Zu finden unter: Supabase Dashboard -> Project Settings -> API
// ==========================================================
const SUPABASE_URL = "https://DEIN-PROJEKT.supabase.co";
const SUPABASE_ANON_KEY = "DEIN-ANON-KEY";

// Name des Storage-Buckets für Profilbilder (siehe setup.sql / README)
const AVATAR_BUCKET = "avatars";

// Punkte-Abstand zwischen zwei Meilensteinen/Belohnungen
const MILESTONE_STEP = 50;
// Euro-Betrag pro Meilenstein-Stufe (Stufe 1 = 50 Pkt = 5€, Stufe 2 = 100 Pkt = 10€, ...)
const MILESTONE_EURO_PER_STEP = 5;

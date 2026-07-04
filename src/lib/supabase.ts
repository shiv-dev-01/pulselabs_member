import { createClient } from "@supabase/supabase-js";

// const SUPABASE_URL = "https://eempdlsfnyocwysauroi.supabase.co";
const SUPABASE_URL = "https://qhbclibihzhjtlysfxek.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFoYmNsaWJpaHpoanRseXNmeGVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1ODIyMTgsImV4cCI6MjA4MjE1ODIxOH0.jm6t6_f3gcdZ7wqg7uLYzSRJiS2jaNhHZmiCXCe7ZdM";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// import { createClient } from "@supabase/supabase-js";

// const SUPABASE_URL =
//   import.meta.env.VITE_SUPABASE_URL ||
//   "https://eempdlsfnyocwysauroi.supabase.co";
//  //  "https://qhbclibihzhjtlysfxek.supabase.co";
// const SUPABASE_ANON_KEY =
//   import.meta.env.VITE_SUPABASE_ANON_KEY ||
//   "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFoYmNsaWJpaHpoanRseXNmeGVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1ODIyMTgsImV4cCI6MjA4MjE1ODIxOH0.jm6t6_f3gcdZ7wqg7uLYzSRJiS2jaNhHZmiCXCe7ZdM";

// export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

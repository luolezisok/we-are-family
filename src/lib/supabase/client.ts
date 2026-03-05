import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pobplxcsnxhdsufzihgt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBvYnBseGNzbnhoZHN1ZnppaGd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3MzU4ODEsImV4cCI6MjA4ODMxMTg4MX0.yLg6uoE-4zd6wRKUsBQpuV91SXvfGfIsWFycG3OHX8s';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
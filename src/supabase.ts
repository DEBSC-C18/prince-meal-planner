import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://ptrrvsspckwvhdcfseez.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0cnJ2c3NwY2t3dmhkY2ZzZWV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1MjYwMDEsImV4cCI6MjA5NjEwMjAwMX0.dwREvE9R72BCoCVIf5Mbb0nJLnf00sI16mcy2XpPeLk',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

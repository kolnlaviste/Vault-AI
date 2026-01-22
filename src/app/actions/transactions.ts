'use server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function clearAllTransactions() {
  const cookieStore = await cookies()
  
  // 1. Initialize Supabase
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  // 2. Next.js 15 stores Supabase tokens in a specific cookie. 
  // We will try to find the session manually.
  const allCookies = cookieStore.getAll()
  const authCookie = allCookies.find(c => c.name.includes('auth-token'))?.value

  // 3. Get the user using the server client
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  // If the standard way fails, we have a problem with how the client is shared.
  // Let's try one more fallback:
  if (!user) {
    console.error("Auth failed. Cookies present:", allCookies.map(c => c.name));
    return { error: "Server could not verify your identity. Please check your RLS policies." };
  }

  // 4. Perform the delete
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('user_id', user.id)

  if (error) return { error: error.message };

  return { success: true };
}
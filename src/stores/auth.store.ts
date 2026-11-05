import { create } from 'zustand'
import { supabase } from '@/integrations/supabase/client'

export interface User {
  id: string
  email: string
  username: string
}

interface AuthState {
  accessToken: string | null
  user: User | null
  isAuthenticated: boolean
  ready: boolean
  setAuth: (token: string, user: User) => void
  logout: () => void
  hydrate: () => void
}

// Session state mirrors Lovable Cloud auth; see initAuthListener().
export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: null,
  user: null,
  isAuthenticated: false,
  ready: false,
  setAuth: (token, user) => set({ accessToken: token, user, isAuthenticated: true }),
  logout: () => {
    void supabase.auth.signOut()
    set({ accessToken: null, user: null, isAuthenticated: false })
  },
  hydrate: () => {},
}))

let started = false
export function initAuthListener() {
  if (started) return
  started = true
  const apply = (session: Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']) => {
    if (session?.user) {
      const email = session.user.email ?? ''
      useAuthStore.setState({
        accessToken: session.access_token,
        user: { id: session.user.id, email, username: email.split('@')[0] },
        isAuthenticated: true,
        ready: true,
      })
    } else {
      useAuthStore.setState({ accessToken: null, user: null, isAuthenticated: false, ready: true })
    }
  }
  supabase.auth.onAuthStateChange((event, session) => {
    apply(session)
    if (event === 'SIGNED_IN') void supabase.rpc('link_my_memberships')
  })
  void supabase.auth.getSession().then(({ data }) => apply(data.session))
}

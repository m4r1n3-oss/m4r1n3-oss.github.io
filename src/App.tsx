import { Login } from './components/Login'
import { Main } from './components/Main'
import { SetupNotice } from './components/SetupNotice'
import { ToastProvider } from './components/Toast'
import { useAuth } from './hooks/useAuth'
import { isSupabaseConfigured } from './lib/supabase'

function Splash() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-950">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400" />
    </div>
  )
}

function Root() {
  const { session, user, loading, signIn, signUp, signOut } = useAuth()

  if (!isSupabaseConfigured) return <SetupNotice />
  if (loading) return <Splash />
  if (!session) return <Login onSignIn={signIn} onSignUp={signUp} />

  return <Main onSignOut={signOut} userEmail={user?.email ?? null} />
}

export default function App() {
  return (
    <ToastProvider>
      <Root />
    </ToastProvider>
  )
}

import { useState } from 'react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { useNavigate, Link } from '@/lib/router-compat'
import { supabase } from '@/integrations/supabase/client'
import { lovable } from '@/integrations/lovable/index'
import { toast } from 'sonner'
import { UserPlus, Mail, Lock, User, Check } from 'lucide-react'

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setOauthLoading(provider)
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin + '/login',
      })
      if (result.error) {
        toast.error(`${provider === 'google' ? 'Google' : 'Apple'} sign-up failed`)
        return
      }
      if (result.redirected) return
      navigate('/dashboard')
    } finally {
      setOauthLoading(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password !== formData.password_confirm) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: window.location.origin + '/dashboard',
          data: { first_name: formData.first_name, last_name: formData.last_name },
        },
      })
      if (error) throw error
      if (data.session) {
        toast.success('Account created successfully!')
        navigate('/dashboard')
      } else {
        toast.success('Check your email to confirm your account, then log in.')
        navigate('/login')
      }
    } catch (error) {
      toast.error((error as Error).message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="register-card w-full max-w-md transition-all">
        {/* Header */}
        <div className="register-header text-center mb-8">
          <div className="register-icon-container w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserPlus size={30} />
          </div>
          <h1 className="register-title font-heading text-3xl font-semibold text-foreground mb-2">Create your account</h1>
          <p className="register-subtitle text-muted-foreground">Start mapping your land in minutes</p>
        </div>

        {/* Social sign-up */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={oauthLoading !== null}
            className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-[#747775] bg-white py-3 pl-3 pr-3 text-sm font-medium text-[#1F1F1F] transition-all hover:bg-slate-50 disabled:opacity-60"
          >
            <GoogleLogo />
            {oauthLoading === 'google' ? 'Connecting…' : 'Continue with Google'}
          </button>
          <button
            type="button"
            onClick={() => handleOAuth('apple')}
            disabled={oauthLoading !== null}
            className="w-full flex items-center justify-center gap-2.5 rounded-lg bg-black py-3 text-sm font-medium text-white transition-all hover:bg-neutral-800 disabled:opacity-60"
          >
            {oauthLoading === 'apple' ? 'Connecting…' : 'Continue with Apple'}
          </button>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or register with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="register-form space-y-4">
          {/* Name Inputs */}
          <div className="register-name-grid grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="register-form-group flex flex-col gap-1.5">
              <label className="register-label text-sm font-medium text-foreground">First Name</label>
              <div className="register-input-wrapper relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="register-input w-full bg-card border border-input pl-10 pr-4 py-2 rounded-lg text-foreground focus:ring-2 focus:ring-primary outline-none transition-all"
                  placeholder="John"
                />
              </div>
            </div>
            <div className="register-form-group flex flex-col gap-1.5">
              <label className="register-label text-sm font-medium text-foreground">Last Name</label>
              <div className="register-input-wrapper relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="register-input w-full bg-card border border-input pl-10 pr-4 py-2 rounded-lg text-foreground focus:ring-2 focus:ring-primary outline-none transition-all"
                  placeholder="Doe"
                />
              </div>
            </div>
          </div>

          {/* Email Input */}
          <div className="register-form-group flex flex-col gap-1.5">
            <label className="register-label text-sm font-medium text-foreground">Email Address</label>
            <div className="register-input-wrapper relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="register-input w-full bg-card border border-input pl-10 pr-4 py-2 rounded-lg text-foreground focus:ring-2 focus:ring-primary outline-none transition-all"
                placeholder="your@email.com"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="register-form-group flex flex-col gap-1.5">
            <label className="register-label text-sm font-medium text-foreground">Password</label>
            <div className="register-input-wrapper relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="register-input w-full bg-card border border-input pl-10 pr-4 py-2 rounded-lg text-foreground focus:ring-2 focus:ring-primary outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Confirm Password Input */}
          <div className="register-form-group flex flex-col gap-1.5">
            <label className="register-label text-sm font-medium text-foreground">Confirm Password</label>
            <div className="register-input-wrapper relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                name="password_confirm"
                value={formData.password_confirm}
                onChange={handleChange}
                required
                className="register-input w-full bg-card border border-input pl-10 pr-4 py-2 rounded-lg text-foreground focus:ring-2 focus:ring-primary outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="register-button w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
          >
            {loading ? (
              <>
                <div className="register-button-spinner animate-spin h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Login Link */}
        <p className="register-login-text text-center text-muted-foreground text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="register-login-link text-primary font-semibold hover:underline">
            Log in here
          </Link>
        </p>

        {/* Info */}
        <div className="register-info-box bg-card border border-border p-4 rounded-lg mt-8 space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check size={14} className="text-primary" /> Secure registration with encrypted passwords
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check size={14} className="text-primary" /> Start mapping your lands immediately
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check size={14} className="text-primary" /> Full access to all features
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}

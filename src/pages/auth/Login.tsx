import { useState } from 'react'
import { useNavigate, Link } from '@/lib/router-compat'
import { supabase } from '@/integrations/supabase/client'
import { lovable } from '@/integrations/lovable/index'
import { toast } from 'sonner'
import { LogIn, Mail, Lock } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword(formData)
      if (error) throw error
      toast.success('Logged in successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error((error as Error).message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container bg-slate-50 min-h-screen flex items-center justify-center p-4">
      <div className="login-card bg-white p-8 rounded-2xl shadow-xl border border-slate-200 w-full max-w-md transition-all">
        {/* Header */}
        <div className="login-header text-center mb-8">
          <div className="login-icon-container w-16 h-16 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn size={32} />
          </div>
          <h1 className="login-title text-3xl font-bold text-slate-900 mb-2">Land Locator</h1>
          <p className="login-subtitle text-slate-500">GIS Land Management Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form space-y-5">
          {/* Email Input */}
          <div className="login-form-group flex flex-col gap-1.5">
            <label className="login-label text-sm font-medium text-slate-700">Email Address</label>
            <div className="login-input-wrapper relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="login-input w-full bg-slate-50 border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                placeholder="your@email.com"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="login-form-group flex flex-col gap-1.5">
            <label className="login-label text-sm font-medium text-slate-700">Password</label>
            <div className="login-input-wrapper relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="login-input w-full bg-slate-50 border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="login-button w-full bg-teal-700 text-white py-3 rounded-xl font-semibold hover:bg-teal-800 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? (
              <>
                <div className="login-button-spinner animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
                Logging in...
              </>
            ) : (
              <>
                <LogIn size={18} />
                Login
              </>
            )}
          </button>
        </form>

        <div className="mt-3 text-right">
          <Link to="/forgot-password" className="text-sm text-teal-700 font-semibold hover:underline">
            Forgot password or first visit after our move?
          </Link>
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
        <button
          type="button"
          onClick={async () => {
            const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin + '/login' })
            if (result.error) { toast.error('Google sign-in failed'); return }
            if (result.redirected) return
            navigate('/dashboard')
          }}
          className="w-full border border-slate-200 bg-white py-3 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-all"
        >
          Continue with Google
        </button>

        {/* Sign Up Link */}
        <p className="login-signup-text text-center text-slate-500 text-sm mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="login-signup-link text-teal-700 font-semibold hover:underline">
            Sign up now
          </Link>
        </p>

      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate, Link } from '@/lib/router-compat'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { UserPlus, Mail, Lock, User, Check } from 'lucide-react'

export default function Register() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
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
    <div className="register-container bg-slate-50 min-h-screen flex items-center justify-center p-4">
      <div className="register-card bg-white p-8 rounded-2xl shadow-xl border border-slate-200 w-full max-w-md transition-all">
        {/* Header */}
        <div className="register-header text-center mb-8">
          <div className="register-icon-container w-16 h-16 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus size={32} />
          </div>
          <h1 className="register-title text-3xl font-bold text-slate-900 mb-2">Land Locator</h1>
          <p className="register-subtitle text-slate-500">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form space-y-5">
          {/* Name Inputs */}
          <div className="register-name-grid grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="register-form-group flex flex-col gap-1.5">
              <label className="register-label text-sm font-medium text-slate-700">First Name</label>
              <div className="register-input-wrapper relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="register-input w-full bg-slate-50 border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                  placeholder="John"
                />
              </div>
            </div>
            <div className="register-form-group flex flex-col gap-1.5">
              <label className="register-label text-sm font-medium text-slate-700">Last Name</label>
              <div className="register-input-wrapper relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="register-input w-full bg-slate-50 border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                  placeholder="Doe"
                />
              </div>
            </div>
          </div>

          {/* Email Input */}
          <div className="register-form-group flex flex-col gap-1.5">
            <label className="register-label text-sm font-medium text-slate-700">Email Address</label>
            <div className="register-input-wrapper relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="register-input w-full bg-slate-50 border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                placeholder="your@email.com"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="register-form-group flex flex-col gap-1.5">
            <label className="register-label text-sm font-medium text-slate-700">Password</label>
            <div className="register-input-wrapper relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="register-input w-full bg-slate-50 border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Confirm Password Input */}
          <div className="register-form-group flex flex-col gap-1.5">
            <label className="register-label text-sm font-medium text-slate-700">Confirm Password</label>
            <div className="register-input-wrapper relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                name="password_confirm"
                value={formData.password_confirm}
                onChange={handleChange}
                required
                className="register-input w-full bg-slate-50 border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="register-button w-full bg-teal-700 text-white py-3 rounded-xl font-semibold hover:bg-teal-800 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? (
              <>
                <div className="register-button-spinner animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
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
        <p className="register-login-text text-center text-slate-500 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="register-login-link text-teal-700 font-semibold hover:underline">
            Login here
          </Link>
        </p>

        {/* Info */}
        <div className="register-info-box bg-slate-50 border border-slate-200 p-4 rounded-xl mt-8 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Check size={14} className="text-teal-600" /> Secure registration with encrypted passwords
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Check size={14} className="text-teal-600" /> Start mapping your lands immediately
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Check size={14} className="text-teal-600" /> Full access to all features
          </div>
        </div>
      </div>
    </div>
  )
}

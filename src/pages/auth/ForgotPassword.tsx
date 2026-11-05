import { useState } from 'react'
import { toast } from 'sonner'
import { KeyRound } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { Link } from '@/lib/router-compat'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)
    if (error) return toast.error(error.message)
    setSent(true)
  }

  return (
    <div className="bg-slate-50 min-h-screen flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <KeyRound size={30} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Set a new password</h1>
          <p className="text-slate-500 text-sm">
            Had an account before LandLocator moved? Enter your email and we'll send a link to verify it and choose a new password.
          </p>
        </div>
        {sent ? (
          <p className="text-center text-slate-700">Check your inbox for a link from LandLocator.</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
              Email address
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-700 outline-none" placeholder="you@example.com" />
            </label>
            <button disabled={loading} className="w-full bg-teal-700 text-white py-3 rounded-xl font-semibold hover:bg-teal-800">
              {loading ? 'Sending…' : 'Send link'}
            </button>
          </form>
        )}
        <p className="text-center text-sm mt-6"><Link to="/login" className="text-teal-700 font-semibold hover:underline">Back to login</Link></p>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/integrations/supabase/client'
import { useNavigate } from '@/lib/router-compat'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) return toast.error('Passwords do not match')
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) return toast.error(error.message)
    toast.success('Password saved')
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="bg-slate-50 min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Choose a new password</h1>
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-700 outline-none" />
        <input type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm password" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-700 outline-none" />
        <button disabled={loading} className="w-full bg-teal-700 text-white py-3 rounded-xl font-semibold hover:bg-teal-800">{loading ? 'Saving…' : 'Save password'}</button>
      </form>
    </div>
  )
}

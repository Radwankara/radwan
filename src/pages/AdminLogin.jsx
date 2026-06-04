import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function AdminLogin() {
  const { auth, doLogin } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [pass, setPass] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (auth && auth.role === 'admin') navigate('/admin-dashboard')
  }, [auth])

  function handleSubmit(e) {
    e.preventDefault()
    if (email === 'admin@bloodbank.eg' && pass === 'admin123') {
      setLoading(true)
      setTimeout(() => {
        doLogin('admin', { name: 'المدير', email: 'admin@bloodbank.eg', role: 'admin' })
        showToast('مرحباً أيها المدير!', 'success')
        navigate('/admin-dashboard')
      }, 600)
    } else {
      showToast('بيانات الدخول غير صحيحة', 'error')
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center py-8 px-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-white p-10 rounded-3xl w-full max-w-md text-center animate__animated animate__fadeInUp shadow-2xl">
        <div className="w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
          <i className="fa-solid fa-shield-halved text-3xl text-white"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">لوحة تحكم الأدمن</h2>
        <p className="text-slate-500 mb-8">للدخول كمسؤول النظام فقط</p>

        <form onSubmit={handleSubmit} className="space-y-4 text-right">
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">البريد الإلكتروني</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="admin@bloodbank.eg" className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-slate-500 transition" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">كلمة المرور</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} required placeholder="•••••••••" className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-slate-500 transition" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-slate-800 to-slate-900 text-white font-bold py-3 rounded-xl hover:from-slate-700 hover:to-slate-800 transition shadow-lg disabled:opacity-60">
            {loading ? <><i className="fa-solid fa-spinner fa-spin ml-2"></i>جاري الدخول...</> : <><i className="fa-solid fa-shield-halved ml-2"></i>دخول الأدمن</>}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-400">هذه الصفحة للمسؤولين فقط</p>
        </div>
      </div>
    </div>
  )
}

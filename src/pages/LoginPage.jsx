import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { getDonors, getHospitals, seedDemoData } from '../utils/storage.js'

export default function LoginPage() {
  const { auth, doLogin } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [mode, setMode] = useState('user')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [showSeal, setShowSeal] = useState(false)
  const [sealName, setSealName] = useState('')
  const [redirectUrl, setRedirectUrl] = useState('/')

  useEffect(() => {
    if (auth) {
      if (auth.role === 'donor') navigate('/user-dashboard')
      else if (auth.role === 'hospital') navigate('/hospital-dashboard')
      else if (auth.role === 'admin') navigate('/admin-dashboard')
    }
  }, [auth])

  function handleSubmit(e) {
    e.preventDefault()
    const userVal = email.trim()
    const passVal = pass

    if (mode === 'user') {
      const donors = getDonors()
      const donor = donors.find(d => (d.email === userVal || d.fullName === userVal) && d.password === passVal)
      if (donor) {
        doLogin('donor', donor)
        setSealName(donor.fullName)
        setRedirectUrl('/user-dashboard')
        setShowSeal(true)
      } else {
        showToast('البيانات غير صحيحة، حاول مرة أخرى أو قم بالتسجيل أولاً', 'error')
      }
    } else if (mode === 'hospital') {
      seedDemoData()
      const hospitals = getHospitals()
      const hospital = hospitals.find(h =>
        ((h.email && h.email.toLowerCase() === userVal.toLowerCase()) ||
         (h.name && h.name.trim() === userVal.trim())) &&
        h.password && h.password.trim() === passVal.trim()
      )
      if (hospital) {
        doLogin('hospital', hospital)
        setSealName(hospital.name)
        setRedirectUrl('/hospital-dashboard')
        setShowSeal(true)
      } else {
        showToast(`البيانات غير صحيحة أو المستشفى غير معتمدة (المستشفيات: ${hospitals.length})`, 'error')
      }
    }
  }

  function closeSeal() {
    setShowSeal(false)
    navigate(redirectUrl)
  }

  const modeBtn = (m, label, sub, color) => {
    const isActive = mode === m
    const borderColor = color === 'red' ? (isActive ? 'border-red-600 bg-red-50 text-red-700' : 'border-red-200 hover:border-red-500 hover:bg-red-50') : (isActive ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-blue-200 hover:border-blue-500 hover:bg-blue-50')
    const iconColor = color === 'red' ? (isActive ? 'bg-red-500' : 'bg-red-100 group-hover:bg-red-500') : (isActive ? 'bg-blue-500' : 'bg-blue-100 group-hover:bg-blue-500')
    const iconTxt = color === 'red' ? (isActive ? 'text-white' : 'text-red-500 group-hover:text-white') : (isActive ? 'text-white' : 'text-blue-500 group-hover:text-white')
    const icon = color === 'red' ? 'fa-user' : 'fa-hospital'
    return (
      <button type="button" onClick={() => setMode(m)} className={`group relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 font-bold transition-all duration-300 ${borderColor} shadow-${isActive ? 'lg' : 'none'}`}>
        <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${iconColor}`}>
          <i className={`fa-solid ${icon} text-2xl ${iconTxt} transition-all duration-300`}></i>
        </div>
        <span className="text-lg">{label}</span>
        <span className={`text-xs font-normal ${isActive ? (color === 'red' ? 'text-red-500' : 'text-blue-500') : 'text-slate-400 group-hover:' + (color === 'red' ? 'text-red-500' : 'text-blue-500')}`}>{sub}</span>
      </button>
    )
  }

  return (
    <div className="min-h-screen flex justify-center items-center py-8 px-4">
      <div className="bg-white p-10 rounded-3xl w-full max-w-lg text-center animate__animated animate__fadeInUp shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)]">
        <i className="fa-solid fa-lock text-4xl text-red-500 mb-6"></i>
        <h2 className="text-2xl font-bold mb-2">تسجيل الدخول</h2>
        <p className="text-slate-500 mb-6">اختر نوع الحساب للدخول</p>

        <div className="mb-8">
          <p className="text-sm font-bold text-slate-500 mb-3">اختر نوع الحساب للدخول</p>
          <div className="grid grid-cols-2 gap-4">
            {modeBtn('user', 'مستخدم', 'للمتبرعين والمرضى', 'red')}
            {modeBtn('hospital', 'مستشفى', 'لإدارة المخزون', 'blue')}
          </div>
          <div className="flex items-center justify-center mt-4">
            <span className={`text-sm font-bold ${mode === 'user' ? 'text-red-600' : 'text-blue-600'}`}>
              ✓ تم اختيار: {mode === 'user' ? 'مستخدم' : 'مستشفى'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-right">
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">البريد الإلكتروني / اسم المستخدم</label>
            <input type="text" value={email} onChange={e => setEmail(e.target.value)} required placeholder="أدخل البريد أو اسم المستخدم" className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">كلمة المرور</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} required placeholder="أدخل كلمة المرور" className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition" />
          </div>
          <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-red-600 transition shadow-lg">دخول</button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <Link to="/signup" className="block w-full bg-gradient-to-r from-red-600 to-red-700 text-white font-bold py-3 rounded-xl hover:from-red-700 hover:to-red-800 transition shadow-lg mb-3">
            <i className="fa-solid fa-user-plus ml-2"></i> إنشاء حساب جديد
          </Link>
          <Link to="/hospital-register" className="block w-full bg-blue-50 text-blue-700 font-bold py-3 rounded-xl hover:bg-blue-100 transition">
            <i className="fa-solid fa-hospital ml-2"></i> تسجيل كمستشفى
          </Link>
          <p className="text-slate-400 text-xs mt-3">(تسجيل المستشفى يتطلب موافقة الأدمن)</p>
          <p className="mt-3">
            <Link to="/admin-login" className="text-slate-400 text-xs hover:text-slate-600 transition">دخول الأدمن</Link>
          </p>
        </div>
      </div>

      {showSeal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full mx-4 text-center shadow-2xl animate__animated animate__zoomIn">
            <div className="w-28 h-28 bg-gradient-to-br from-red-500 via-red-600 to-red-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow-red heartbeat">
              <i className="fa-solid fa-heart-pulse text-5xl text-white"></i>
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-2">مرحباً بك!</h3>
            <p className="text-slate-500 mb-6 text-lg">مرحباً بك في موقعنا</p>
            <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-2xl p-4 mb-6 border border-red-100">
              <p className="text-red-700 font-bold text-sm">مرحباً {sealName} — تم تسجيل دخولك بنجاح!</p>
            </div>
            <button onClick={closeSeal} className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white font-bold py-3 rounded-xl hover:from-red-700 hover:to-red-800 transition shadow-lg">
              استمرار <i className="fa-solid fa-arrow-left mr-2"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

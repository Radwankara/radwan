import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { getDonors, saveDonor, getHospitals } from '../utils/storage.js'

const CITIES = ['القاهرة','الجيزة','الإسكندرية','المنصورة','أسيوط','طنطا','الشرقية','الغربية','الدقهلية','كفر الشيخ','البحيرة','سوهاج','قنا','الأقصر','أسوان','بورسعيد','السويس','دمياط','الإسماعيلية','الفيوم','بني سويف','المنيا','قليوبية','مطروح','شمال سيناء','جنوب سيناء']
const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-']

export default function SignupPage() {
  const { doLogin } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', city: 'القاهرة', bloodType: 'A+' })
  const [loading, setLoading] = useState(false)

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.phone) {
      showToast('يرجى ملء جميع الحقول المطلوبة', 'error')
      return
    }
    const donors = getDonors()
    if (donors.find(d => d.email === form.email)) {
      showToast('هذا البريد الإلكتروني مسجل بالفعل', 'error')
      return
    }
    setLoading(true)
    const hospitals = getHospitals()
    const hospital = hospitals[0]
    const donor = {
      id: Date.now(),
      fullName: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      bloodType: form.bloodType,
      governorate: form.city,
      city: form.city,
      hospitalId: hospital ? hospital.id : null,
      adminStatus: 'pending',
      gender: 'male',
      registeredAt: Date.now()
    }
    saveDonor(donor)
    doLogin('donor', donor)
    setTimeout(() => {
      setLoading(false)
      showToast('تم إنشاء حسابك بنجاح! في انتظار موافقة الأدمن', 'success')
      navigate('/user-dashboard')
    }, 800)
  }

  return (
    <div className="min-h-screen flex justify-center items-center py-8 px-4">
      <div className="bg-white p-10 rounded-3xl w-full max-w-lg text-center animate__animated animate__fadeInUp shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)]">
        <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow-red">
          <i className="fa-solid fa-user-plus text-3xl text-white"></i>
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2">إنشاء حساب جديد</h2>
        <p className="text-slate-500 mb-8">انضم لمنصتنا وكن جزءاً من منقذي الأرواح</p>

        <form onSubmit={handleSubmit} className="space-y-5 text-right">
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">الاسم بالكامل <span className="text-red-500">*</span></label>
            <input type="text" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="أدخل اسمك بالكامل" className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">البريد الإلكتروني <span className="text-red-500">*</span></label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} required placeholder="example@email.com" className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">كلمة المرور <span className="text-red-500">*</span></label>
            <input type="password" value={form.password} onChange={e => set('password', e.target.value)} required placeholder="أدخل كلمة مرور قوية" minLength={6} className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700">رقم الهاتف <span className="text-red-500">*</span></label>
            <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} required placeholder="01xxxxxxxxx" className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-2 text-slate-700">المدينة</label>
              <select value={form.city} onChange={e => set('city', e.target.value)} className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition">
                {CITIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-2 text-slate-700">فصيلة الدم</label>
              <select value={form.bloodType} onChange={e => set('bloodType', e.target.value)} className="form-input w-full px-4 py-3 rounded-xl outline-none text-right bg-slate-50 border border-slate-200 focus:border-red-500 transition">
                {BLOOD_TYPES.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white font-bold py-4 rounded-xl shadow-lg hover:from-red-700 hover:to-red-800 transition disabled:opacity-60">
            {loading ? <><i className="fa-solid fa-spinner fa-spin ml-2"></i>جاري الإنشاء...</> : 'إنشاء الحساب'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-100 text-slate-500 text-sm">
          <p>لديك حساب بالفعل؟ <Link to="/login" className="text-red-600 font-bold hover:underline">تسجيل الدخول</Link></p>
          <p className="mt-2">أو <Link to="/register" className="text-red-600 font-bold hover:underline">سجل كمتبرع بالتفصيل</Link></p>
          <p className="mt-1">أو <Link to="/hospital-register" className="text-blue-600 font-bold hover:underline">سجل كمستشفى</Link></p>
        </div>
      </div>
    </div>
  )
}

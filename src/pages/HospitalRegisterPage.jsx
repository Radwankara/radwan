import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext.jsx'
import { savePendingHospital } from '../utils/storage.js'

const GOVS = ['القاهرة','الجيزة','الإسكندرية','المنصورة','أسيوط','طنطا','الشرقية','الغربية','الدقهلية','كفر الشيخ','البحيرة','سوهاج','قنا','الأقصر','أسوان','بورسعيد','السويس','دمياط','الإسماعيلية','الفيوم','بني سويف','المنيا','قليوبية','مطروح','شمال سيناء','جنوب سيناء']

export default function HospitalRegisterPage() {
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', license: '', contactPerson: '', phone: '', email: '', password: '', confirmPassword: '', location: '', governorate: 'القاهرة', beds: '', type: 'حكومية'
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      showToast('كلمات المرور غير متطابقة', 'error')
      return
    }
    if (form.password.length < 6) {
      showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error')
      return
    }
    setLoading(true)
    const hospital = { name: form.name, license: form.license, contactPerson: form.contactPerson, phone: form.phone, email: form.email, password: form.password, location: form.governorate + (form.location ? ' — ' + form.location : ''), beds: form.beds, type: form.type }
    savePendingHospital(hospital)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 800)
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-12 max-w-md w-full text-center shadow-2xl animate__animated animate__zoomIn">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fa-solid fa-circle-check text-emerald-500 text-4xl"></i>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-4">تم إرسال الطلب!</h3>
          <p className="text-slate-500 mb-6 leading-relaxed">
            تم استلام طلب تسجيل مستشفاكم بنجاح. سيقوم فريقنا بمراجعة الطلب والتواصل معكم خلال 2-3 أيام عمل.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-right">
            <p className="text-sm font-bold text-amber-700"><i className="fa-solid fa-triangle-exclamation ml-2"></i>لن تتمكنوا من تسجيل الدخول حتى تتم الموافقة على الطلب.</p>
          </div>
          <Link to="/" className="block w-full bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition shadow-lg">
            <i className="fa-solid fa-home ml-2"></i> العودة للرئيسية
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] overflow-hidden">
          <div className="bg-gradient-to-l from-blue-700 to-blue-900 p-8 text-white text-right">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-3xl">
                <i className="fa-solid fa-hospital"></i>
              </div>
              <div>
                <h2 className="text-2xl font-black">تسجيل مستشفى جديدة</h2>
                <p className="text-blue-200 text-sm">انضم إلى شبكة بنك الدم المصري</p>
              </div>
            </div>
            <div className="bg-white/10 rounded-2xl p-4">
              <p className="text-blue-100 text-sm"><i className="fa-solid fa-info-circle ml-2"></i>سيتم مراجعة طلبكم من قبل الإدارة خلال 2-3 أيام عمل. كلمة مرور المستشفى الافتراضية: <strong>hospital123</strong></p>
            </div>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6 text-right">
              <div className="grid md:grid-cols-2 gap-5">
                {[
                  { label: 'اسم المستشفى', key: 'name', placeholder: 'مستشفى ...', required: true },
                  { label: 'رقم الترخيص', key: 'license', placeholder: 'XX-2024-XXXX', required: true },
                  { label: 'مسؤول التواصل', key: 'contactPerson', placeholder: 'د. ...', required: true },
                  { label: 'رقم الهاتف', key: 'phone', placeholder: '01xxxxxxxxx', required: true },
                  { label: 'البريد الإلكتروني', key: 'email', placeholder: 'hospital@example.com', required: true },
                  { label: 'عدد الأسرة', key: 'beds', placeholder: '100', required: false },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-sm font-bold mb-2">{f.label} {f.required && <span className="text-red-500">*</span>}</label>
                    <input type="text" value={form[f.key]} onChange={e => set(f.key, e.target.value)} required={f.required} placeholder={f.placeholder} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-blue-500 transition text-right" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-bold mb-2">المحافظة <span className="text-red-500">*</span></label>
                  <select value={form.governorate} onChange={e => set('governorate', e.target.value)} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-blue-500 transition text-right">
                    {GOVS.map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">نوع المستشفى</label>
                  <select value={form.type} onChange={e => set('type', e.target.value)} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-blue-500 transition text-right">
                    {['حكومية','خاصة','جامعية','تعليمية','متخصصة'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">كلمة المرور <span className="text-red-500">*</span></label>
                  <input type="password" value={form.password} onChange={e => set('password', e.target.value)} required placeholder="كلمة المرور (min. 6)" minLength={6} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-blue-500 transition text-right" />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">تأكيد كلمة المرور <span className="text-red-500">*</span></label>
                  <input type="password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} required placeholder="أعد كتابة كلمة المرور" className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-blue-500 transition text-right" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">العنوان التفصيلي</label>
                <input type="text" value={form.location} onChange={e => set('location', e.target.value)} placeholder="شارع، منطقة..." className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-blue-500 transition text-right" />
              </div>

              <div className="bg-blue-50 rounded-2xl p-4 text-right">
                <p className="text-sm text-blue-700 font-bold"><i className="fa-solid fa-shield-halved ml-2"></i>جميع بياناتكم محمية ومشفرة ولن تُشارَك مع أي جهة خارجية.</p>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 rounded-xl hover:from-blue-700 hover:to-blue-800 transition shadow-lg disabled:opacity-60">
                {loading ? <><i className="fa-solid fa-spinner fa-spin ml-2"></i>جاري الإرسال...</> : <><i className="fa-solid fa-hospital ml-2"></i>إرسال طلب التسجيل</>}
              </button>

              <p className="text-center text-slate-400 text-sm">
                لديك حساب بالفعل؟ <Link to="/login" className="text-blue-600 font-bold hover:underline">تسجيل الدخول</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

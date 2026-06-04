import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext.jsx'
import { saveContactMessage } from '../utils/storage.js'

export default function ContactPage() {
  const { showToast } = useToast()
  const [form, setForm] = useState({ name: '', email: '', phone: '', type: 'استفسار عام', message: '' })
  const [sent, setSent] = useState(false)

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  function handleSubmit(e) {
    e.preventDefault()
    saveContactMessage({ ...form })
    setSent(true)
    showToast('تم إرسال رسالتك بنجاح! سيتواصل معك فريقنا قريباً.', 'success')
    setForm({ name: '', email: '', phone: '', type: 'استفسار عام', message: '' })
    setTimeout(() => setSent(false), 5000)
  }

  return (
    <div className="min-h-screen pt-8 pb-16">
      <section className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 text-slate-900">تواصل معنا</h2>
          <p className="text-slate-500 text-lg">فريقنا جاهز لمساعدتك في أي وقت. لا تتردد في التواصل معنا.</p>
        </div>

        {/* Banner */}
        <div className="mb-10 bg-gradient-to-l from-red-600 to-rose-700 text-white rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-3xl shrink-0">
              <i className="fa-solid fa-circle-exclamation"></i>
            </div>
            <div className="text-right">
              <h3 className="text-xl font-bold">هل تعاني من حالة صحية معينة؟</h3>
              <p className="text-red-100 text-sm mt-1">تأكد من اطلاعك على موانع وشروط التبرع بالدم قبل التبرع.</p>
            </div>
          </div>
          <Link to="/risks" className="shrink-0 bg-white text-red-600 font-bold px-6 py-3 rounded-2xl hover:bg-red-50 transition shadow-md flex items-center gap-2 whitespace-nowrap">
            <i className="fa-solid fa-arrow-left"></i> اقرأ موانع التبرع
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Contact Info */}
          <div className="space-y-6">
            {[
              { icon: 'fa-phone', color: 'bg-red-100 text-red-600', title: 'الخط الساخن', value: '19999 - متوفر 24 ساعة' },
              { icon: 'fa-envelope', color: 'bg-blue-100 text-blue-600', title: 'البريد الإلكتروني', value: 'support@bloodbank.eg' },
              { icon: 'fa-location-dot', color: 'bg-emerald-100 text-emerald-600', title: 'العنوان', value: 'القاهرة - مصر الجديدة - شارع العروبة' },
              { icon: 'fa-clock', color: 'bg-amber-100 text-amber-600', title: 'ساعات العمل', value: 'طوال أيام الأسبوع - 24 ساعة' },
            ].map(c => (
              <div key={c.title} className="bg-white p-6 rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] border border-slate-100 flex items-center gap-4">
                <div className={`w-14 h-14 ${c.color} rounded-2xl flex items-center justify-center text-2xl shrink-0`}>
                  <i className={`fa-solid ${c.icon}`}></i>
                </div>
                <div className="text-right">
                  <h4 className="font-bold text-slate-800">{c.title}</h4>
                  <p className="text-slate-500 text-sm">{c.value}</p>
                </div>
              </div>
            ))}
            <div className="bg-amber-50 border border-amber-100 p-5 rounded-3xl">
              <h4 className="font-bold text-amber-700 mb-3 text-right"><i className="fa-solid fa-triangle-exclamation ml-2"></i>روابط مهمة</h4>
              <div className="space-y-2">
                {[
                  { to: '/risks', icon: 'fa-ban text-red-500', label: 'موانع التبرع بالدم' },
                  { to: '/terms', icon: 'fa-file-contract text-blue-500', label: 'شروط التبرع بالدم' },
                  { to: '/benefits', icon: 'fa-heart text-emerald-500', label: 'فوائد التبرع الصحية' },
                ].map(l => (
                  <Link key={l.to} to={l.to} className="flex items-center gap-3 p-3 bg-white rounded-xl hover:bg-amber-50 transition border border-amber-100">
                    <i className={`fa-solid ${l.icon}`}></i>
                    <span className="text-sm font-bold text-slate-700">{l.label}</span>
                    <i className="fa-solid fa-arrow-left text-xs text-slate-400 mr-auto"></i>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white p-8 rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] border border-slate-100">
            <h3 className="text-2xl font-bold mb-6 text-slate-800 text-right">أرسل رسالتك</h3>
            {sent && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
                <i className="fa-solid fa-circle-check text-emerald-500 text-2xl mb-2 block"></i>
                <p className="text-emerald-700 font-bold text-sm">تم إرسال رسالتك بنجاح!</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4 text-right">
              {[
                { label: 'الاسم بالكامل', key: 'name', type: 'text', placeholder: 'اسمك', required: true },
                { label: 'البريد الإلكتروني', key: 'email', type: 'email', placeholder: 'email@example.com', required: true },
                { label: 'رقم الهاتف', key: 'phone', type: 'tel', placeholder: '01xxxxxxxxx', required: false },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-bold mb-2">{f.label}</label>
                  <input type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)} required={f.required} placeholder={f.placeholder} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-red-500 transition text-right" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-bold mb-2">نوع الرسالة</label>
                <select value={form.type} onChange={e => set('type', e.target.value)} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-red-500 transition text-right">
                  {['استفسار عام','طلب دم طارئ','استفسار عن موانع التبرع','شكوى','اقتراح','طلب انضمام كمستشفى'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">رسالتك</label>
                <textarea rows={5} value={form.message} onChange={e => set('message', e.target.value)} required placeholder="اكتب رسالتك هنا..." className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-red-500 transition resize-none text-right"></textarea>
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white font-bold py-4 rounded-xl hover:from-red-700 hover:to-red-800 transition shadow-lg flex items-center justify-center gap-2">
                <i className="fa-solid fa-paper-plane"></i> إرسال الرسالة
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}

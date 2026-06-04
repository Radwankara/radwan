import React, { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getDonors, getHospitals, getBloodRequests, getPatients, getActivityLog } from '../utils/storage.js'

function animateCounter(el, target, duration = 1200) {
  if (!el) return
  let start = 0
  const step = Math.ceil(target / (duration / 16))
  const timer = setInterval(() => {
    start = Math.min(start + step, target)
    el.textContent = start.toLocaleString('ar-EG') + '+'
    if (start >= target) clearInterval(timer)
  }, 16)
}

function maskName(name) {
  if (!name) return '★★★'
  const parts = name.trim().split(' ')
  return parts.map(p => p.charAt(0) + '★'.repeat(Math.max(2, p.length - 1))).join(' ')
}

const BLOOD_COLORS = { 'A+': 'bg-red-500', 'A-': 'bg-rose-500', 'B+': 'bg-blue-500', 'B-': 'bg-indigo-500', 'AB+': 'bg-purple-500', 'AB-': 'bg-violet-500', 'O+': 'bg-emerald-500', 'O-': 'bg-teal-500', 'RH Null': 'bg-amber-500' }

const TYPE_ICONS = {
  donor: 'fa-user-plus', bloodRequest: 'fa-hand-holding-medical',
  blood_approved: 'fa-check-circle', patient: 'fa-bed-pulse',
  patient_approved: 'fa-heart-circle-check', questionnaire: 'fa-clipboard-list',
  'fa-user-pen': 'fa-user-pen',
}
const TYPE_COLORS = {
  donor: 'bg-emerald-100 text-emerald-600', bloodRequest: 'bg-red-100 text-red-600',
  blood_approved: 'bg-green-100 text-green-600', patient: 'bg-purple-100 text-purple-600',
  patient_approved: 'bg-blue-100 text-blue-600', questionnaire: 'bg-amber-100 text-amber-600',
}

export default function HomePage() {
  const [donors, setDonors] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [requests, setRequests] = useState([])
  const [patients, setPatients] = useState([])
  const [activityLog, setActivityLog] = useState([])
  const donorRef = useRef(null)
  const livesRef = useRef(null)
  const hospRef = useRef(null)
  const animated = useRef(false)

  function loadData() {
    const d = getDonors()
    const h = getHospitals()
    const r = getBloodRequests()
    const p = getPatients()
    const a = getActivityLog()
    setDonors(d)
    setHospitals(h)
    setRequests(r)
    setPatients(p)
    setActivityLog(a)
  }

  useEffect(() => {
    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!animated.current && donors.length > 0) {
      animated.current = true
      const approved = donors.filter(d => d.adminStatus === 'approved').length
      const approvedReqs = requests.filter(r => r.status === 'approved').length + patients.filter(p => p.status === 'approved').length
      const base = approved > 5 ? 320 : 0
      const livesBase = approvedReqs > 2 ? approvedReqs * 2 : 6
      setTimeout(() => {
        animateCounter(donorRef.current, approved + base)
        animateCounter(livesRef.current, approvedReqs * 3 + livesBase)
        animateCounter(hospRef.current, hospitals.length)
      }, 300)
    }
  }, [donors, requests, patients, hospitals])

  const approvedDonors = donors.filter(d => d.adminStatus === 'approved')
  const recentActivity = [...activityLog].reverse().slice(0, 6)
  const recentDonors = approvedDonors.slice(-6).reverse()

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-red-950 to-slate-900 text-white" dir="rtl">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-[600px] h-[600px] bg-red-600/20 rounded-full blur-[120px] -top-32 -right-32 animate-pulse"></div>
          <div className="absolute w-[400px] h-[400px] bg-red-800/20 rounded-full blur-[100px] bottom-0 left-0"></div>
          <div className="absolute w-[200px] h-[200px] bg-white/5 rounded-full blur-[60px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-600/20 border border-red-500/30 text-red-300 text-sm font-bold mb-8 animate__animated animate__fadeInDown">
            <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse inline-block"></span>
            مشروع تخرج — بنك الدم المصري
          </div>
          <h1 className="text-6xl md:text-8xl font-black mb-6 leading-tight animate__animated animate__fadeInUp tracking-tight">
            دمك<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-red-400 via-rose-300 to-white">
              ينقذ حياة
            </span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed animate__animated animate__fadeIn" style={{ animationDelay: '0.3s' }}>
            منصة تربط المتبرعين بالمرضى في مصر. تبرع الآن وأنقذ ٣ أرواح بوحدة دم واحدة.
          </p>
          <div className="flex flex-wrap justify-center gap-4 animate__animated animate__fadeInUp" style={{ animationDelay: '0.5s' }}>
            <Link to="/register" className="bg-red-600 hover:bg-red-700 text-white font-black px-10 py-4 rounded-2xl shadow-lg shadow-red-900/50 transition hover:scale-105 flex items-center gap-2 text-lg">
              <i className="fa-solid fa-heart-pulse"></i> سجل كمتبرع
            </Link>
            <Link to="/search" className="bg-white/10 hover:bg-white/20 text-white font-black px-10 py-4 rounded-2xl border border-white/20 transition hover:scale-105 flex items-center gap-2 text-lg backdrop-blur-sm">
              <i className="fa-solid fa-magnifying-glass"></i> البحث عن دم
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-20">
            {[
              { ref: donorRef, label: 'متبرع مسجل' },
              { ref: livesRef, label: 'روح أنقذناها' },
              { ref: hospRef, label: 'مستشفى شريك' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <p ref={s.ref} className="text-3xl md:text-4xl font-black text-red-400 mb-1">٠</p>
                <p className="text-slate-400 text-xs font-bold">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <i className="fa-solid fa-chevron-down text-white/40 text-2xl"></i>
        </div>
      </section>

      {/* Blood types */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-slate-900 mb-3">فصائل الدم المدعومة</h2>
            <p className="text-slate-500">نغطي جميع فصائل الدم في مستشفيات مصر</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bt => (
              <Link key={bt} to="/search" className={`${BLOOD_COLORS[bt] || 'bg-red-500'} text-white font-black text-lg px-5 py-3 rounded-2xl hover:scale-110 transition shadow-lg`}>
                {bt}
              </Link>
            ))}
            <Link to="/search" className="bg-amber-500 text-white font-black px-5 py-3 rounded-2xl hover:scale-110 transition shadow-lg flex items-center gap-1">
              <i className="fa-solid fa-star text-sm"></i> RH Null
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-slate-900 mb-4">كيف تعمل المنصة؟</h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">3 خطوات بسيطة لإنقاذ حياة</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { num: '١', icon: 'fa-user-plus', color: 'from-red-500 to-rose-600', title: 'سجل كمتبرع', desc: 'أكمل استمارة التسجيل وبيانات الأهلية الطبية. العملية تأخذ 3 دقائق فقط.', link: '/register', cta: 'سجل الآن' },
              { num: '٢', icon: 'fa-magnifying-glass', color: 'from-blue-500 to-indigo-600', title: 'ابحث عن متبرع', desc: 'اختر فصيلة الدم والمدينة وجد أقرب مستشفى يتوفر به مخزون.', link: '/search', cta: 'ابحث الآن' },
              { num: '٣', icon: 'fa-bed-pulse', color: 'from-purple-500 to-violet-600', title: 'طلب دم لمريض', desc: 'أرسل طلب دم مباشرة للمستشفى وتابع حالته من لوحة التحكم.', link: '/patient', cta: 'أرسل طلب' },
            ].map(f => (
              <div key={f.num} className="bg-white rounded-3xl p-8 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] border border-slate-100 text-center group hover:shadow-xl transition-all">
                <div className={`w-16 h-16 bg-gradient-to-br ${f.color} rounded-2xl flex items-center justify-center mx-auto mb-5 text-white text-2xl group-hover:scale-110 transition`}>
                  <i className={`fa-solid ${f.icon}`}></i>
                </div>
                <div className="text-5xl font-black text-slate-100 mb-3">{f.num}</div>
                <h3 className="text-xl font-black text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-5">{f.desc}</p>
                <Link to={f.link} className="text-red-600 font-bold text-sm hover:underline flex items-center justify-center gap-1">
                  {f.cta} <i className="fa-solid fa-arrow-left text-xs"></i>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Activity Feed */}
      {(recentActivity.length > 0 || recentDonors.length > 0) && (
        <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-100 text-red-600 rounded-full text-sm font-bold mb-4">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse inline-block"></span>
                مباشر الآن
              </div>
              <h2 className="text-4xl font-black text-slate-900 mb-3">النشاط الحي</h2>
              <p className="text-slate-500">آخر العمليات والتسجيلات في بنك الدم المصري</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Activity Log */}
              <div>
                <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-bolt text-amber-500"></i> آخر الأنشطة
                </h3>
                <div className="space-y-3">
                  {recentActivity.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <i className="fa-solid fa-clock text-3xl mb-2 block"></i>
                      <p>لا يوجد نشاط بعد</p>
                    </div>
                  ) : recentActivity.map((a, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${TYPE_COLORS[a.type] || 'bg-slate-100 text-slate-500'}`}>
                        <i className={`fa-solid ${a.icon || TYPE_ICONS[a.type] || 'fa-circle-dot'} text-sm`}></i>
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <p className="text-sm font-bold text-slate-800 truncate">{a.message || a.text || 'نشاط جديد'}</p>
                        <p className="text-xs text-slate-400">{a.time || ''}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent donors */}
              <div>
                <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-heart text-red-500"></i> آخر المتبرعين المعتمدين
                </h3>
                <div className="space-y-3">
                  {recentDonors.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <i className="fa-solid fa-users text-3xl mb-2 block"></i>
                      <p>لا يوجد متبرعون معتمدون بعد</p>
                    </div>
                  ) : recentDonors.map((d, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0 ${BLOOD_COLORS[d.bloodType] || 'bg-red-500'}`}>
                        {d.bloodType === 'RH Null' ? '⭐' : d.bloodType}
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <p className="text-sm font-bold text-slate-800">{maskName(d.name)}</p>
                        <p className="text-xs text-slate-400">{d.governorate || ''}</p>
                      </div>
                      <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold shrink-0">معتمد</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-red-600 to-red-800 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-5">كن بطلاً اليوم</h2>
          <p className="text-red-100 text-xl mb-8 max-w-xl mx-auto leading-relaxed">
            450 مليلتر من دمك يمكن أن تنقذ حياة 3 أشخاص. الأمر أبسط مما تتخيل.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register" className="bg-white text-red-700 font-black px-10 py-4 rounded-2xl hover:bg-red-50 transition shadow-xl hover:scale-105 flex items-center gap-2 text-lg">
              <i className="fa-solid fa-heart-pulse"></i> سجل كمتبرع
            </Link>
            <Link to="/terms" className="bg-red-700/50 hover:bg-red-700 text-white font-black px-10 py-4 rounded-2xl border border-white/20 transition hover:scale-105 flex items-center gap-2 text-lg">
              <i className="fa-solid fa-file-medical"></i> شروط التبرع
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-6 text-center">
            {[
              { icon: 'fa-hospital', color: 'text-blue-400', title: 'للمستشفيات', desc: 'سجل مستشفاكم في الشبكة', link: '/hospital-register', cta: 'سجل مستشفى' },
              { icon: 'fa-map-location-dot', color: 'text-emerald-400', title: 'خريطة المتبرعين', desc: 'شاهد توزيع المتبرعين على الخريطة', link: '/admin-map', cta: 'عرض الخريطة' },
              { icon: 'fa-triangle-exclamation', color: 'text-amber-400', title: 'موانع التبرع', desc: 'تعرف على من لا يجوز له التبرع', link: '/risks', cta: 'اقرأ الآن' },
              { icon: 'fa-headset', color: 'text-red-400', title: 'تواصل معنا', desc: 'خط ساخن 19999 — متاح 24 ساعة', link: '/contact', cta: 'تواصل الآن' },
            ].map(q => (
              <div key={q.title} className="group">
                <div className={`text-4xl mb-3 ${q.color}`}><i className={`fa-solid ${q.icon}`}></i></div>
                <h3 className="font-black text-lg mb-2">{q.title}</h3>
                <p className="text-slate-400 text-sm mb-4">{q.desc}</p>
                <Link to={q.link} className="text-red-400 font-bold text-sm hover:underline flex items-center justify-center gap-1">
                  {q.cta} <i className="fa-solid fa-arrow-left text-xs"></i>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

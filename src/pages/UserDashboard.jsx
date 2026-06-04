import React, { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import {
  getDonors, getBloodRequests, getPatients, getHospitals,
  addDonorNotification, getDonorNotifications, markAllNotificationsRead,
  saveBloodRequest, logActivity
} from '../utils/storage.js'

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
  cancelled_approved_elsewhere: 'bg-slate-100 text-slate-500',
}
const STATUS_LABEL = {
  pending: 'قيد الانتظار', approved: 'معتمد', rejected: 'مرفوض',
  cancelled_approved_elsewhere: 'اكتمل في مكان آخر',
}

const TIPS = [
  { icon: '💧', text: 'اشرب لتراً إضافياً من الماء قبل التبرع بـ ساعتين.' },
  { icon: '🥗', text: 'تناول وجبة خفيفة قبل التبرع وتجنب الدهون.' },
  { icon: '😴', text: 'نم 6-8 ساعات ليلة التبرع.' },
  { icon: '🚭', text: 'أوقف التدخين قبل التبرع بـ ساعتين على الأقل.' },
  { icon: '⏰', text: 'انتظر 90 يوماً على الأقل بين كل تبرعين.' },
  { icon: '🏥', text: 'أخبر الطاقم الطبي بأي أدوية تتناولها.' },
]

export default function UserDashboard() {
  const { currentUser, userType, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [donor, setDonor] = useState(null)
  const [bloodReqs, setBloodReqs] = useState([])
  const [patientReqs, setPatientReqs] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [notifications, setNotifications] = useState([])
  const [tipIndex, setTipIndex] = useState(0)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showEmergencyModal, setShowEmergencyModal] = useState(false)
  const [emergencyForm, setEmergencyForm] = useState({ blood: 'A+', qty: 1, city: 'القاهرة', notes: '' })
  const [editForm, setEditForm] = useState({})

  function loadData() {
    if (!currentUser) return
    const donors = getDonors()
    const me = donors.find(d => d.email === currentUser.email) || null
    setDonor(me)

    const allReqs = getBloodRequests()
    setBloodReqs(allReqs.filter(r => r.donorEmail === currentUser.email))

    const allPatients = getPatients()
    setPatientReqs(allPatients.filter(p => p.email === currentUser.email))

    setHospitals(getHospitals())

    const notifs = getDonorNotifications(currentUser.email)
    setNotifications(notifs)
  }

  useEffect(() => {
    if (userType && userType !== 'donor') {
      navigate(userType === 'hospital' ? '/hospital-dashboard' : userType === 'admin' ? '/admin-dashboard' : '/')
      return
    }
    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [currentUser, userType])

  function handleLogout() {
    logout()
    navigate('/')
  }

  function markNotifsRead() {
    if (currentUser) {
      markAllNotificationsRead(currentUser.email)
      loadData()
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length
  const pendingBloodReqs = bloodReqs.filter(r => r.status === 'pending')
  const archivedBloodReqs = bloodReqs.filter(r => r.status !== 'pending')
  const pendingPatients = patientReqs.filter(r => r.status === 'pending')
  const archivedPatients = patientReqs.filter(r => r.status !== 'pending')

  const approvedDonations = bloodReqs.filter(r => r.status === 'approved').length
  const impactLives = approvedDonations * 3
  const impactMl = approvedDonations * 450

  function submitEmergencyRequest(e) {
    e.preventDefault()
    if (!currentUser) return
    const hosp = hospitals.find(h => h.location && h.location.includes(emergencyForm.city)) || hospitals[0]
    if (!hosp) { showToast('لا توجد مستشفيات في هذه المدينة', 'error'); return }
    saveBloodRequest({
      donorName: currentUser.name || currentUser.email,
      donorEmail: currentUser.email,
      bloodType: emergencyForm.blood,
      quantity: emergencyForm.qty,
      hospitalId: hosp.id,
      hospitalName: hosp.name,
      city: emergencyForm.city,
      notes: emergencyForm.notes,
      emergency: true,
    })
    logActivity('bloodRequest', `طلب استغاثة: ${emergencyForm.blood} في ${emergencyForm.city}`, 'fa-triangle-exclamation')
    showToast('تم إرسال طلب الاستغاثة بنجاح!', 'success')
    setShowEmergencyModal(false)
    loadData()
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
        <div className="bg-white rounded-3xl p-12 max-w-md w-full text-center shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-user-lock text-3xl text-red-500"></i>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">أهلاً بك في بنك الدم المصري</h2>
          <p className="text-slate-500 mb-6">سجل دخولك أو أنشئ حساباً للاستفادة من جميع الخدمات</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/login" className="bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition shadow-lg flex items-center gap-2">
              <i className="fa-solid fa-right-to-bracket"></i> تسجيل الدخول
            </Link>
            <Link to="/register" className="bg-slate-800 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-900 transition shadow-lg flex items-center gap-2">
              <i className="fa-solid fa-user-plus"></i> إنشاء حساب
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-16" dir="rtl">
      <section className="py-6 container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-red-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg">
              <i className="fa-solid fa-user"></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold">مرحباً، {currentUser.name || currentUser.email}</h2>
              {donor && <p className="text-slate-500 text-sm mt-0.5">فصيلة دمك: <span className="text-red-600 font-bold">{donor.bloodType}</span></p>}
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/register" className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg flex items-center gap-2 text-sm">
              <i className="fa-solid fa-heart-pulse"></i> سجل كمتبرع
            </Link>
            <button onClick={() => setShowEmergencyModal(true)} className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition shadow-lg flex items-center gap-2 text-sm animate-pulse">
              <i className="fa-solid fa-triangle-exclamation"></i> طلب دم طارئ
            </button>
            <Link to="/user-reports" className="bg-slate-700 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition shadow-lg flex items-center gap-2 text-sm">
              <i className="fa-solid fa-chart-pie"></i> التقارير
            </Link>
            <Link to="/patient" className="bg-purple-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-purple-700 transition shadow-lg flex items-center gap-2 text-sm">
              <i className="fa-solid fa-bed-pulse"></i> طلب دم كمريض
            </Link>
          </div>
        </div>

        <div className="grid xl:grid-cols-4 lg:grid-cols-3 gap-6">
          {/* Sidebar */}
          <div className="hidden xl:block space-y-5">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-24">
              <div className="text-center mb-5">
                <div className="w-24 h-24 rounded-full bg-red-50 border-4 border-red-100 flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <i className="fa-solid fa-user text-4xl text-red-300"></i>
                </div>
                <h3 className="text-lg font-bold text-slate-800">{currentUser.name}</h3>
                {donor && <span className="inline-block mt-2 bg-red-100 text-red-700 px-4 py-1.5 rounded-full font-black text-xl">{donor.bloodType}</span>}
              </div>
              <div className="space-y-2.5 text-sm border-t border-slate-100 pt-4">
                {[
                  { icon: 'fa-phone', val: currentUser.phone },
                  { icon: 'fa-location-dot', val: donor?.governorate },
                  { icon: 'fa-envelope', val: currentUser.email },
                ].filter(i => i.val).map((i, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-600">
                    <i className={`fa-solid ${i.icon} text-red-400 w-4 text-center shrink-0`}></i>
                    <span className="truncate text-xs">{i.val}</span>
                  </div>
                ))}
              </div>
              {donor && (
                <div className={`mt-4 px-3 py-2 rounded-xl text-center text-sm font-bold ${donor.adminStatus === 'approved' ? 'bg-emerald-100 text-emerald-700' : donor.adminStatus === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'}`}>
                  <i className={`fa-solid ${donor.adminStatus === 'approved' ? 'fa-check-circle' : donor.adminStatus === 'rejected' ? 'fa-times-circle' : 'fa-clock'} ml-1`}></i>
                  {donor.adminStatus === 'approved' ? 'متبرع معتمد' : donor.adminStatus === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                </div>
              )}
              <div className="mt-4 space-y-2">
                <button onClick={() => setShowEditModal(true)} className="w-full bg-slate-100 text-slate-700 font-bold py-2.5 rounded-xl hover:bg-slate-200 transition flex items-center justify-center gap-2 text-sm">
                  <i className="fa-solid fa-pen-to-square"></i> تعديل بياناتي
                </button>
                <button onClick={handleLogout} className="w-full bg-red-50 text-red-600 font-bold py-2.5 rounded-xl hover:bg-red-100 transition flex items-center justify-center gap-2 text-sm">
                  <i className="fa-solid fa-right-from-bracket"></i> تسجيل الخروج
                </button>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-l from-amber-400 to-yellow-500"></div>
              <div className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
                    <i className="fa-solid fa-lightbulb text-amber-500 text-sm"></i>
                  </div>
                  <h3 className="text-sm font-black text-slate-700">نصائح التبرع بالدم</h3>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                  <p className="text-xl mb-2">{TIPS[tipIndex].icon}</p>
                  <p className="text-sm font-bold text-slate-700 leading-relaxed">{TIPS[tipIndex].text}</p>
                  <button onClick={() => setTipIndex(i => (i + 1) % TIPS.length)} className="mt-3 text-xs px-3 py-1.5 rounded-full font-bold bg-amber-500 text-white hover:bg-amber-600 transition flex items-center gap-1">
                    <i className="fa-solid fa-shuffle text-xs"></i> نصيحة أخرى
                  </button>
                </div>
              </div>
            </div>

            {/* Impact */}
            <div className="rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)' }}>
              <div className="p-4">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                    <i className="fa-solid fa-heart-pulse text-red-400 text-sm"></i>
                  </div>
                  <h3 className="text-sm font-black text-white">أثر تبرعاتك</h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: approvedDonations, label: 'تبرعاتي', color: 'text-white' },
                    { val: impactLives, label: 'حياة أنقذتها', color: 'text-red-400' },
                    { val: impactMl, label: 'مل دم', color: 'text-blue-300' },
                  ].map((s, i) => (
                    <div key={i} className="bg-white/8 rounded-xl p-2.5 text-center border border-white/10">
                      <p className={`text-xl font-black leading-none ${s.color}`}>{s.val}</p>
                      <p className="text-[9px] text-white/50 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Cards */}
          <div className="xl:col-span-2 lg:col-span-2 space-y-5">
            {/* Donation Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-5 bg-red-500 rounded-full"></div>
                <p className="text-sm font-black text-slate-500 uppercase tracking-wide">أنشطة التبرع</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {/* Pending Blood Requests */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                  <div className="h-1.5 bg-gradient-to-l from-amber-400 to-red-500"></div>
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
                        <i className="fa-solid fa-hand-holding-medical text-red-600 text-sm"></i>
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-700">طلباتي كمتبرع</h3>
                        <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold">قيد الانتظار</span>
                      </div>
                    </div>
                    <div className="flex-1 max-h-40 overflow-y-auto space-y-1.5">
                      {pendingBloodReqs.length === 0 ? (
                        <p className="text-slate-400 text-xs text-center py-3">لا توجد طلبات.</p>
                      ) : pendingBloodReqs.map((r, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 bg-amber-50 rounded-xl border border-amber-100">
                          <span className="text-xs font-black bg-amber-500 text-white px-2 py-0.5 rounded-lg">{r.bloodType}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-700 truncate">{r.hospitalName}</p>
                            <p className="text-[10px] text-slate-400">{r.date?.split('T')[0] || ''}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Link to="/search" className="mt-3 block w-full bg-red-50 text-red-600 text-center font-bold py-2 rounded-xl hover:bg-red-100 transition text-xs border border-red-200">
                      <i className="fa-solid fa-magnifying-glass ml-1"></i> ابحث عن مستشفى
                    </Link>
                  </div>
                </div>

                {/* Archive Blood Requests */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                  <div className="h-1.5 bg-gradient-to-l from-emerald-400 to-teal-500"></div>
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
                        <i className="fa-solid fa-box-archive text-emerald-600 text-sm"></i>
                      </div>
                      <h3 className="text-sm font-black text-slate-700">أرشيف تبرعاتي</h3>
                    </div>
                    <div className="flex-1 max-h-40 overflow-y-auto space-y-1.5">
                      {archivedBloodReqs.length === 0 ? (
                        <p className="text-slate-400 text-xs text-center py-3">لا يوجد أرشيف.</p>
                      ) : archivedBloodReqs.map((r, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                          <span className="text-xs font-black bg-red-100 text-red-600 px-2 py-0.5 rounded-lg">{r.bloodType}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-700 truncate">{r.hospitalName}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${STATUS_BADGE[r.status] || 'bg-slate-100 text-slate-500'}`}>
                            {STATUS_LABEL[r.status] || r.status}
                          </span>
                        </div>
                      ))}
                    </div>
                    <Link to="/user-reports" className="mt-3 block w-full bg-emerald-50 text-emerald-700 text-center font-bold py-2 rounded-xl hover:bg-emerald-100 transition text-xs border border-emerald-200">
                      <i className="fa-solid fa-chart-pie ml-1"></i> عرض التقارير
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Requests */}
            <div className="rounded-2xl border-2 border-red-200 bg-gradient-to-l from-red-50 via-orange-50 to-amber-50 shadow-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-l from-red-400 via-orange-400 to-amber-400"></div>
              <div className="p-4">
                <h3 className="text-sm font-black mb-3 flex items-center gap-2">
                  <span className="w-7 h-7 bg-red-600 rounded-full flex items-center justify-center shrink-0 animate-pulse">
                    <i className="fa-solid fa-triangle-exclamation text-white text-xs"></i>
                  </span>
                  طلبات الاستغاثة النشطة
                  <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full font-bold">عاجل</span>
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {bloodReqs.filter(r => r.emergency && r.status === 'pending').length === 0 ? (
                    <p className="text-slate-400 text-sm text-center py-4 sm:col-span-2">لا توجد طلبات استغاثة نشطة حالياً.</p>
                  ) : bloodReqs.filter(r => r.emergency && r.status === 'pending').map((r, i) => (
                    <div key={i} className="bg-white rounded-xl p-3 border border-red-100 shadow-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black bg-red-600 text-white px-2 py-0.5 rounded">{r.bloodType}</span>
                        <div>
                          <p className="text-xs font-bold text-slate-700">{r.hospitalName}</p>
                          <p className="text-[10px] text-slate-400">{r.city}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Patient */}
          <div className="space-y-5">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-5 bg-purple-500 rounded-full"></div>
              <p className="text-sm font-black text-slate-500 tracking-wide">طلبات المريض</p>
            </div>

            {/* Pending Patient */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-l from-violet-400 to-purple-600"></div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center">
                    <i className="fa-solid fa-bed-pulse text-purple-600 text-xs"></i>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-700">طلباتي كمريض</h3>
                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold">قيد الانتظار</span>
                  </div>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5">
                  {pendingPatients.length === 0 ? (
                    <p className="text-slate-400 text-xs text-center py-2">لا توجد طلبات.</p>
                  ) : pendingPatients.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-purple-50 rounded-xl border border-purple-100">
                      <span className="text-xs font-black bg-purple-500 text-white px-2 py-0.5 rounded">{p.bloodType}</span>
                      <p className="text-xs font-bold text-slate-700 truncate flex-1">{p.targetHospitalName}</p>
                    </div>
                  ))}
                </div>
                <Link to="/patient" className="mt-2 block w-full bg-purple-600 text-white text-center font-bold py-2 rounded-xl hover:bg-purple-700 transition text-xs">
                  <i className="fa-solid fa-plus ml-1"></i> طلب دم كمريض
                </Link>
              </div>
            </div>

            {/* Patient Archive */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-l from-fuchsia-400 to-purple-500"></div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-fuchsia-100 flex items-center justify-center">
                    <i className="fa-solid fa-box-archive text-fuchsia-600 text-xs"></i>
                  </div>
                  <h3 className="text-sm font-black text-slate-700">أرشيف طلبات المريض</h3>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5">
                  {archivedPatients.length === 0 ? (
                    <p className="text-slate-400 text-xs text-center py-2">لا يوجد أرشيف.</p>
                  ) : archivedPatients.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-xs font-black bg-fuchsia-100 text-fuchsia-700 px-1.5 py-0.5 rounded">{p.bloodType}</span>
                      <p className="text-xs flex-1 truncate text-slate-600">{p.targetHospitalName}</p>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${STATUS_BADGE[p.status] || 'bg-slate-100 text-slate-500'}`}>
                        {STATUS_LABEL[p.status] || p.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-l from-red-400 to-rose-600"></div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center">
                      <i className="fa-solid fa-bell text-red-600 text-xs"></i>
                    </div>
                    <h3 className="text-sm font-black text-slate-700">الإشعارات</h3>
                    {unreadCount > 0 && <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded-full font-bold">{unreadCount}</span>}
                  </div>
                  <button onClick={markNotifsRead} className="text-[10px] text-slate-400 hover:text-red-600 font-bold transition">قراءة الكل</button>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center py-6 gap-2">
                      <i className="fa-regular fa-bell text-2xl text-slate-300"></i>
                      <p className="text-xs text-slate-400">لا توجد إشعارات بعد</p>
                    </div>
                  ) : [...notifications].reverse().map((n, i) => (
                    <div key={i} className={`p-2.5 rounded-xl text-right ${n.read ? 'bg-slate-50' : 'bg-red-50 border border-red-100'}`}>
                      <p className={`text-xs font-bold ${n.read ? 'text-slate-600' : 'text-slate-800'}`}>{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{n.time || ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Donor Status */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-l from-slate-400 to-slate-600"></div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                    <i className="fa-solid fa-id-card text-slate-600 text-xs"></i>
                  </div>
                  <h3 className="text-sm font-black text-slate-700">حالة تسجيلي كمتبرع</h3>
                </div>
                {donor ? (
                  <div className={`p-3 rounded-xl text-center text-sm font-bold ${donor.adminStatus === 'approved' ? 'bg-emerald-50 text-emerald-700' : donor.adminStatus === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>
                    <i className={`fa-solid ${donor.adminStatus === 'approved' ? 'fa-check-circle' : donor.adminStatus === 'rejected' ? 'fa-times-circle' : 'fa-clock'} ml-1`}></i>
                    {donor.adminStatus === 'approved' ? 'تم الاعتماد ✓' : donor.adminStatus === 'rejected' ? 'تم الرفض' : 'قيد المراجعة...'}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 text-center py-2">لم تسجل كمتبرع بعد</p>
                )}
                <Link to="/register" className="mt-2 block w-full bg-slate-100 text-slate-700 text-center font-bold py-2 rounded-xl hover:bg-slate-200 transition text-xs">
                  <i className="fa-solid fa-pen-to-square ml-1"></i> {donor ? 'تعديل التسجيل' : 'سجل كمتبرع'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex justify-center items-center z-50 px-4" onClick={() => setShowEmergencyModal(false)}>
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4 text-slate-800 text-center">طلب دم في حالة طوارئ</h3>
            <form onSubmit={submitEmergencyRequest} className="space-y-4 text-right">
              <div>
                <label className="block text-sm font-bold mb-2">الفصيلة المطلوبة</label>
                <select value={emergencyForm.blood} onChange={e => setEmergencyForm(f => ({ ...f, blood: e.target.value }))} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none">
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-','RH Null'].map(b => <option key={b} value={b}>{b === 'RH Null' ? '⭐ RH Null (الدم الذهبي)' : b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">الكمية (وحدات)</label>
                <input type="number" min={1} value={emergencyForm.qty} onChange={e => setEmergencyForm(f => ({ ...f, qty: e.target.value }))} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">المدينة</label>
                <select value={emergencyForm.city} onChange={e => setEmergencyForm(f => ({ ...f, city: e.target.value }))} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none">
                  {['القاهرة','الجيزة','الإسكندرية','المنصورة','أسيوط','طنطا'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">ملاحظات</label>
                <textarea rows={2} value={emergencyForm.notes} onChange={e => setEmergencyForm(f => ({ ...f, notes: e.target.value }))} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none resize-none text-right"></textarea>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowEmergencyModal(false)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition">إلغاء</button>
                <button type="submit" className="flex-1 bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition shadow-lg animate-pulse">
                  <i className="fa-solid fa-triangle-exclamation ml-1"></i> إرسال الطلب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

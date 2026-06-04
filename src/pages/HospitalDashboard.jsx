import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import {
  getDonors, getBloodRequests, updateBloodRequestStatus,
  getPatients, updatePatientStatus, getWaitingList, addToWaitingList, archiveWaitingItem,
  getBloodInventory, setBloodInventory, getHospitals, logActivity, addDonorNotification
} from '../utils/storage.js'

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700', approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
}
const STATUS_LABEL = { pending: 'قيد الانتظار', approved: 'معتمد', rejected: 'مرفوض' }
const BLOOD_TYPES_ALL = ['A+','A-','B+','B-','AB+','AB-','O+','O-','RH Null']

const HOSPITAL_TIPS = [
  { icon: '🏥', text: 'تأكد من تحديث مخزون الدم يومياً لضمان دقة البيانات.' },
  { icon: '📋', text: 'راجع استمارات التبرع الواردة بانتظام وأبلغ المتبرع بالنتيجة.' },
  { icon: '⚡', text: 'في حالات الطوارئ، تواصل مع المستشفيات الأخرى في شبكتنا.' },
  { icon: '📊', text: 'استخدم التقارير لتحليل الاتجاهات وتخطيط المخزون.' },
]

export default function HospitalDashboard() {
  const { currentUser, userType, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [donors, setDonors] = useState([])
  const [bloodReqs, setBloodReqs] = useState([])
  const [patients, setPatients] = useState([])
  const [waitingList, setWaitingList] = useState([])
  const [inventory, setInventoryState] = useState({})
  const [tipIndex, setTipIndex] = useState(0)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [showAddWaiting, setShowAddWaiting] = useState(false)
  const [waitingForm, setWaitingForm] = useState({ name: '', bloodType: 'A+', quantity: 1, notes: '' })
  const [logoImg, setLogoImg] = useState(null)

  function loadData() {
    if (!currentUser) return
    const hospId = currentUser.id

    setDonors(getDonors().filter(d => d.hospitalId === hospId && d.adminStatus === 'approved'))
    setBloodReqs(getBloodRequests().filter(r => r.hospitalId === hospId))
    setPatients(getPatients().filter(p => p.targetHospitalId === hospId))
    setWaitingList(getWaitingList().filter(w => w.hospitalId === hospId))

    const inv = getBloodInventory()
    setInventoryState(inv[hospId] || {})

    const storedLogo = localStorage.getItem(`hospital_logo_${hospId}`)
    if (storedLogo) setLogoImg(storedLogo)
  }

  useEffect(() => {
    if (userType && userType !== 'hospital') {
      navigate(userType === 'admin' ? '/admin-dashboard' : userType === 'donor' ? '/user-dashboard' : '/')
      return
    }
    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [currentUser, userType])

  if (!currentUser || userType !== 'hospital') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="fa-solid fa-lock text-4xl text-slate-300 mb-4 block"></i>
          <p className="text-slate-500 mb-4">يجب تسجيل الدخول كمستشفى للوصول لهذه الصفحة</p>
          <Link to="/login" className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition">تسجيل الدخول</Link>
        </div>
      </div>
    )
  }

  const hospId = currentUser.id

  function handleLogoUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const b64 = ev.target.result
      localStorage.setItem(`hospital_logo_${hospId}`, b64)
      setLogoImg(b64)
      showToast('تم حفظ شعار المستشفى', 'success')
    }
    reader.readAsDataURL(file)
  }

  function updateInv(bt, delta) {
    const inv = getBloodInventory()
    if (!inv[hospId]) inv[hospId] = {}
    inv[hospId][bt] = Math.max(0, (inv[hospId][bt] || 0) + delta)
    setBloodInventory(inv)
    setInventoryState({ ...inv[hospId] })
  }

  function approveBloodReq(reqId, donorEmail, appointmentDate) {
    updateBloodRequestStatus(reqId, 'approved', appointmentDate)
    if (donorEmail) {
      addDonorNotification(donorEmail, `تمت الموافقة على طلب التبرع الخاص بك في ${currentUser.name}`)
    }
    logActivity('blood_approved', `تمت الموافقة على طلب دم في ${currentUser.name}`, 'fa-check-circle')
    showToast('تمت الموافقة على الطلب', 'success')
    loadData()
  }

  function rejectBloodReq(reqId, donorEmail) {
    updateBloodRequestStatus(reqId, 'rejected')
    if (donorEmail) addDonorNotification(donorEmail, `تم رفض طلب التبرع في ${currentUser.name}`)
    showToast('تم رفض الطلب', 'error')
    loadData()
  }

  function approvePatient(patientId) {
    updatePatientStatus(patientId, 'approved')
    logActivity('patient_approved', `تمت الموافقة على طلب مريض في ${currentUser.name}`, 'fa-heart-circle-check')
    showToast('تمت الموافقة على طلب المريض', 'success')
    loadData()
  }

  function rejectPatient(patientId) {
    updatePatientStatus(patientId, 'rejected')
    showToast('تم رفض طلب المريض', 'error')
    loadData()
  }

  function addWaiting(e) {
    e.preventDefault()
    addToWaitingList({ ...waitingForm, hospitalId: hospId, hospitalName: currentUser.name })
    showToast('تمت إضافة المريض لقائمة الانتظار', 'success')
    setShowAddWaiting(false)
    setWaitingForm({ name: '', bloodType: 'A+', quantity: 1, notes: '' })
    loadData()
  }

  function archiveWaiting(itemId) {
    archiveWaitingItem(itemId)
    showToast('تمت أرشفة السجل', 'success')
    loadData()
  }

  const pendingBloodReqs = bloodReqs.filter(r => r.status === 'pending')
  const archivedBloodReqs = bloodReqs.filter(r => r.status !== 'pending')
  const pendingPatients = patients.filter(p => p.status === 'pending')
  const archivedPatients = patients.filter(p => p.status !== 'pending')
  const activeWaiting = waitingList.filter(w => w.status !== 'archived')
  const archivedWaiting = waitingList.filter(w => w.status === 'archived')
  const donorsWithQuestionnaire = donors.filter(d => d.questionnaire)

  return (
    <div className="min-h-screen bg-slate-50 pb-16" dir="rtl">
      <section className="py-8 container mx-auto px-3 sm:px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-10 gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-2xl sm:text-3xl shadow-lg overflow-hidden cursor-pointer hover:opacity-90 transition relative" onClick={() => document.getElementById('hospitalLogoInputR').click()}>
                {logoImg ? <img src={logoImg} alt="شعار" className="w-full h-full object-cover" /> : <i className="fa-solid fa-hospital"></i>}
              </div>
              <label className="absolute -bottom-1 -left-1 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-slate-50 transition">
                <i className="fa-solid fa-camera text-[10px] text-slate-600"></i>
              </label>
              <input type="file" id="hospitalLogoInputR" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            </div>
            <div>
              <h2 className="text-xl sm:text-3xl font-bold">{currentUser.name}</h2>
              <p className="text-slate-500 mt-1 text-sm">رقم الترخيص: <span className="text-slate-700 font-bold">{currentUser.license || '-'}</span></p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/hospital-reports" className="bg-slate-700 text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold hover:bg-slate-800 transition flex items-center gap-2 text-sm">
              <i className="fa-solid fa-chart-pie"></i> التقارير
            </Link>
            <button onClick={() => { logout(); navigate('/') }} className="bg-slate-200 text-slate-700 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold hover:bg-slate-300 transition text-sm">خروج</button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Inventory */}
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] p-4 sm:p-6 border border-slate-100">
              <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center gap-2">
                <i className="fa-solid fa-droplet text-red-500"></i> إدارة مخزون الدم
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4">
                {BLOOD_TYPES_ALL.map(bt => (
                  <div key={bt} className="bg-slate-50 rounded-2xl p-3 border border-slate-100 text-center">
                    <p className="font-black text-sm text-slate-900 mb-2">{bt === 'RH Null' ? '⭐ RH Null' : bt}</p>
                    <p className="text-2xl font-black text-red-600 mb-3">{inventory[bt] || 0}</p>
                    <div className="flex gap-1 justify-center">
                      <button onClick={() => updateInv(bt, -1)} className="w-7 h-7 bg-red-100 text-red-600 rounded-lg text-sm hover:bg-red-200 transition font-bold">-</button>
                      <button onClick={() => updateInv(bt, 1)} className="w-7 h-7 bg-emerald-100 text-emerald-600 rounded-lg text-sm hover:bg-emerald-200 transition font-bold">+</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Questionnaires */}
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] p-4 sm:p-5 border border-slate-100">
              <h3 className="text-lg sm:text-xl font-bold mb-2 flex items-center gap-2 flex-wrap">
                <i className="fa-solid fa-clipboard-list text-blue-600"></i>
                استمارات التبرع الواردة
                {donorsWithQuestionnaire.length > 0 && <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">{donorsWithQuestionnaire.length}</span>}
              </h3>
              <p className="text-xs text-slate-400 mb-3">الاستمارات الطبية المرسلة من المتبرعين</p>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse min-w-[480px]">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs sm:text-sm">
                    <tr>
                      <th className="p-2 sm:p-3 font-bold">اسم المتبرع</th>
                      <th className="p-2 sm:p-3 font-bold">الفصيلة</th>
                      <th className="p-2 sm:p-3 font-bold hidden sm:table-cell">الهاتف</th>
                      <th className="p-2 sm:p-3 font-bold">الحالة</th>
                      <th className="p-2 sm:p-3 font-bold text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {donorsWithQuestionnaire.length === 0 ? (
                      <tr><td colSpan={5} className="text-center text-slate-400 py-6">لا توجد استمارات</td></tr>
                    ) : donorsWithQuestionnaire.map(d => (
                      <tr key={d.id}>
                        <td className="p-2 sm:p-3 font-bold">{d.name}</td>
                        <td className="p-2 sm:p-3"><span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">{d.bloodType}</span></td>
                        <td className="p-2 sm:p-3 hidden sm:table-cell text-slate-500">{d.phone}</td>
                        <td className="p-2 sm:p-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[d.adminStatus] || 'bg-amber-100 text-amber-700'}`}>{STATUS_LABEL[d.adminStatus] || 'قيد الانتظار'}</span></td>
                        <td className="p-2 sm:p-3 text-center">
                          <button onClick={() => showToast('تم قبول المتبرع', 'success')} className="bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded-lg text-xs hover:bg-emerald-200 transition ml-1">قبول</button>
                          <button onClick={() => showToast('تم رفض المتبرع', 'error')} className="bg-red-100 text-red-600 font-bold px-2 py-1 rounded-lg text-xs hover:bg-red-200 transition">رفض</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Patients Table */}
            {[
              { title: 'سجلات المرضى المسجلين', icon: 'fa-bed-pulse', color: 'text-purple-600', data: pendingPatients, badge: pendingPatients.length, badgeColor: 'bg-purple-500', isPending: true },
              { title: 'أرشيف المرضى', icon: 'fa-box-archive', color: 'text-purple-600', data: archivedPatients, badge: 0, badgeColor: '', isPending: false },
            ].map(section => (
              <div key={section.title} className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] p-4 sm:p-6 border border-slate-100">
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center gap-2 flex-wrap">
                  <i className={`fa-solid ${section.icon} ${section.color}`}></i>
                  {section.title}
                  {section.badge > 0 && <span className={`${section.badgeColor} text-white text-xs px-2 py-0.5 rounded-full font-bold`}>{section.badge}</span>}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[500px]">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs sm:text-sm">
                      <tr>
                        <th className="p-2 sm:p-3 font-bold hidden sm:table-cell">م</th>
                        <th className="p-2 sm:p-3 font-bold">الاسم</th>
                        <th className="p-2 sm:p-3 font-bold">الفصيلة</th>
                        <th className="p-2 sm:p-3 font-bold hidden sm:table-cell">الهاتف</th>
                        <th className="p-2 sm:p-3 font-bold hidden md:table-cell">الكمية</th>
                        <th className="p-2 sm:p-3 font-bold">الحالة</th>
                        {section.isPending && <th className="p-2 sm:p-3 font-bold">الإجراءات</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {section.data.length === 0 ? (
                        <tr><td colSpan={6} className="text-center text-slate-400 py-6">لا يوجد سجلات</td></tr>
                      ) : section.data.map((p, i) => (
                        <tr key={p.id || i} className="hover:bg-slate-50">
                          <td className="p-2 sm:p-3 hidden sm:table-cell text-slate-400">{i + 1}</td>
                          <td className="p-2 sm:p-3 font-bold">{p.fullName}</td>
                          <td className="p-2 sm:p-3"><span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold">{p.bloodType}</span></td>
                          <td className="p-2 sm:p-3 hidden sm:table-cell text-slate-500">{p.phone}</td>
                          <td className="p-2 sm:p-3 hidden md:table-cell text-slate-700">{p.bagsCount} وحدة</td>
                          <td className="p-2 sm:p-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[p.status]}`}>{STATUS_LABEL[p.status]}</span></td>
                          {section.isPending && (
                            <td className="p-2 sm:p-3">
                              <button onClick={() => setSelectedPatient(p)} className="bg-blue-100 text-blue-600 font-bold px-2 py-1 rounded-lg text-xs hover:bg-blue-200 transition ml-1">تفاصيل</button>
                              <button onClick={() => approvePatient(p.id)} className="bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded-lg text-xs hover:bg-emerald-200 transition ml-1">قبول</button>
                              <button onClick={() => rejectPatient(p.id)} className="bg-red-100 text-red-600 font-bold px-2 py-1 rounded-lg text-xs hover:bg-red-200 transition">رفض</button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {/* Donors Table */}
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] p-4 sm:p-5 border border-slate-100">
              <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center gap-2">
                <i className="fa-solid fa-hand-holding-heart text-emerald-500"></i> المتبرعون المعتمدون
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse min-w-[480px]">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs sm:text-sm">
                    <tr>
                      <th className="p-2 sm:p-3 font-bold">الاسم</th>
                      <th className="p-2 sm:p-3 font-bold">الفصيلة</th>
                      <th className="p-2 sm:p-3 font-bold hidden sm:table-cell">الهاتف</th>
                      <th className="p-2 sm:p-3 font-bold hidden md:table-cell">المدينة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {donors.length === 0 ? (
                      <tr><td colSpan={4} className="text-center text-slate-400 py-6">لا يوجد متبرعون</td></tr>
                    ) : donors.map((d, i) => (
                      <tr key={d.id || i} className="hover:bg-slate-50">
                        <td className="p-2 sm:p-3 font-bold">{d.name}</td>
                        <td className="p-2 sm:p-3"><span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">{d.bloodType}</span></td>
                        <td className="p-2 sm:p-3 hidden sm:table-cell text-slate-500">{d.phone}</td>
                        <td className="p-2 sm:p-3 hidden md:table-cell text-slate-500">{d.governorate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Side Column */}
          <div className="space-y-4 sm:space-y-6">
            {/* Blood Requests */}
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] p-4 sm:p-5 border border-slate-100">
              <h3 className="text-base sm:text-lg font-bold mb-3 flex items-center gap-2 flex-wrap">
                <i className="fa-solid fa-hand-holding-medical text-emerald-600"></i>
                طلبات الدم (متبرعون)
                {pendingBloodReqs.length > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">{pendingBloodReqs.length}</span>}
              </h3>
              <p className="text-xs text-slate-400 mb-3">حدد موعد التبرع عند الموافقة</p>
              <div className="space-y-3">
                {pendingBloodReqs.length === 0 ? (
                  <p className="text-center text-slate-400 text-sm py-4">لا توجد طلبات معلقة</p>
                ) : pendingBloodReqs.map(r => (
                  <div key={r.id} className="bg-amber-50 border border-amber-100 rounded-2xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="bg-red-600 text-white text-xs font-black px-2 py-0.5 rounded">{r.bloodType}</span>
                      <span className="font-bold text-sm text-slate-800">{r.donorName}</span>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{r.donorEmail}</p>
                    <div className="flex gap-2">
                      <button onClick={() => approveBloodReq(r.id, r.donorEmail, new Date().toISOString().split('T')[0])} className="flex-1 bg-emerald-600 text-white font-bold py-1.5 rounded-xl text-xs hover:bg-emerald-700 transition">موافقة</button>
                      <button onClick={() => rejectBloodReq(r.id, r.donorEmail)} className="flex-1 bg-red-100 text-red-600 font-bold py-1.5 rounded-xl text-xs hover:bg-red-200 transition">رفض</button>
                    </div>
                  </div>
                ))}
              </div>
              {archivedBloodReqs.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="text-sm font-bold text-slate-600 mb-3 flex items-center gap-1">
                    <i className="fa-solid fa-box-archive text-emerald-600 text-xs"></i> الأرشيف
                  </h4>
                  <div className="space-y-2">
                    {archivedBloodReqs.slice(0, 5).map(r => (
                      <div key={r.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-xs font-black bg-red-100 text-red-600 px-2 py-0.5 rounded">{r.bloodType}</span>
                        <span className="flex-1 text-xs text-slate-600 truncate">{r.donorName}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${STATUS_BADGE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Waiting List */}
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] p-4 sm:p-5 border border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base sm:text-lg font-bold flex items-center gap-2">
                  <i className="fa-solid fa-list-ol text-blue-500"></i> قائمة الانتظار
                </h3>
                <button onClick={() => setShowAddWaiting(true)} className="bg-blue-600 text-white font-bold px-3 py-1.5 rounded-xl text-xs hover:bg-blue-700 transition">
                  <i className="fa-solid fa-plus ml-1"></i> إضافة
                </button>
              </div>
              <div className="overflow-x-auto mb-3">
                <table className="w-full text-right border-collapse text-xs sm:text-sm min-w-[300px]">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="p-2 font-bold">م</th>
                      <th className="p-2 font-bold">الاسم</th>
                      <th className="p-2 font-bold">الفصيلة</th>
                      <th className="p-2 font-bold">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeWaiting.length === 0 ? (
                      <tr><td colSpan={4} className="text-center text-slate-400 py-4 text-xs">لا توجد حالات في القائمة</td></tr>
                    ) : activeWaiting.map((w, i) => (
                      <tr key={w.id || i}>
                        <td className="p-2 text-slate-400">{i + 1}</td>
                        <td className="p-2 font-bold">{w.name}</td>
                        <td className="p-2"><span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold text-xs">{w.bloodType}</span></td>
                        <td className="p-2">
                          <button onClick={() => archiveWaiting(w.id)} className="bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded text-xs hover:bg-slate-200 transition">أرشفة</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {archivedWaiting.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <h4 className="text-sm font-bold text-slate-600 mb-2 flex items-center gap-1">
                    <i className="fa-solid fa-box-archive text-blue-600 text-xs"></i> أرشيف المكتملين
                  </h4>
                  <div className="space-y-1">
                    {archivedWaiting.slice(0, 4).map((w, i) => (
                      <div key={i} className="flex items-center gap-2 p-1.5 bg-slate-50 rounded-lg">
                        <span className="text-xs text-slate-500">{w.name}</span>
                        <span className="text-xs bg-slate-100 text-slate-500 px-1.5 rounded">{w.bloodType}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-5 border border-blue-100">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <i className="fa-solid fa-lightbulb text-amber-500"></i> نصائح وإرشادات
              </h3>
              <div className="flex items-start gap-3 p-3 bg-white rounded-2xl shadow-sm border border-blue-50">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-lg flex-shrink-0">
                  {HOSPITAL_TIPS[tipIndex].icon}
                </div>
                <p className="text-sm font-bold text-slate-700 leading-relaxed flex-1 pt-1">{HOSPITAL_TIPS[tipIndex].text}</p>
              </div>
              <div className="flex justify-end mt-2">
                <button onClick={() => setTipIndex(i => (i + 1) % HOSPITAL_TIPS.length)} className="text-xs px-3 py-1.5 rounded-full font-bold bg-blue-600 text-white hover:bg-blue-700 transition flex items-center gap-1.5">
                  <i className="fa-solid fa-shuffle text-xs"></i> نصيحة أخرى
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Add Waiting Modal */}
      {showAddWaiting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4" onClick={() => setShowAddWaiting(false)}>
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-6 text-center">إضافة مريض لقائمة الانتظار</h3>
            <form onSubmit={addWaiting} className="space-y-4 text-right">
              <div>
                <label className="block text-sm font-bold mb-2">اسم المريض</label>
                <input type="text" value={waitingForm.name} onChange={e => setWaitingForm(f => ({ ...f, name: e.target.value }))} required className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">الفصيلة</label>
                <select value={waitingForm.bloodType} onChange={e => setWaitingForm(f => ({ ...f, bloodType: e.target.value }))} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none">
                  {BLOOD_TYPES_ALL.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">الكمية المطلوبة</label>
                <input type="number" min={1} value={waitingForm.quantity} onChange={e => setWaitingForm(f => ({ ...f, quantity: e.target.value }))} className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none text-center" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowAddWaiting(false)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition">إلغاء</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition">إضافة</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4" onClick={() => setSelectedPatient(null)}>
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl overflow-y-auto max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setSelectedPatient(null)} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition">
                <i className="fa-solid fa-xmark"></i>
              </button>
              <h3 className="text-xl font-bold">تفاصيل المريض</h3>
            </div>
            <div className="space-y-3 text-right">
              {[
                { label: 'الاسم', val: selectedPatient.fullName },
                { label: 'الرقم القومي', val: selectedPatient.nationalId },
                { label: 'الهاتف', val: selectedPatient.phone },
                { label: 'فصيلة الدم', val: selectedPatient.bloodType },
                { label: 'الكمية', val: `${selectedPatient.bagsCount} وحدة` },
                { label: 'المستشفى الحالي', val: selectedPatient.currentHospital },
                { label: 'الحالة الطبية', val: selectedPatient.medicalCondition },
              ].map(f => (
                <div key={f.label} className="flex justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600 text-sm">{f.val}</span>
                  <span className="font-bold text-sm text-slate-800">{f.label}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { approvePatient(selectedPatient.id); setSelectedPatient(null) }} className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition">موافقة</button>
              <button onClick={() => { rejectPatient(selectedPatient.id); setSelectedPatient(null) }} className="flex-1 bg-red-100 text-red-600 font-bold py-3 rounded-xl hover:bg-red-200 transition">رفض</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

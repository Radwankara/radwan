import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import {
  getDonors, approveDonor, rejectDonor,
  getHospitals, deleteHospital,
  getPendingHospitals, approveHospital, rejectHospital,
  getBloodRequests, updateBloodRequestStatus,
  getPatients, updatePatientStatus,
  getActivityLog, getContactMessages,
} from '../utils/storage.js'

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
}
const STATUS_LABEL = { pending: 'قيد الانتظار', approved: 'معتمد', rejected: 'مرفوض' }

const TABS = [
  { key: 'pending', icon: 'fa-clock', label: 'طلبات انتظار', active: 'bg-red-600 text-white' },
  { key: 'approved', icon: 'fa-hospital', label: 'مستشفيات معتمدة', active: 'bg-red-600 text-white' },
  { key: 'donors', icon: 'fa-hand-holding-heart', label: 'المتبرعون', active: 'bg-red-600 text-white' },
  { key: 'patients', icon: 'fa-bed-pulse', label: 'المرضى', active: 'bg-red-600 text-white' },
  { key: 'requests', icon: 'fa-droplet', label: 'طلبات الدم', active: 'bg-red-600 text-white' },
  { key: 'archive', icon: 'fa-box-archive', label: 'الأرشيف', active: 'bg-red-600 text-white' },
  { key: 'messages', icon: 'fa-envelope', label: 'الرسائل', active: 'bg-red-600 text-white' },
]

export default function AdminDashboard() {
  const { currentUser, userType, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [tab, setTab] = useState('pending')
  const [donors, setDonors] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [pendingHosps, setPendingHosps] = useState([])
  const [bloodReqs, setBloodReqs] = useState([])
  const [patients, setPatients] = useState([])
  const [activityLog, setActivityLog] = useState([])
  const [messages, setMessages] = useState([])

  function loadData() {
    setDonors(getDonors())
    setHospitals(getHospitals())
    setPendingHosps(getPendingHospitals())
    setBloodReqs(getBloodRequests())
    setPatients(getPatients())
    setActivityLog(getActivityLog())
    setMessages(getContactMessages())
  }

  useEffect(() => {
    if (userType && userType !== 'admin') {
      navigate('/')
      return
    }
    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [currentUser, userType])

  if (!currentUser || userType !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="fa-solid fa-shield-halved text-4xl text-slate-300 mb-4 block"></i>
          <p className="text-slate-500 mb-4">هذه الصفحة للأدمن فقط</p>
          <Link to="/admin-login" className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition">دخول الأدمن</Link>
        </div>
      </div>
    )
  }

  function handleApproveDonor(id) {
    approveDonor(id)
    showToast('تمت الموافقة على المتبرع', 'success')
    loadData()
  }

  function handleRejectDonor(id) {
    rejectDonor(id)
    showToast('تم رفض المتبرع', 'error')
    loadData()
  }

  function handleApproveHospital(id) {
    approveHospital(id)
    showToast('تمت الموافقة على المستشفى', 'success')
    loadData()
  }

  function handleRejectHospital(id) {
    rejectHospital(id)
    showToast('تم رفض المستشفى', 'error')
    loadData()
  }

  function handleDeleteHospital(id, name) {
    if (!confirm(`هل تريد حذف مستشفى ${name}؟`)) return
    deleteHospital(id)
    showToast('تم حذف المستشفى', 'success')
    loadData()
  }

  function handleApproveBR(id) {
    updateBloodRequestStatus(id, 'approved', new Date().toLocaleDateString('ar-EG'))
    showToast('تمت الموافقة على طلب الدم', 'success')
    loadData()
  }

  function handleRejectBR(id) {
    updateBloodRequestStatus(id, 'rejected')
    showToast('تم رفض الطلب', 'error')
    loadData()
  }

  function handleApprovePatient(id) {
    updatePatientStatus(id, 'approved')
    showToast('تمت الموافقة على طلب المريض', 'success')
    loadData()
  }

  function handleRejectPatient(id) {
    updatePatientStatus(id, 'rejected')
    showToast('تم رفض طلب المريض', 'error')
    loadData()
  }

  const stats = [
    { val: pendingHosps.length, label: 'طلبات انتظار', color: 'text-amber-500' },
    { val: hospitals.length, label: 'مستشفيات معتمدة', color: 'text-emerald-600' },
    { val: donors.length, label: 'متبرعون مسجلون', color: 'text-blue-600' },
    { val: patients.length, label: 'مرضى مسجلون', color: 'text-purple-600' },
    { val: bloodReqs.length, label: 'طلبات الدم', color: 'text-red-600' },
  ]

  const archivedBR = bloodReqs.filter(r => r.status === 'approved')
  const archivedPat = patients.filter(p => p.status === 'approved')

  return (
    <div className="min-h-screen bg-slate-50 pb-16" dir="rtl">
      <section className="py-12 container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-slate-700 to-slate-900 text-white rounded-2xl flex items-center justify-center text-3xl shadow-lg">
              <i className="fa-solid fa-shield-halved"></i>
            </div>
            <div>
              <h2 className="text-3xl font-bold">لوحة تحكم الأدمن</h2>
              <p className="text-slate-500 mt-1">مرحباً، المشرف العام</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/admin-reports" className="bg-slate-700 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition flex items-center gap-2 text-sm">
              <i className="fa-solid fa-chart-pie"></i> التقارير
            </Link>
            <Link to="/admin-map" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition flex items-center gap-2 text-sm">
              <i className="fa-solid fa-map-location-dot"></i> خريطة المتبرعين
            </Link>
            <button onClick={() => { logout(); navigate('/') }} className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition flex items-center gap-2 text-sm">
              <i className="fa-solid fa-right-from-bracket"></i> خروج
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 text-center">
              <div className={`text-4xl font-black mb-1 ${s.color}`}>{s.val}</div>
              <p className="text-slate-500 text-sm font-bold">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 mb-8 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-gradient-to-l from-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-xl flex items-center justify-center text-white shadow-sm">
                <i className="fa-solid fa-satellite-dish text-sm animate-pulse"></i>
              </div>
              <div>
                <h3 className="font-black text-slate-800 text-lg">سجل النشاط الحي</h3>
                <p className="text-xs text-slate-400">يتحدث تلقائياً</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse inline-block"></span>
                <span className="text-emerald-700 text-xs font-bold">مباشر</span>
              </div>
              <button onClick={loadData} className="bg-slate-100 hover:bg-slate-200 transition text-slate-600 text-sm font-bold px-3 py-1.5 rounded-xl flex items-center gap-1">
                <i className="fa-solid fa-rotate-right"></i> تحديث
              </button>
            </div>
          </div>
          <div className="p-4 space-y-2 max-h-72 overflow-y-auto">
            {activityLog.length === 0 ? (
              <p className="text-slate-500 text-center py-8 text-sm">لا توجد أنشطة مسجلة بعد.</p>
            ) : activityLog.slice(0, 20).map((a, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${a.colorClass || 'bg-slate-400'}`}>
                  <i className={`fa-solid ${a.icon || 'fa-circle-dot'} text-white text-xs`}></i>
                </div>
                <div className="flex-1 min-w-0 text-right">
                  <p className="text-sm font-bold text-slate-700 truncate">{a.description}</p>
                  <p className="text-xs text-slate-400">{a.date} — {a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex flex-wrap gap-2 p-4 border-b border-slate-100 bg-slate-50">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2 rounded-xl font-bold text-sm transition flex items-center gap-1.5 ${tab === t.key ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>
                <i className={`fa-solid ${t.icon}`}></i> {t.label}
                {t.key === 'pending' && pendingHosps.length > 0 && <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black">{pendingHosps.length}</span>}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Pending Hospitals */}
            {tab === 'pending' && (
              <div>
                <h3 className="text-xl font-bold mb-4">المستشفيات قيد المراجعة</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[600px]">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-sm">
                      <tr>
                        <th className="p-4 font-bold">م</th>
                        <th className="p-4 font-bold">اسم المستشفى</th>
                        <th className="p-4 font-bold">الترخيص</th>
                        <th className="p-4 font-bold">المسؤول</th>
                        <th className="p-4 font-bold">الهاتف</th>
                        <th className="p-4 font-bold">الموقع</th>
                        <th className="p-4 font-bold text-center">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {pendingHosps.length === 0 ? (
                        <tr><td colSpan={7} className="text-center text-slate-400 py-8">لا توجد طلبات انتظار</td></tr>
                      ) : pendingHosps.map((h, i) => (
                        <tr key={h.id} className="hover:bg-slate-50">
                          <td className="p-4 text-slate-400">{i + 1}</td>
                          <td className="p-4 font-bold">{h.name}</td>
                          <td className="p-4 text-slate-600">{h.license}</td>
                          <td className="p-4 text-slate-600">{h.contactPerson}</td>
                          <td className="p-4 text-slate-600">{h.phone}</td>
                          <td className="p-4 text-slate-600">{h.location}</td>
                          <td className="p-4 text-center">
                            <button onClick={() => handleApproveHospital(h.id)} className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-200 transition ml-1">موافقة</button>
                            <button onClick={() => handleRejectHospital(h.id)} className="bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-red-200 transition">رفض</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Approved Hospitals */}
            {tab === 'approved' && (
              <div>
                <h3 className="text-xl font-bold mb-4">المستشفيات المعتمدة</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[600px]">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-sm">
                      <tr>
                        <th className="p-4 font-bold">م</th>
                        <th className="p-4 font-bold">اسم المستشفى</th>
                        <th className="p-4 font-bold">الترخيص</th>
                        <th className="p-4 font-bold">المسؤول</th>
                        <th className="p-4 font-bold">الهاتف</th>
                        <th className="p-4 font-bold text-center">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {hospitals.map((h, i) => (
                        <tr key={h.id} className="hover:bg-slate-50">
                          <td className="p-4 text-slate-400">{i + 1}</td>
                          <td className="p-4 font-bold">{h.name}</td>
                          <td className="p-4 text-slate-600">{h.license}</td>
                          <td className="p-4 text-slate-600">{h.contactPerson}</td>
                          <td className="p-4 text-slate-600">{h.phone}</td>
                          <td className="p-4 text-center">
                            <button onClick={() => handleDeleteHospital(h.id, h.name)} className="bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-red-200 transition">
                              <i className="fa-solid fa-trash ml-1"></i> حذف
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Donors */}
            {tab === 'donors' && (
              <div>
                <h3 className="text-xl font-bold mb-4">بيانات المتبرعين المسجلين</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[700px]">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-sm">
                      <tr>
                        <th className="p-4 font-bold">م</th>
                        <th className="p-4 font-bold">الاسم</th>
                        <th className="p-4 font-bold">الفصيلة</th>
                        <th className="p-4 font-bold">الهاتف</th>
                        <th className="p-4 font-bold">المدينة</th>
                        <th className="p-4 font-bold">الحالة</th>
                        <th className="p-4 font-bold text-center">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {donors.length === 0 ? (
                        <tr><td colSpan={7} className="text-center text-slate-400 py-8">لا يوجد متبرعون</td></tr>
                      ) : donors.map((d, i) => (
                        <tr key={d.id} className="hover:bg-slate-50">
                          <td className="p-4 text-slate-400">{i + 1}</td>
                          <td className="p-4 font-bold">{d.name || d.fullName}</td>
                          <td className="p-4"><span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">{d.bloodType}</span></td>
                          <td className="p-4 text-slate-600">{d.phone}</td>
                          <td className="p-4 text-slate-600">{d.governorate}</td>
                          <td className="p-4"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[d.adminStatus] || 'bg-amber-100 text-amber-700'}`}>{STATUS_LABEL[d.adminStatus] || 'انتظار'}</span></td>
                          <td className="p-4 text-center">
                            {d.adminStatus !== 'approved' && <button onClick={() => handleApproveDonor(d.id)} className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-200 transition ml-1">موافقة</button>}
                            <button onClick={() => handleRejectDonor(d.id)} className="bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-red-200 transition">حذف</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Patients */}
            {tab === 'patients' && (
              <div>
                <h3 className="text-xl font-bold mb-4">بيانات المرضى المسجلين</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[700px]">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-sm">
                      <tr>
                        <th className="p-4 font-bold">م</th>
                        <th className="p-4 font-bold">الاسم</th>
                        <th className="p-4 font-bold">الفصيلة</th>
                        <th className="p-4 font-bold">الهاتف</th>
                        <th className="p-4 font-bold">الكمية</th>
                        <th className="p-4 font-bold">المستشفى</th>
                        <th className="p-4 font-bold">الحالة</th>
                        <th className="p-4 font-bold text-center">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {patients.length === 0 ? (
                        <tr><td colSpan={8} className="text-center text-slate-400 py-8">لا يوجد مرضى</td></tr>
                      ) : patients.map((p, i) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="p-4 text-slate-400">{i + 1}</td>
                          <td className="p-4 font-bold">{p.fullName}</td>
                          <td className="p-4"><span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold">{p.bloodType}</span></td>
                          <td className="p-4 text-slate-600">{p.phone}</td>
                          <td className="p-4 text-slate-600">{p.bagsCount} وحدة</td>
                          <td className="p-4 text-slate-600">{p.targetHospitalName}</td>
                          <td className="p-4"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[p.status]}`}>{STATUS_LABEL[p.status]}</span></td>
                          <td className="p-4 text-center">
                            {p.status === 'pending' && (
                              <>
                                <button onClick={() => handleApprovePatient(p.id)} className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-200 transition ml-1">موافقة</button>
                                <button onClick={() => handleRejectPatient(p.id)} className="bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-red-200 transition">رفض</button>
                              </>
                            )}
                            {p.status !== 'pending' && <span className="text-xs text-slate-400">تمت المعالجة</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Blood Requests */}
            {tab === 'requests' && (
              <div>
                <h3 className="text-xl font-bold mb-4">طلبات الدم</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[700px]">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 text-sm">
                      <tr>
                        <th className="p-4 font-bold">م</th>
                        <th className="p-4 font-bold">الطالب</th>
                        <th className="p-4 font-bold">الفصيلة</th>
                        <th className="p-4 font-bold">الكمية</th>
                        <th className="p-4 font-bold">المستشفى</th>
                        <th className="p-4 font-bold">التاريخ</th>
                        <th className="p-4 font-bold">الحالة</th>
                        <th className="p-4 font-bold text-center">الموافقة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {bloodReqs.length === 0 ? (
                        <tr><td colSpan={8} className="text-center text-slate-400 py-8">لا توجد طلبات</td></tr>
                      ) : bloodReqs.map((r, i) => (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="p-4 text-slate-400">{i + 1}</td>
                          <td className="p-4 font-bold">{r.requesterName || r.donorName}</td>
                          <td className="p-4"><span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">{r.bloodType}</span></td>
                          <td className="p-4 text-slate-600">{r.quantity}</td>
                          <td className="p-4 text-slate-600">{r.hospitalName}</td>
                          <td className="p-4 text-slate-500 text-xs">{r.date}</td>
                          <td className="p-4"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[r.status] || 'bg-slate-100 text-slate-500'}`}>{STATUS_LABEL[r.status] || r.status}</span></td>
                          <td className="p-4 text-center">
                            {r.status === 'pending' && (
                              <>
                                <button onClick={() => handleApproveBR(r.id)} className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-200 transition ml-1">موافقة</button>
                                <button onClick={() => handleRejectBR(r.id)} className="bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-red-200 transition">رفض</button>
                              </>
                            )}
                            {r.status !== 'pending' && <span className="text-xs text-slate-400">تمت المعالجة</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Archive */}
            {tab === 'archive' && (
              <div>
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <i className="fa-solid fa-box-archive text-emerald-600"></i> أرشيف طلبات الدم المعتمدة
                </h3>
                <div className="overflow-x-auto mb-8">
                  <table className="w-full text-right border-collapse min-w-[600px]">
                    <thead className="bg-emerald-50 text-slate-600 border-b border-slate-200 text-sm">
                      <tr>
                        <th className="p-4 font-bold">م</th>
                        <th className="p-4 font-bold">الطالب</th>
                        <th className="p-4 font-bold">الفصيلة</th>
                        <th className="p-4 font-bold">المستشفى</th>
                        <th className="p-4 font-bold">موعد التبرع</th>
                        <th className="p-4 font-bold">تاريخ الموافقة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {archivedBR.length === 0 ? (
                        <tr><td colSpan={6} className="text-center text-slate-400 py-8">لا يوجد أرشيف</td></tr>
                      ) : archivedBR.map((r, i) => (
                        <tr key={r.id} className="hover:bg-emerald-50/30">
                          <td className="p-4 text-slate-400">{i + 1}</td>
                          <td className="p-4 font-bold">{r.requesterName || r.donorName}</td>
                          <td className="p-4"><span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">{r.bloodType}</span></td>
                          <td className="p-4 text-slate-600">{r.hospitalName}</td>
                          <td className="p-4 text-slate-600">{r.appointmentDate || '-'}</td>
                          <td className="p-4 text-slate-500 text-xs">{r.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-box-archive text-purple-600"></i> أرشيف المرضى المعتمدين
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[500px]">
                    <thead className="bg-purple-50 text-slate-600 border-b border-slate-200 text-sm">
                      <tr>
                        <th className="p-4 font-bold">م</th>
                        <th className="p-4 font-bold">الاسم</th>
                        <th className="p-4 font-bold">الفصيلة</th>
                        <th className="p-4 font-bold">المستشفى</th>
                        <th className="p-4 font-bold">التاريخ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {archivedPat.length === 0 ? (
                        <tr><td colSpan={5} className="text-center text-slate-400 py-8">لا يوجد أرشيف</td></tr>
                      ) : archivedPat.map((p, i) => (
                        <tr key={p.id} className="hover:bg-purple-50/30">
                          <td className="p-4 text-slate-400">{i + 1}</td>
                          <td className="p-4 font-bold">{p.fullName}</td>
                          <td className="p-4"><span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold">{p.bloodType}</span></td>
                          <td className="p-4 text-slate-600">{p.targetHospitalName}</td>
                          <td className="p-4 text-slate-500 text-xs">{p.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Messages */}
            {tab === 'messages' && (
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-envelope text-blue-600"></i> رسائل التواصل
                  {messages.length > 0 && <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">{messages.length}</span>}
                </h3>
                {messages.length === 0 ? (
                  <div className="text-center py-16 text-slate-400">
                    <i className="fa-solid fa-envelope-open text-4xl mb-4 block"></i>
                    <p>لا توجد رسائل بعد</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {[...messages].reverse().map((m, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-right">
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-xs text-slate-400">{m.date}</span>
                          <div>
                            <p className="font-black text-slate-800">{m.name}</p>
                            <p className="text-xs text-slate-500">{m.email} | {m.phone}</p>
                          </div>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getDonors, getBloodRequests, getPatients } from '../utils/storage.js'

export default function UserReports() {
  const { currentUser } = useAuth()
  const [donor, setDonor] = useState(null)
  const [bloodReqs, setBloodReqs] = useState([])
  const [patientReqs, setPatientReqs] = useState([])

  useEffect(() => {
    if (!currentUser) return
    const donors = getDonors()
    setDonor(donors.find(d => d.email === currentUser.email) || null)
    setBloodReqs(getBloodRequests().filter(r => r.donorEmail === currentUser.email || r.requesterEmail === currentUser.email))
    setPatientReqs(getPatients().filter(p => p.email === currentUser.email))
  }, [currentUser])

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">يجب تسجيل الدخول</p>
          <Link to="/login" className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition">تسجيل الدخول</Link>
        </div>
      </div>
    )
  }

  const approvedBR = bloodReqs.filter(r => r.status === 'approved')
  const pendingBR = bloodReqs.filter(r => r.status === 'pending')
  const rejectedBR = bloodReqs.filter(r => r.status === 'rejected')
  const approvedPat = patientReqs.filter(p => p.status === 'approved')
  const pendingPat = patientReqs.filter(p => p.status === 'pending')
  const totalDonated = approvedBR.length
  const impactLives = totalDonated * 3
  const impactMl = totalDonated * 450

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

  return (
    <div className="min-h-screen bg-slate-50 pb-16" dir="rtl">
      <div className="container mx-auto px-4 py-10 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-700 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg">
              <i className="fa-solid fa-chart-pie"></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">تقرير المتبرع</h2>
              <p className="text-slate-500">{currentUser.name || currentUser.email}</p>
            </div>
          </div>
          <Link to="/user-dashboard" className="bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition flex items-center gap-2 text-sm">
            <i className="fa-solid fa-arrow-right"></i> لوحة التحكم
          </Link>
        </div>

        {/* Impact Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { val: totalDonated, label: 'تبرعات معتمدة', icon: 'fa-heart-pulse', color: 'from-red-500 to-red-600', text: 'text-white' },
            { val: impactLives, label: 'أرواح أنقذتها', icon: 'fa-users', color: 'from-emerald-500 to-emerald-600', text: 'text-white' },
            { val: impactMl, label: 'مليلتر دم', icon: 'fa-droplet', color: 'from-blue-500 to-blue-600', text: 'text-white' },
            { val: patientReqs.length, label: 'طلبات كمريض', icon: 'fa-bed-pulse', color: 'from-purple-500 to-purple-600', text: 'text-white' },
          ].map((s, i) => (
            <div key={i} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-center shadow-lg`}>
              <i className={`fa-solid ${s.icon} ${s.text} text-2xl mb-2 block opacity-80`}></i>
              <p className={`text-3xl font-black ${s.text} mb-1`}>{s.val}</p>
              <p className={`text-xs ${s.text} opacity-80 font-bold`}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Donor Info */}
        {donor && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
            <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-id-card text-red-500"></i> بيانات المتبرع
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: 'الاسم', val: donor.name || donor.fullName },
                { label: 'الفصيلة', val: donor.bloodType },
                { label: 'المحافظة', val: donor.governorate },
                { label: 'المركز', val: donor.center },
                { label: 'الهاتف', val: donor.phone },
                { label: 'الوزن', val: donor.weight ? `${donor.weight} كجم` : '-' },
                { label: 'حالة الحساب', val: donor.adminStatus === 'approved' ? 'معتمد ✓' : donor.adminStatus === 'rejected' ? 'مرفوض' : 'قيد المراجعة' },
                { label: 'آخر تبرع', val: donor.lastDonation || 'لا يوجد' },
              ].filter(f => f.val).map(f => (
                <div key={f.label} className="flex justify-between p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-700 font-bold text-sm">{f.val}</span>
                  <span className="text-slate-400 text-sm">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Blood Requests History */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-3">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">{approvedBR.length} معتمد</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">{pendingBR.length} انتظار</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-600">{rejectedBR.length} مرفوض</span>
            </div>
            <h3 className="font-black text-lg text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-hand-holding-medical text-red-500"></i> طلبات التبرع
            </h3>
          </div>
          {bloodReqs.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <i className="fa-solid fa-inbox text-3xl mb-3 block"></i>
              <p>لم تقدم أي طلب تبرع بعد</p>
              <Link to="/search" className="mt-3 inline-block bg-red-600 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-red-700 transition">ابحث عن مستشفى</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[500px]">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 text-xs">
                  <tr>
                    <th className="p-3 font-bold">م</th>
                    <th className="p-3 font-bold">الفصيلة</th>
                    <th className="p-3 font-bold">الكمية</th>
                    <th className="p-3 font-bold">المستشفى</th>
                    <th className="p-3 font-bold">التاريخ</th>
                    <th className="p-3 font-bold">الموعد</th>
                    <th className="p-3 font-bold">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {[...bloodReqs].reverse().map((r, i) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="p-3 text-slate-400">{i + 1}</td>
                      <td className="p-3"><span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold text-xs">{r.bloodType}</span></td>
                      <td className="p-3 text-slate-600">{r.quantity}</td>
                      <td className="p-3 font-bold text-slate-700 text-xs">{r.hospitalName}</td>
                      <td className="p-3 text-slate-400 text-xs">{r.date}</td>
                      <td className="p-3 text-slate-500 text-xs">{r.appointmentDate || '—'}</td>
                      <td className="p-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[r.status] || 'bg-slate-100 text-slate-500'}`}>{STATUS_LABEL[r.status] || r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Patient Requests History */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-3">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">{approvedPat.length} معتمد</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">{pendingPat.length} انتظار</span>
            </div>
            <h3 className="font-black text-lg text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-bed-pulse text-purple-500"></i> طلبات الدم كمريض
            </h3>
          </div>
          {patientReqs.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <i className="fa-solid fa-bed-pulse text-3xl mb-3 block"></i>
              <p>لم تقدم أي طلب دم كمريض بعد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[500px]">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 text-xs">
                  <tr>
                    <th className="p-3 font-bold">م</th>
                    <th className="p-3 font-bold">الفصيلة</th>
                    <th className="p-3 font-bold">الكمية</th>
                    <th className="p-3 font-bold">المستشفى</th>
                    <th className="p-3 font-bold">التاريخ</th>
                    <th className="p-3 font-bold">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {[...patientReqs].reverse().map((p, i) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="p-3 text-slate-400">{i + 1}</td>
                      <td className="p-3"><span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold text-xs">{p.bloodType}</span></td>
                      <td className="p-3 text-slate-600">{p.bagsCount} وحدة</td>
                      <td className="p-3 font-bold text-slate-700 text-xs">{p.targetHospitalName}</td>
                      <td className="p-3 text-slate-400 text-xs">{p.date}</td>
                      <td className="p-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[p.status] || 'bg-slate-100 text-slate-500'}`}>{STATUS_LABEL[p.status] || p.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

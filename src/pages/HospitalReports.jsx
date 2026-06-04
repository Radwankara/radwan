import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getDonors, getBloodRequests, getPatients, getInventory } from '../utils/storage.js'

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
}
const STATUS_LABEL = { pending: 'قيد الانتظار', approved: 'معتمد', rejected: 'مرفوض' }

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'RH Null']

export default function HospitalReports() {
  const { currentUser, userType } = useAuth()
  const [donors, setDonors] = useState([])
  const [bloodReqs, setBloodReqs] = useState([])
  const [patients, setPatients] = useState([])
  const [inventory, setInventory] = useState({})

  useEffect(() => {
    if (!currentUser || userType !== 'hospital') return
    const hospId = currentUser.id
    setDonors(getDonors().filter(d => d.hospitalId === hospId))
    setBloodReqs(getBloodRequests().filter(r => String(r.hospitalId) === String(hospId)))
    setPatients(getPatients().filter(p => String(p.targetHospitalId) === String(hospId)))
    const inv = getInventory()
    setInventory(inv[hospId] || {})
  }, [currentUser, userType])

  if (!currentUser || userType !== 'hospital') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">هذه الصفحة للمستشفيات فقط</p>
          <Link to="/login" className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition">تسجيل الدخول</Link>
        </div>
      </div>
    )
  }

  const approvedDonors = donors.filter(d => d.adminStatus === 'approved')
  const pendingDonors = donors.filter(d => d.adminStatus === 'pending')
  const approvedBR = bloodReqs.filter(r => r.status === 'approved')
  const pendingBR = bloodReqs.filter(r => r.status === 'pending')
  const approvedPat = patients.filter(p => p.status === 'approved')
  const pendingPat = patients.filter(p => p.status === 'pending')
  const totalInv = BLOOD_TYPES.reduce((sum, bt) => sum + (inventory[bt] || 0), 0)

  const btDist = {}
  donors.forEach(d => { btDist[d.bloodType] = (btDist[d.bloodType] || 0) + 1 })
  const maxBTCount = Math.max(1, ...Object.values(btDist))

  return (
    <div className="min-h-screen bg-slate-50 pb-16" dir="rtl">
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg">
              <i className="fa-solid fa-chart-column"></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">تقارير المستشفى</h2>
              <p className="text-slate-500">{currentUser.name}</p>
            </div>
          </div>
          <Link to="/hospital-dashboard" className="bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition flex items-center gap-2 text-sm">
            <i className="fa-solid fa-arrow-right"></i> لوحة التحكم
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { val: approvedDonors.length, sub: `${pendingDonors.length} انتظار`, label: 'متبرعون مسجلون', icon: 'fa-users', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
            { val: approvedBR.length, sub: `${pendingBR.length} انتظار`, label: 'طلبات دم معتمدة', icon: 'fa-check-circle', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
            { val: approvedPat.length, sub: `${pendingPat.length} انتظار`, label: 'مرضى معتمدون', icon: 'fa-bed-pulse', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
            { val: totalInv, sub: `${BLOOD_TYPES.filter(bt => (inventory[bt] || 0) > 0).length} فصائل`, label: 'وحدات في المخزون', icon: 'fa-droplet', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100' },
          ].map((s, i) => (
            <div key={i} className={`${s.bg} ${s.border} border rounded-2xl p-5 text-right`}>
              <div className={`w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
                <i className={`fa-solid ${s.icon} ${s.color}`}></i>
              </div>
              <p className={`text-3xl font-black ${s.color} mb-0.5`}>{s.val}</p>
              <p className="text-xs text-slate-500 mb-0.5">{s.sub}</p>
              <p className="text-sm font-bold text-slate-700">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Inventory */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-droplet text-red-500"></i> مخزون الدم الحالي
            </h3>
            <div className="space-y-3">
              {BLOOD_TYPES.map(bt => {
                const count = inventory[bt] || 0
                const pct = totalInv > 0 ? Math.round(count / totalInv * 100) : 0
                return (
                  <div key={bt} className="flex items-center gap-3">
                    <span className={`w-12 text-center text-xs font-black px-1 py-0.5 rounded ${count > 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-400'}`}>{bt}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-red-500 to-red-600 rounded-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                    </div>
                    <span className={`text-sm font-black w-8 text-left ${count > 5 ? 'text-emerald-600' : count > 0 ? 'text-amber-600' : 'text-red-400'}`}>{count}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Blood Type Distribution of Donors */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-chart-bar text-blue-500"></i> توزيع فصائل المتبرعين
            </h3>
            <div className="space-y-3">
              {BLOOD_TYPES.filter(bt => btDist[bt]).map(bt => {
                const count = btDist[bt] || 0
                const pct = Math.round(count / maxBTCount * 100)
                return (
                  <div key={bt} className="flex items-center gap-3">
                    <span className="w-12 text-center text-xs font-black bg-blue-100 text-blue-700 px-1 py-0.5 rounded">{bt}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-blue-500 to-blue-600 rounded-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                    </div>
                    <span className="text-sm font-black w-8 text-left text-blue-600">{count}</span>
                  </div>
                )
              })}
              {Object.keys(btDist).length === 0 && <p className="text-slate-400 text-center py-6">لا يوجد متبرعون بعد</p>}
            </div>
          </div>
        </div>

        {/* Blood Requests Table */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
          <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
            <i className="fa-solid fa-hand-holding-medical text-emerald-500"></i>
            سجل طلبات الدم
            <span className="text-sm font-normal text-slate-400">({bloodReqs.length} طلب)</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse min-w-[500px]">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 text-xs">
                <tr>
                  <th className="p-3 font-bold">م</th>
                  <th className="p-3 font-bold">الطالب</th>
                  <th className="p-3 font-bold">الفصيلة</th>
                  <th className="p-3 font-bold">الكمية</th>
                  <th className="p-3 font-bold">الموعد</th>
                  <th className="p-3 font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {bloodReqs.length === 0 ? (
                  <tr><td colSpan={6} className="text-center text-slate-400 py-8">لا توجد طلبات</td></tr>
                ) : [...bloodReqs].reverse().map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="p-3 text-slate-400">{i + 1}</td>
                    <td className="p-3 font-bold">{r.requesterName || r.donorName}</td>
                    <td className="p-3"><span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold text-xs">{r.bloodType}</span></td>
                    <td className="p-3 text-slate-600">{r.quantity}</td>
                    <td className="p-3 text-slate-500 text-xs">{r.appointmentDate || '—'}</td>
                    <td className="p-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[r.status] || 'bg-slate-100 text-slate-500'}`}>{STATUS_LABEL[r.status] || r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Patients Table */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
            <i className="fa-solid fa-bed-pulse text-purple-500"></i>
            سجل طلبات المرضى
            <span className="text-sm font-normal text-slate-400">({patients.length} طلب)</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse min-w-[500px]">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 text-xs">
                <tr>
                  <th className="p-3 font-bold">م</th>
                  <th className="p-3 font-bold">الاسم</th>
                  <th className="p-3 font-bold">الفصيلة</th>
                  <th className="p-3 font-bold">الكمية</th>
                  <th className="p-3 font-bold">المستشفى الحالي</th>
                  <th className="p-3 font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {patients.length === 0 ? (
                  <tr><td colSpan={6} className="text-center text-slate-400 py-8">لا يوجد مرضى</td></tr>
                ) : [...patients].reverse().map((p, i) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-3 text-slate-400">{i + 1}</td>
                    <td className="p-3 font-bold">{p.fullName}</td>
                    <td className="p-3"><span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold text-xs">{p.bloodType}</span></td>
                    <td className="p-3 text-slate-600">{p.bagsCount} وحدة</td>
                    <td className="p-3 text-slate-500 text-xs">{p.currentHospital}</td>
                    <td className="p-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_BADGE[p.status] || 'bg-slate-100 text-slate-500'}`}>{STATUS_LABEL[p.status] || p.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getDonors, getHospitals, getBloodRequests, getPatients, getInventory } from '../utils/storage.js'

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'RH Null']

export default function AdminReports() {
  const { currentUser, userType } = useAuth()
  const [donors, setDonors] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [bloodReqs, setBloodReqs] = useState([])
  const [patients, setPatients] = useState([])
  const [inventory, setInventory] = useState({})

  useEffect(() => {
    setDonors(getDonors())
    setHospitals(getHospitals())
    setBloodReqs(getBloodRequests())
    setPatients(getPatients())
    setInventory(getInventory())
  }, [])

  if (!currentUser || userType !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">هذه الصفحة للأدمن فقط</p>
          <Link to="/admin-login" className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition">دخول الأدمن</Link>
        </div>
      </div>
    )
  }

  const approvedDonors = donors.filter(d => d.adminStatus === 'approved')
  const pendingDonors = donors.filter(d => d.adminStatus === 'pending')
  const approvedBR = bloodReqs.filter(r => r.status === 'approved')
  const approvedPat = patients.filter(p => p.status === 'approved')

  // Blood type distribution across all donors
  const btDist = {}
  donors.forEach(d => { btDist[d.bloodType] = (btDist[d.bloodType] || 0) + 1 })
  const maxBTCount = Math.max(1, ...Object.values(btDist))

  // Gov distribution
  const govDist = {}
  donors.forEach(d => { const g = d.governorate || d.city || 'غير محدد'; govDist[g] = (govDist[g] || 0) + 1 })
  const topGovs = Object.entries(govDist).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const maxGovCount = Math.max(1, ...topGovs.map(g => g[1]))

  // Total inventory
  let totalInv = 0
  hospitals.forEach(h => {
    BLOOD_TYPES.forEach(bt => { totalInv += (inventory[h.id]?.[bt] || 0) })
  })

  const btTotal = {}
  hospitals.forEach(h => {
    BLOOD_TYPES.forEach(bt => { btTotal[bt] = (btTotal[bt] || 0) + (inventory[h.id]?.[bt] || 0) })
  })
  const maxBTInv = Math.max(1, ...Object.values(btTotal))

  return (
    <div className="min-h-screen bg-slate-50 pb-16" dir="rtl">
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-slate-700 to-slate-900 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg">
              <i className="fa-solid fa-chart-line"></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">التقارير والإحصائيات</h2>
              <p className="text-slate-500">نظرة شاملة على بنك الدم المصري</p>
            </div>
          </div>
          <Link to="/admin-dashboard" className="bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition flex items-center gap-2 text-sm">
            <i className="fa-solid fa-arrow-right"></i> لوحة التحكم
          </Link>
        </div>

        {/* Big Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { val: approvedDonors.length, sub: `+ ${pendingDonors.length} انتظار`, label: 'متبرعون معتمدون', icon: 'fa-heart-pulse', color: 'from-red-500 to-red-700' },
            { val: hospitals.length, sub: 'في جميع أنحاء مصر', label: 'مستشفيات شريكة', icon: 'fa-hospital', color: 'from-blue-500 to-blue-700' },
            { val: approvedBR.length, sub: `${bloodReqs.length} إجمالي`, label: 'طلبات دم معتمدة', icon: 'fa-check-circle', color: 'from-emerald-500 to-emerald-700' },
            { val: approvedPat.length, sub: `${patients.length} إجمالي`, label: 'مرضى تمت خدمتهم', icon: 'fa-bed-pulse', color: 'from-purple-500 to-purple-700' },
          ].map((s, i) => (
            <div key={i} className={`bg-gradient-to-br ${s.color} rounded-2xl p-6 text-white text-center shadow-lg`}>
              <i className={`fa-solid ${s.icon} text-3xl mb-3 block opacity-80`}></i>
              <p className="text-4xl font-black mb-1">{s.val}</p>
              <p className="text-xs opacity-70 mb-0.5">{s.sub}</p>
              <p className="text-sm font-bold opacity-90">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Blood Type Distribution */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-droplet text-red-500"></i> توزيع فصائل المتبرعين
            </h3>
            <div className="space-y-3">
              {BLOOD_TYPES.map(bt => {
                const count = btDist[bt] || 0
                if (!count) return null
                const pct = Math.round(count / maxBTCount * 100)
                return (
                  <div key={bt} className="flex items-center gap-3">
                    <span className="w-14 text-center text-xs font-black bg-red-100 text-red-700 px-1 py-0.5 rounded">{bt}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-red-500 to-red-600 rounded-full" style={{ width: `${pct}%` }}></div>
                    </div>
                    <span className="text-sm font-black text-red-600 w-8 text-left">{count}</span>
                    <span className="text-xs text-slate-400 w-10 text-left">{Math.round(count / Math.max(1, donors.length) * 100)}%</span>
                  </div>
                )
              })}
              {Object.keys(btDist).length === 0 && <p className="text-center text-slate-400 py-6">لا يوجد متبرعون بعد</p>}
            </div>
          </div>

          {/* Gov Distribution */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-map-location-dot text-blue-500"></i> توزيع المتبرعين بالمحافظة
            </h3>
            <div className="space-y-3">
              {topGovs.map(([gov, count]) => {
                const pct = Math.round(count / maxGovCount * 100)
                return (
                  <div key={gov} className="flex items-center gap-3">
                    <span className="w-20 text-right text-xs font-bold text-slate-700 truncate">{gov}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                      <div className="h-full bg-gradient-to-l from-blue-500 to-blue-600 rounded-full" style={{ width: `${pct}%` }}></div>
                    </div>
                    <span className="text-sm font-black text-blue-600 w-8 text-left">{count}</span>
                  </div>
                )
              })}
              {topGovs.length === 0 && <p className="text-center text-slate-400 py-6">لا يوجد متبرعون</p>}
            </div>
          </div>
        </div>

        {/* Inventory by Blood Type */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
          <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
            <i className="fa-solid fa-warehouse text-emerald-500"></i> إجمالي المخزون بحسب الفصيلة (جميع المستشفيات)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3">
            {BLOOD_TYPES.map(bt => {
              const total = btTotal[bt] || 0
              return (
                <div key={bt} className={`rounded-2xl p-3 text-center border ${total > 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                  <p className="font-black text-sm text-slate-800 mb-1">{bt}</p>
                  <p className={`text-xl font-black ${total > 5 ? 'text-emerald-600' : total > 0 ? 'text-amber-600' : 'text-red-400'}`}>{total}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">وحدة</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Hospital Breakdown */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-black text-lg text-slate-800 mb-4 flex items-center gap-2">
            <i className="fa-solid fa-hospital text-blue-500"></i> إحصائيات المستشفيات
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse min-w-[600px]">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 text-xs">
                <tr>
                  <th className="p-3 font-bold">المستشفى</th>
                  <th className="p-3 font-bold">الموقع</th>
                  <th className="p-3 font-bold">المتبرعون</th>
                  <th className="p-3 font-bold">طلبات الدم</th>
                  <th className="p-3 font-bold">المرضى</th>
                  <th className="p-3 font-bold">إجمالي المخزون</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {hospitals.map(h => {
                  const hDonors = donors.filter(d => String(d.hospitalId) === String(h.id)).length
                  const hBR = bloodReqs.filter(r => String(r.hospitalId) === String(h.id)).length
                  const hPat = patients.filter(p => String(p.targetHospitalId) === String(h.id)).length
                  const hInv = BLOOD_TYPES.reduce((s, bt) => s + (inventory[h.id]?.[bt] || 0), 0)
                  return (
                    <tr key={h.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold">{h.name}</td>
                      <td className="p-3 text-slate-500 text-xs">{h.location}</td>
                      <td className="p-3 text-slate-700">{hDonors}</td>
                      <td className="p-3 text-slate-700">{hBR}</td>
                      <td className="p-3 text-slate-700">{hPat}</td>
                      <td className="p-3">
                        <span className={`font-bold ${hInv > 10 ? 'text-emerald-600' : hInv > 0 ? 'text-amber-600' : 'text-red-400'}`}>
                          {hInv} وحدة
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

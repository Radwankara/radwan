import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { getHospitals, savePatient } from '../utils/storage.js'

export default function PatientPage() {
  const { currentUser, userType } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const isHospital = userType === 'hospital'

  const [hospitals, setHospitals] = useState([])
  const [form, setForm] = useState({
    fullName: '', nationalId: '', phone: '', email: '',
    bloodType: '', bagsCount: 1, currentHospital: '',
    targetHospitalId: '', medicalCondition: '',
    idFront: null, idBack: null, medReport: null,
  })
  const [nidError, setNidError] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [confirmedHospName, setConfirmedHospName] = useState('')

  useEffect(() => {
    const hosps = getHospitals()
    setHospitals(hosps)
    if (currentUser) {
      setForm(f => ({
        ...f,
        email: currentUser.email || '',
        phone: isHospital ? (currentUser.phone || '') : (currentUser.phone || ''),
        fullName: isHospital ? currentUser.name : (currentUser.name || ''),
        currentHospital: isHospital ? currentUser.name : '',
      }))
    }
  }, [currentUser, isHospital])

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  function onBloodTypeChange(val) {
    set('bloodType', val)
    if (val === 'RH Null') { /* filter handled in select */ }
  }

  function filteredHospitals() {
    if (form.bloodType === 'RH Null') return hospitals.filter(h => h.location && h.location.includes('القاهرة'))
    return hospitals
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (form.nationalId && form.nationalId.length !== 14) {
      setNidError(true); return
    }
    setNidError(false)
    const hosp = hospitals.find(h => h.id === form.targetHospitalId)
    savePatient({
      fullName: form.fullName, nationalId: form.nationalId,
      phone: form.phone, email: form.email,
      bloodType: form.bloodType, bagsCount: form.bagsCount,
      currentHospital: form.currentHospital,
      targetHospitalId: form.targetHospitalId,
      targetHospitalName: hosp?.name || '',
      medicalCondition: form.medicalCondition,
      submittedBy: isHospital ? 'hospital' : 'patient',
    })
    setConfirmedHospName(hosp?.name || '')
    setShowModal(true)
  }

  const hospsToShow = filteredHospitals()

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] overflow-hidden">
        {/* Header */}
        <div className={`p-6 text-white text-right ${isHospital ? 'bg-gradient-to-l from-blue-700 to-blue-900' : 'bg-gradient-to-l from-red-600 to-red-800'}`}>
          <div className="flex items-center gap-4 mb-2">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl">
              <i className={`fa-solid ${isHospital ? 'fa-hospital-user' : 'fa-bed-pulse'}`}></i>
            </div>
            <div>
              <h2 className="text-2xl font-black">
                {isHospital ? 'طلب نقل دم (مستشفى → مستشفى)' : 'طلب دم للمريض'}
              </h2>
              <p className="text-sm opacity-80 mt-0.5">
                {isHospital ? 'أرسل طلب نقل دم لمستشفى أخرى' : 'أرسل طلبك مباشرة للمستشفى وستظهر في قائمة انتظار الطلبات'}
              </p>
            </div>
          </div>
          {isHospital && currentUser && (
            <div className="bg-white/10 rounded-xl p-3 mt-2 text-sm">
              <i className="fa-solid fa-hospital ml-1"></i>
              <strong>مستشفى: {currentUser.name}</strong> | ترخيص: {currentUser.license}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8">
          {/* Patient Data */}
          <div>
            <h3 className="text-lg font-bold text-gray-700 border-b pb-2 mb-4 text-right">
              <i className="fa-regular fa-id-card ml-2 text-red-500"></i>بيانات المريض الأساسية
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  {isHospital ? 'اسم المريض المراد نقل الدم له' : 'الاسم الرباعي'} <span className="text-red-500">*</span>
                </label>
                <input type="text" value={form.fullName} onChange={e => set('fullName', e.target.value)} required placeholder="أدخل اسمك الرباعي كما في البطاقة" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">الرقم القومي (14 رقم) <span className="text-red-500">*</span></label>
                <input type="text" value={form.nationalId} onChange={e => { set('nationalId', e.target.value); setNidError(e.target.value.length > 0 && e.target.value.length !== 14) }} required maxLength={14} pattern="\d{14}" placeholder="أدخل الرقم القومي" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm" />
                {nidError && <p className="text-xs text-red-500 mt-1">الرقم القومي يجب أن يتكون من 14 رقماً فقط.</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الهاتف للتواصل <span className="text-red-500">*</span></label>
                <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} required placeholder="01xxxxxxxxx" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm" />
                <p className="text-xs text-slate-400 mt-1"><i className="fa-solid fa-info-circle ml-1"></i>سيستخدمه المستشفى للتواصل معك</p>
              </div>
              {!isHospital && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني <span className="text-red-500">*</span></label>
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="example@email.com" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm" />
                </div>
              )}
            </div>
          </div>

          {/* Hospital & Blood */}
          <div>
            <h3 className="text-lg font-bold text-gray-700 border-b pb-2 mb-4 text-right">
              <i className="fa-solid fa-hospital-user ml-2 text-red-500"></i>بيانات المستشفى والطلب
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">فصيلة الدم <span className="text-red-500">*</span></label>
                <select value={form.bloodType} onChange={e => onBloodTypeChange(e.target.value)} required className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm bg-white">
                  <option value="" disabled>الفصيلة...</option>
                  {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b} value={b}>{b}</option>)}
                  <option value="RH Null">⭐ RH Null (الدم الذهبي)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">العدد المطلوب (وحدات) <span className="text-red-500">*</span></label>
                <input type="number" value={form.bagsCount} onChange={e => set('bagsCount', parseInt(e.target.value))} required min={1} max={10} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm text-center" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  {isHospital ? 'المستشفى الطالبة (مستشفاكم)' : 'أين تتواجد الآن؟'} <span className="text-red-500">*</span>
                </label>
                <input type="text" value={form.currentHospital} onChange={e => set('currentHospital', e.target.value)} required placeholder={isHospital ? 'اسم مستشفاكم' : 'اسم المستشفى المتواجد بها'} readOnly={isHospital} className={`w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm ${isHospital ? 'bg-slate-50 text-slate-500' : ''}`} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  {isHospital ? 'المستشفى المطلوب منها الدم' : 'إرسال الطلب إلى'} <span className="text-red-500">*</span>
                </label>
                <select value={form.targetHospitalId} onChange={e => set('targetHospitalId', e.target.value)} required className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm bg-white">
                  <option value="" disabled>اختر المستشفى...</option>
                  {hospsToShow.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
                {form.bloodType === 'RH Null' && (
                  <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-2 text-xs text-amber-700 font-bold">
                    <i className="fa-solid fa-star text-amber-500 ml-1"></i> RH Null (الدم الذهبي) متاح حصرياً في مستشفيات القاهرة — تم تصفية القائمة تلقائياً.
                  </div>
                )}
                <p className="text-xs text-slate-400 mt-1"><i className="fa-solid fa-info-circle ml-1"></i>طلبك سيظهر في قائمة انتظار المستشفى المختارة</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">وصف الحالة وتفاصيل إضافية <span className="text-red-500">*</span></label>
                <textarea value={form.medicalCondition} onChange={e => set('medicalCondition', e.target.value)} required rows={3} placeholder="اشرح حالتك الصحية وسبب احتياجك للدم..." className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition shadow-sm resize-y text-right"></textarea>
              </div>
            </div>
          </div>

          {/* Documents */}
          {!isHospital && (
            <div>
              <h3 className="text-lg font-bold text-gray-700 border-b pb-2 mb-4 text-right">
                <i className="fa-solid fa-cloud-arrow-up ml-2 text-red-500"></i>تحميل المستندات الهامة
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { key: 'idFront', icon: 'fa-id-card', label: 'بطاقتك (الوجه الأمامي)', req: true, accept: 'image/*' },
                  { key: 'idBack', icon: 'fa-address-card', label: 'بطاقتك (الوجه الخلفي)', req: true, accept: 'image/*' },
                  { key: 'medReport', icon: 'fa-file-pdf', label: 'التقرير الطبي / الإشاعة', req: false, accept: '.pdf,image/*' },
                ].map(f => (
                  <label key={f.key} className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-red-400 hover:bg-red-50/30 transition flex flex-col items-center justify-center gap-2">
                    <input type="file" accept={f.accept} required={f.req} className="hidden" onChange={e => set(f.key, e.target.files[0])} />
                    <i className={`fa-solid ${f.icon} text-4xl text-gray-400`}></i>
                    <span className="text-sm font-bold text-gray-700">{f.label} {f.req && <span className="text-red-500">*</span>}</span>
                    {form[f.key] ? <span className="text-xs text-emerald-600 font-bold">{form[f.key].name}</span> : <span className="text-xs text-gray-500">JPG, PNG{f.key === 'medReport' ? ', PDF' : ''}</span>}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-right">
            <p className="text-xs text-gray-500 italic">بالضغط على إرسال، أنت تؤكد صحة البيانات المذكورة وستظهر في قائمة انتظار المستشفى المختارة.</p>
            <button type="submit" className={`${isHospital ? 'bg-blue-600 hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700'} text-white font-bold py-3 px-10 rounded-lg shadow-lg hover:shadow-xl transition flex items-center gap-2 transform hover:-translate-y-1`}>
              <span>إرسال الطلب الآن</span>
              <i className="fa-solid fa-paper-plane text-sm"></i>
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5 text-green-500">
              <i className="fa-solid fa-check text-4xl"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">تم الإرسال!</h3>
            <p className="text-gray-600 mb-3 text-sm leading-relaxed">
              تم توجيه طلبك إلى المستشفى المحدد بنجاح. سيظهر طلبك في قائمة انتظار المستشفى وسيتم مراجعته في أسرع وقت.
            </p>
            <p className="text-blue-600 font-bold text-sm mb-6">{confirmedHospName}</p>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 px-4 rounded-lg transition hover:bg-slate-200">إغلاق</button>
              <Link to="/user-dashboard" className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition text-center">حسابي</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

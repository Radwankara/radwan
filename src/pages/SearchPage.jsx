import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getHospitals, getBloodInventory } from '../utils/storage.js'

const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-','RH Null']
const CITIES = ['القاهرة','الجيزة','الإسكندرية','المنصورة','أسيوط','طنطا','الشرقية','الغربية','الدقهلية','كفر الشيخ','البحيرة','سوهاج','قنا','الأقصر','أسوان','بورسعيد','السويس','شمال سيناء','جنوب سيناء','مطروح','الفيوم','بني سويف','المنيا','قليوبية','دمياط','الإسماعيلية']

const BT_COLORS = { 'A+':'bg-red-100 text-red-700','A-':'bg-rose-100 text-rose-700','B+':'bg-blue-100 text-blue-700','B-':'bg-indigo-100 text-indigo-700','AB+':'bg-purple-100 text-purple-700','AB-':'bg-violet-100 text-violet-700','O+':'bg-emerald-100 text-emerald-700','O-':'bg-teal-100 text-teal-700','RH Null':'bg-amber-100 text-amber-700' }

export default function SearchPage() {
  const [bloodType, setBloodType] = useState('')
  const [city, setCity] = useState('all')
  const [results, setResults] = useState(null)
  const [selectedHosp, setSelectedHosp] = useState(null)
  const [hospitals, setHospitals] = useState([])
  const [inventory, setInventory] = useState({})

  useEffect(() => {
    setHospitals(getHospitals())
    setInventory(getBloodInventory())
  }, [])

  function onBloodTypeChange(val) {
    setBloodType(val)
    if (val === 'RH Null') setCity('القاهرة')
  }

  function performSearch() {
    if (!bloodType) return
    let hosps = [...hospitals]
    if (city !== 'all') {
      hosps = hosps.filter(h => h.location && h.location.includes(city))
    }
    if (bloodType === 'RH Null') {
      hosps = hosps.filter(h => h.location && h.location.includes('القاهرة'))
    }
    setResults(hosps)
  }

  function getStock(hospId, bt) {
    return inventory[hospId]?.[bt] ?? 0
  }

  const statHospitals = hospitals.length

  return (
    <div className="min-h-screen pb-16">
      <section className="container mx-auto px-4 text-right mb-12 pt-8">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold mb-4 text-slate-900">البحث عن فصيلة دم بالمستشفيات</h2>
          <p className="text-slate-500 text-lg">اختر الفصيلة والمدينة للعثور على أقرب مستشفى يتوفر به مخزون.</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] max-w-4xl mx-auto grid md:grid-cols-3 gap-6 items-end border border-slate-100">
          <div>
            <label className="text-sm font-bold block mb-2">فصيلة الدم المطلوبة</label>
            <select value={bloodType} onChange={e => onBloodTypeChange(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-red-500 transition outline-none font-bold text-right">
              <option value="">اختر الفصيلة</option>
              {BLOOD_TYPES.map(b => <option key={b} value={b}>{b === 'RH Null' ? '⭐ RH Null (الدم الذهبي) — القاهرة فقط' : b}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-bold block mb-2">المدينة / المنطقة</label>
            <select value={city} onChange={e => setCity(e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:border-red-500 transition outline-none font-bold text-right">
              <option value="all">جميع المدن</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button onClick={performSearch} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-red-100 transition flex items-center justify-center gap-2">
            <i className="fa-solid fa-hospital"></i> ابحث عن المستشفيات
          </button>
        </div>

        {bloodType === 'RH Null' && (
          <div className="max-w-4xl mx-auto mt-3 bg-amber-50 border border-amber-200 rounded-2xl p-3 text-center text-sm text-amber-700 font-bold">
            <i className="fa-solid fa-star text-amber-500 ml-1"></i> فصيلة RH Null (الدم الذهبي) — نادرة جداً ومتاحة حصرياً في مستشفيات القاهرة. تم تحديد المدينة تلقائياً.
          </div>
        )}
      </section>

      <section className="container mx-auto px-4 mb-16">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center shadow-sm">
            <p className="text-slate-400 text-xs font-bold mb-1">مستشفيات معتمدة</p>
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">{statHospitals}</h4>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center shadow-sm">
            <p className="text-slate-400 text-xs font-bold mb-1">فصائل دم متوفرة</p>
            <h4 className="text-2xl font-black text-red-600 tracking-tight">8</h4>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center shadow-sm">
            <p className="text-slate-400 text-xs font-bold mb-1">تحديث البيانات</p>
            <h4 className="text-sm font-black text-emerald-600 tracking-tight mt-1">مباشر الآن</h4>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center shadow-sm">
            <p className="text-slate-400 text-xs font-bold mb-1">وقت الاستجابة</p>
            <h4 className="text-sm font-black text-emerald-600 tracking-tight mt-1">فوري</h4>
          </div>
        </div>
      </section>

      {results === null ? (
        <div className="text-center py-20 opacity-30">
          <i className="fa-solid fa-hospital-user text-6xl mb-4"></i>
          <p className="text-xl font-bold">يرجى اختيار الفصيلة لبدء البحث في المستشفيات</p>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20">
          <i className="fa-solid fa-magnifying-glass text-6xl text-slate-200 mb-4"></i>
          <p className="text-xl font-bold text-slate-400">لا توجد مستشفيات في هذه المنطقة</p>
          <p className="text-slate-400 mt-2">جرب تغيير المدينة أو الفصيلة</p>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto px-4 mb-16">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800">
            <i className="fa-solid fa-map-location-dot text-red-600"></i> المستشفيات المتاحة
            <span className="text-sm font-normal text-slate-400">({results.length} مستشفى)</span>
          </h3>
          <div className="grid md:grid-cols-2 gap-5">
            {results.map(h => {
              const stock = getStock(h.id, bloodType)
              const hasStock = stock > 0
              return (
                <div key={h.id} className={`bg-white rounded-3xl p-6 border shadow-sm hover:shadow-lg transition ${hasStock ? 'border-emerald-200' : 'border-slate-100'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`px-3 py-1 rounded-full text-xs font-black ${hasStock ? 'bg-emerald-100 text-emerald-700' : 'bg-red-50 text-red-400'}`}>
                      {hasStock ? `${stock} وحدة متاحة` : 'نفد المخزون'}
                    </div>
                    <div className="text-right">
                      <h4 className="font-black text-slate-900 text-lg">{h.name}</h4>
                      <p className="text-slate-400 text-sm flex items-center gap-1 justify-end">
                        <i className="fa-solid fa-location-dot text-red-400 text-xs"></i> {h.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4 justify-end">
                    {BLOOD_TYPES.filter(b => b !== 'RH Null').map(b => {
                      const s = getStock(h.id, b)
                      return (
                        <span key={b} className={`text-xs font-black px-2 py-0.5 rounded ${s > 0 ? BT_COLORS[b] || 'bg-slate-100 text-slate-600' : 'bg-slate-50 text-slate-300'}`}>
                          {b}{s > 0 ? ` (${s})` : ''}
                        </span>
                      )
                    })}
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => setSelectedHosp(h)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-2 rounded-xl text-sm hover:bg-slate-200 transition">
                      <i className="fa-solid fa-info-circle ml-1"></i> عرض المزيد
                    </button>
                    {hasStock && (
                      <Link to="/patient" className="flex-1 bg-red-600 text-white font-bold py-2 rounded-xl text-sm hover:bg-red-700 transition text-center">
                        <i className="fa-solid fa-paper-plane ml-1"></i> طلب العينة
                      </Link>
                    )}
                    {h.phone && (
                      <a href={`tel:${h.phone}`} className="bg-emerald-100 text-emerald-700 font-bold px-3 py-2 rounded-xl text-sm hover:bg-emerald-200 transition">
                        <i className="fa-solid fa-phone"></i>
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Hospital Detail Modal */}
      {selectedHosp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedHosp(null)}>
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-l from-red-600 to-red-700 p-6 text-white relative text-right">
              <button onClick={() => setSelectedHosp(null)} className="absolute left-6 top-6 hover:rotate-90 transition bg-white/20 w-8 h-8 rounded-full flex items-center justify-center">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
              <i className="fa-solid fa-hospital-user text-5xl mb-4 opacity-50"></i>
              <h4 className="text-2xl font-bold">{selectedHosp.name}</h4>
              <p className="text-red-100 flex items-center gap-2 mt-1 justify-end">
                <span>{selectedHosp.location}</span>
                <i className="fa-solid fa-location-dot text-sm"></i>
              </p>
            </div>
            <div className="p-7 text-right">
              <h5 className="font-bold text-slate-800 text-lg mb-4">مخزون الفصائل المتاح:</h5>
              <div className="grid grid-cols-4 gap-2 mb-6">
                {BLOOD_TYPES.filter(b => b !== 'RH Null').map(b => {
                  const s = getStock(selectedHosp.id, b)
                  return (
                    <div key={b} className={`rounded-xl p-2 text-center ${s > 0 ? 'bg-red-50 border border-red-100' : 'bg-slate-50'}`}>
                      <p className="font-black text-sm text-slate-800">{b}</p>
                      <p className={`text-xs font-bold ${s > 0 ? 'text-emerald-600' : 'text-red-400'}`}>{s > 0 ? `${s} وحدة` : 'نفد'}</p>
                    </div>
                  )
                })}
              </div>
              <div className="space-y-2 text-sm">
                {selectedHosp.phone && <div className="flex items-center gap-2 justify-end"><span>{selectedHosp.phone}</span><i className="fa-solid fa-phone text-red-400 w-4 text-center"></i></div>}
                {selectedHosp.email && <div className="flex items-center gap-2 justify-end"><span>{selectedHosp.email}</span><i className="fa-solid fa-envelope text-red-400 w-4 text-center"></i></div>}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setSelectedHosp(null)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition">إغلاق</button>
                <Link to="/patient" className="flex-1 bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition text-center">طلب دم</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <section className="bg-white py-16 mt-20 border-y border-slate-100">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center">
              <i className="fa-solid fa-circle-exclamation text-xl"></i>
            </div>
            <div>
              <h3 className="text-2xl font-bold">إرشادات هامة للحالات الطارئة</h3>
              <p className="text-slate-500 text-sm">يرجى اتباع هذه الخطوات لضمان سرعة الحصول على الدم</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              { n: '1.', title: 'البحث والاتصال', desc: 'ابحث عن الفصيلة المطلوبة واضغط على "اتصال سريع" للتواصل مع المستشفى مباشرة.' },
              { n: '2.', title: 'طلب عينة دم', desc: 'إذا كانت العينة متوفرة، اضغط "طلب العينة" لإرسال طلب رسمي للمستشفى.' },
              { n: '3.', title: 'توفير الأوراق', desc: 'تطلب المستشفيات غالباً نموذج "طلب دم" معتمد من الطبيب المعالج والبطاقة الشخصية.' },
              { n: '4.', title: 'متابعة الطلب', desc: 'تابع حالة طلبك من خلال حسابك في قسم "طلبات الدم" على لوحة التحكم.' },
            ].map(i => (
              <div key={i.n} className="flex gap-4 p-5 rounded-2xl bg-slate-50/50 border border-slate-100 transition">
                <span className="text-red-600 font-black text-2xl">{i.n}</span>
                <div>
                  <h4 className="font-bold mb-1 text-slate-900">{i.title}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{i.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext.jsx'
import { getHospitals, saveDonor, getDonors } from '../utils/storage.js'

const GOVS = ['القاهرة','الجيزة','الإسكندرية','المنصورة','أسيوط','طنطا','الشرقية','الغربية','الدقهلية','كفر الشيخ','البحيرة','سوهاج','قنا','الأقصر','أسوان','بورسعيد','السويس','شمال سيناء','جنوب سيناء','مطروح','الفيوم','بني سويف','المنيا','قليوبية','دمياط','الإسماعيلية']
const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-','RH Null']

const CENTERS = {
  'القاهرة': ['مصر الجديدة','المعادي','حلوان','شبرا','مدينة نصر','عين شمس','الزيتون','العباسية','وسط البلد','الدقي'],
  'الجيزة': ['الجيزة','أكتوبر','الشيخ زايد','الهرم','إمبابة','بولاق الدكرور'],
  'الإسكندرية': ['سيدي جابر','العجمي','الرمل','المنتزه','كرموز','الدخيلة'],
  'default': ['المركز الرئيسي','فرع 1','فرع 2'],
}

function getCenters(gov) {
  return CENTERS[gov] || CENTERS['default']
}

export default function RegisterPage() {
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [hospitals, setHospitals] = useState([])
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', dob: '', gender: 'ذكر',
    weight: '', bloodType: 'A+', governorate: '', center: '', village: '',
    hospitalId: '', lastDonation: '',
    q1: '', q2: '', q3: '', q4: '', q4details: '', q5: '', q5details: '',
    q6: '', q7: '', q8: 'لا ينطبق', q9: '', q10notes: '',
    idFront: null, idBack: null,
  })
  const [centers, setCenters] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { setHospitals(getHospitals()) }, [])

  function set(k, v) { setForm(p => ({ ...p, [k]: v })) }

  function handleGovChange(gov) {
    setForm(p => ({ ...p, governorate: gov, center: '' }))
    setCenters(getCenters(gov))
  }

  function toBase64(file) {
    return new Promise((res, rej) => {
      const r = new FileReader()
      r.onload = e => res(e.target.result)
      r.onerror = rej
      r.readAsDataURL(file)
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.phone || !form.governorate || !form.hospitalId) {
      showToast('يرجى ملء جميع الحقول الإلزامية', 'error')
      return
    }
    if (form.weight < 50) { showToast('يجب أن يكون وزنك أكثر من 50 كجم', 'error'); return }
    const existing = getDonors().find(d => d.email === form.email)
    if (existing) { showToast('يوجد حساب مسجل بهذا البريد الإلكتروني', 'error'); return }

    setLoading(true)
    let idFrontB64 = null, idBackB64 = null
    if (form.idFront) idFrontB64 = await toBase64(form.idFront).catch(() => null)
    if (form.idBack) idBackB64 = await toBase64(form.idBack).catch(() => null)

    const hosp = hospitals.find(h => h.id === form.hospitalId)
    const questionnaire = { q1: form.q1, q2: form.q2, q3: form.q3, q4: form.q4, q4details: form.q4details, q5: form.q5, q5details: form.q5details, q6: form.q6, q7: form.q7, q8: form.q8, q9: form.q9, q10notes: form.q10notes }

    saveDonor({
      name: form.name, email: form.email, password: form.password,
      phone: form.phone, dob: form.dob, gender: form.gender,
      weight: form.weight, bloodType: form.bloodType,
      governorate: form.governorate, center: form.center,
      village: form.village, hospitalId: form.hospitalId,
      hospitalName: hosp?.name || '',
      lastDonation: form.lastDonation,
      questionnaire, idFront: idFrontB64, idBack: idBackB64,
    })
    setLoading(false)
    showToast('تم التسجيل بنجاح! سيتم مراجعة طلبك قريباً.', 'success')
    setTimeout(() => navigate('/login'), 1500)
  }

  return (
    <div className="min-h-screen py-8 flex items-center justify-center">
      <div className="container mx-auto px-4 max-w-4xl bg-white rounded-3xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] overflow-hidden">
        <div className="p-8 md:p-12">
          <h2 className="text-3xl font-bold text-slate-800 mb-8 border-b-2 border-red-100 pb-4">سجل كمتبرع (أضف بصمتك)</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6 text-right">
              {[
                { label: 'الاسم بالكامل', key: 'name', type: 'text', req: true },
                { label: 'البريد الإلكتروني', key: 'email', type: 'email', req: true },
                { label: 'كلمة المرور', key: 'password', type: 'password', req: true },
                { label: 'رقم الهاتف', key: 'phone', type: 'tel', req: true, ph: '01xxxxxxxxx' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-bold mb-2">{f.label} {f.req && <span className="text-red-500">*</span>}</label>
                  <input type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)} required={f.req} placeholder={f.ph || ''} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 focus:border-red-500 transition text-right" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-bold mb-2">تاريخ الميلاد <span className="text-red-500">*</span></label>
                <input type="date" value={form.dob} onChange={e => set('dob', e.target.value)} required className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 focus:border-red-500 transition" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">النوع</label>
                <select value={form.gender} onChange={e => set('gender', e.target.value)} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 text-right">
                  <option>ذكر</option><option>أنثى</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">الوزن (كجم)</label>
                <input type="number" value={form.weight} onChange={e => set('weight', e.target.value)} required min={50} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 focus:border-red-500 transition text-right" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">الفصيلة</label>
                <select value={form.bloodType} onChange={e => set('bloodType', e.target.value)} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 text-right">
                  {BLOOD_TYPES.map(b => <option key={b} value={b}>{b === 'RH Null' ? 'RH Null (الدم الذهبي)' : b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">المحافظة <span className="text-red-500">*</span></label>
                <select value={form.governorate} onChange={e => handleGovChange(e.target.value)} required className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 text-right">
                  <option value="">-- اختر المحافظة --</option>
                  {GOVS.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">المركز <span className="text-red-500">*</span></label>
                <select value={form.center} onChange={e => set('center', e.target.value)} required className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 text-right">
                  <option value="">-- اختر المركز --</option>
                  {centers.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">القرية/البلد <span className="text-slate-400 font-normal text-xs">(اختياري)</span></label>
                <input type="text" value={form.village} onChange={e => set('village', e.target.value)} placeholder="أدخل اسم القرية أو المدينة (اختياري)" className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 focus:border-red-500 transition text-right" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">المستشفى التابع لها <span className="text-red-500">*</span></label>
                <select value={form.hospitalId} onChange={e => set('hospitalId', e.target.value)} required className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 text-right">
                  <option value="">-- اختر المستشفى --</option>
                  {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">آخر تاريخ تبرع (إن وجد)</label>
                <input type="date" value={form.lastDonation} onChange={e => set('lastDonation', e.target.value)} className="form-input w-full px-4 py-3 rounded-xl bg-slate-50 outline-none border border-slate-200 focus:border-red-500 transition" />
              </div>
            </div>

            {/* Questionnaire */}
            <div className="md:col-span-2 mt-4">
              <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-stethoscope text-red-600"></i>
                  استمارة الأهلية الطبية للتبرع
                  <span className="text-xs text-slate-400 font-normal">(مطلوبة لإتمام التسجيل)</span>
                </h3>
                <div className="space-y-4">
                  {[
                    { n: 'q1', num: '١', q: 'هل تشعر بصحة جيدة اليوم؟', req: true },
                    { n: 'q2', num: '٢', q: 'هل وزنك أكثر من 50 كجم؟', req: true },
                    { n: 'q3', num: '٣', q: 'هل تبرعت بالدم في آخر 3 أشهر؟', req: true },
                    { n: 'q6', num: '٦', q: 'هل أجريت عملية جراحية في آخر 6 أشهر؟', req: true },
                    { n: 'q7', num: '٧', q: 'هل سبق أن أُصبت بالتهاب كبد وبائي أو إيدز؟', req: true },
                    { n: 'q9', num: '٩', q: 'هل لديك وشم أو ثقب جديد في آخر 6 أشهر؟', req: true },
                  ].map(item => (
                    <div key={item.n} className="bg-white rounded-xl p-4 border border-slate-100">
                      <p className="font-bold text-sm text-slate-700 mb-2">{item.num}. {item.q} {item.req && <span className="text-red-500">*</span>}</p>
                      <div className="flex gap-6">
                        {['نعم','لا'].map(v => (
                          <label key={v} className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name={item.n} value={v} required={item.req} checked={form[item.n] === v} onChange={() => set(item.n, v)} className="accent-red-600" />
                            <span className="font-bold text-sm">{v}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* q4 with details */}
                  <div className="bg-white rounded-xl p-4 border border-slate-100">
                    <p className="font-bold text-sm text-slate-700 mb-2">٤. هل تعاني من أمراض مزمنة (سكر / ضغط / قلب)؟ <span className="text-red-500">*</span></p>
                    <div className="flex gap-6 mb-2">
                      {['نعم','لا'].map(v => (
                        <label key={v} className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" name="q4" value={v} required checked={form.q4 === v} onChange={() => set('q4', v)} className="accent-red-600" />
                          <span className="font-bold text-sm">{v}</span>
                        </label>
                      ))}
                    </div>
                    {form.q4 === 'نعم' && <input type="text" value={form.q4details} onChange={e => set('q4details', e.target.value)} placeholder="اذكر المرض..." className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-red-400 text-right" />}
                  </div>

                  {/* q5 with details */}
                  <div className="bg-white rounded-xl p-4 border border-slate-100">
                    <p className="font-bold text-sm text-slate-700 mb-2">٥. هل تتناول أدوية حالياً؟ <span className="text-red-500">*</span></p>
                    <div className="flex gap-6 mb-2">
                      {['نعم','لا'].map(v => (
                        <label key={v} className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" name="q5" value={v} required checked={form.q5 === v} onChange={() => set('q5', v)} className="accent-red-600" />
                          <span className="font-bold text-sm">{v}</span>
                        </label>
                      ))}
                    </div>
                    {form.q5 === 'نعم' && <input type="text" value={form.q5details} onChange={e => set('q5details', e.target.value)} placeholder="اذكر الدواء..." className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-red-400 text-right" />}
                  </div>

                  {/* q8 */}
                  <div className="bg-white rounded-xl p-4 border border-slate-100">
                    <p className="font-bold text-sm text-slate-700 mb-2">٨. هل أنتِ حامل أو مرضعة؟ <span className="text-slate-400 font-normal text-xs">(للإناث فقط)</span></p>
                    <div className="flex gap-6">
                      {['نعم','لا','لا ينطبق'].map(v => (
                        <label key={v} className={`flex items-center gap-2 cursor-pointer`}>
                          <input type="radio" name="q8" value={v} checked={form.q8 === v} onChange={() => set('q8', v)} className="accent-red-600" />
                          <span className={`font-bold text-sm ${v === 'لا ينطبق' ? 'text-slate-500' : ''}`}>{v}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* q10 notes */}
                  <div className="bg-white rounded-xl p-4 border border-slate-100">
                    <p className="font-bold text-sm text-slate-700 mb-2">١٠. ملاحظات إضافية <span className="text-slate-400 font-normal text-xs">(اختياري)</span></p>
                    <textarea rows={2} value={form.q10notes} onChange={e => set('q10notes', e.target.value)} placeholder="أي معلومات طبية إضافية تودّ إخبارنا بها..." className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-red-400 resize-none text-right"></textarea>
                  </div>
                </div>
              </div>
            </div>

            {/* ID Upload */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mt-2">
              <h4 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
                <i className="fa-regular fa-id-card text-blue-600"></i>
                صورة بطاقة الهوية الوطنية
                <span className="text-xs text-slate-400 font-normal">(اختياري لكن مفضل)</span>
              </h4>
              <p className="text-xs text-slate-500 mb-4"><i className="fa-solid fa-circle-info ml-1 text-blue-400"></i>تُستخدم للتحقق من هويتك عند التبرع</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: 'idFront', label: 'الوجه الأمامي', icon: 'fa-id-card' },
                  { key: 'idBack', label: 'الوجه الخلفي', icon: 'fa-address-card' },
                ].map(f => (
                  <label key={f.key} className="cursor-pointer border-2 border-dashed border-blue-200 rounded-xl p-5 text-center bg-blue-50 hover:bg-blue-100 transition">
                    <input type="file" accept="image/*" className="hidden" onChange={e => set(f.key, e.target.files[0])} />
                    <i className={`fa-regular ${f.icon} text-3xl text-blue-400 mb-2 block`}></i>
                    <span className="text-xs font-bold text-gray-700 block mb-1">{f.label}</span>
                    {form[f.key] ? <span className="text-xs text-emerald-600 font-bold">{form[f.key].name}</span> : <span className="text-xs text-gray-500">JPG, PNG</span>}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-red-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-red-700 transition flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> جاري التسجيل...</> : <><i className="fa-solid fa-heart-pulse"></i> إتمام التسجيل وإرسال الاستمارة</>}
            </button>

            <p className="text-center text-sm text-slate-500">
              لديك حساب بالفعل؟ <Link to="/login" className="text-red-600 font-bold hover:underline">تسجيل الدخول</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

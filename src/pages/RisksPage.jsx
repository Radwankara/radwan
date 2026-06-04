import React from 'react'
import { Link } from 'react-router-dom'

const PERMANENT = [
  { icon: 'fa-virus', title: 'HIV / الإيدز', desc: 'حاملو فيروس HIV لا يمكنهم التبرع بالدم نهائياً لحماية المتلقين.' },
  { icon: 'fa-syringe', title: 'التهاب الكبد الوبائي ب أو ج', desc: 'الإصابة بفيروسات الكبد الوبائية تمنع التبرع بشكل دائم.' },
  { icon: 'fa-brain', title: 'أمراض الدم الوراثية', desc: 'كالهيموفيليا وبعض اضطرابات التخثر تمنع التبرع.' },
  { icon: 'fa-heart', title: 'أمراض القلب الشديدة', desc: 'قصور القلب أو الذبحات الصدرية المتكررة تمنع التبرع.' },
  { icon: 'fa-ban', title: 'إدمان المخدرات', desc: 'تعاطي المخدرات الوريدية يمنع التبرع بشكل دائم.' },
  { icon: 'fa-triangle-exclamation', title: 'السرطان النشط', desc: 'مرضى السرطان النشط لا يمكنهم التبرع حتى بعد الشفاء الكامل لمدة.' },
]

const TEMPORARY = [
  { icon: 'fa-baby', color: 'bg-pink-100 text-pink-600', title: 'الحمل والرضاعة', period: '6 أشهر بعد الوضع أو إيقاف الرضاعة' },
  { icon: 'fa-needle', color: 'bg-blue-100 text-blue-600', title: 'التطعيمات الحية', period: '4 أسابيع بعد التطعيم' },
  { icon: 'fa-scissors', color: 'bg-amber-100 text-amber-600', title: 'العمليات الجراحية', period: '6 أشهر بعد الجراحة' },
  { icon: 'fa-tooth', color: 'bg-emerald-100 text-emerald-600', title: 'علاج الأسنان', period: '24-48 ساعة للخلع / أسبوع للجراحة' },
  { icon: 'fa-thermometer', color: 'bg-orange-100 text-orange-600', title: 'الأمراض النشطة', period: 'حتى التعافي الكامل' },
  { icon: 'fa-pills', color: 'bg-purple-100 text-purple-600', title: 'بعض الأدوية', period: 'يختلف حسب الدواء — استشر الطبيب' },
  { icon: 'fa-pen-nib', color: 'bg-slate-100 text-slate-600', title: 'الوشم أو الثقب الجديد', period: '6 أشهر من تاريخ الوشم' },
  { icon: 'fa-plane', color: 'bg-sky-100 text-sky-600', title: 'السفر لمناطق وبائية', period: '6-12 شهراً حسب المنطقة' },
]

export default function RisksPage() {
  return (
    <div className="min-h-screen">
      <section className="py-24 bg-slate-50 animate__animated animate__fadeIn">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <i className="fa-solid fa-triangle-exclamation text-white text-3xl"></i>
            </div>
            <h2 className="text-5xl font-black text-slate-900 mb-6">موانع التبرع بالدم</h2>
            <p className="text-slate-500 text-xl leading-relaxed">
              لحمايتك وحماية المتلقين، هناك حالات لا يجوز فيها التبرع. تعرّف عليها بالتفصيل.
            </p>
          </div>

          {/* Emergency Banner */}
          <div className="mb-12 bg-gradient-to-l from-red-600 to-rose-700 text-white rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-3xl shrink-0">
                <i className="fa-solid fa-circle-exclamation"></i>
              </div>
              <div className="text-right">
                <h3 className="text-xl font-bold">هل لديك شك؟ لا تتبرع حتى تستشير الطبيب</h3>
                <p className="text-red-100 text-sm mt-1">سلامتك وسلامة المتلقي أهم من أي شيء آخر</p>
              </div>
            </div>
            <Link to="/contact" className="shrink-0 bg-white text-red-600 font-bold px-6 py-3 rounded-2xl hover:bg-red-50 transition shadow-md">
              تواصل معنا
            </Link>
          </div>

          {/* Permanent Contraindications */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
                <i className="fa-solid fa-ban text-white"></i>
              </div>
              <h3 className="text-2xl font-black text-slate-900">موانع دائمة</h3>
              <span className="px-3 py-1 bg-red-100 text-red-600 text-xs font-black rounded-full">لا يجوز التبرع نهائياً</span>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {PERMANENT.map(p => (
                <div key={p.title} className="bg-white rounded-2xl p-6 border border-red-100 shadow-sm hover:shadow-md transition group">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-red-600 transition">
                      <i className={`fa-solid ${p.icon} text-red-600 group-hover:text-white transition`}></i>
                    </div>
                    <div className="text-right">
                      <h4 className="font-black text-slate-900 mb-1">{p.title}</h4>
                      <p className="text-sm text-slate-500 leading-relaxed">{p.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Temporary Contraindications */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center">
                <i className="fa-solid fa-clock text-white"></i>
              </div>
              <h3 className="text-2xl font-black text-slate-900">موانع مؤقتة</h3>
              <span className="px-3 py-1 bg-amber-100 text-amber-600 text-xs font-black rounded-full">انتظر المدة المحددة</span>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {TEMPORARY.map(t => (
                <div key={t.title} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition">
                  <div className={`w-11 h-11 ${t.color} rounded-xl flex items-center justify-center mb-4`}>
                    <i className={`fa-solid ${t.icon}`}></i>
                  </div>
                  <h4 className="font-black text-slate-900 text-sm mb-2 text-right">{t.title}</h4>
                  <div className="bg-amber-50 border border-amber-100 rounded-lg px-2 py-1.5 text-right">
                    <p className="text-xs font-bold text-amber-700">{t.period}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-10 text-center text-white">
            <h3 className="text-2xl font-black mb-4">لا تنطبق عليك أي موانع؟</h3>
            <p className="text-slate-400 mb-6">إذا كنت بصحة جيدة وتستوفي الشروط، فتبرعك قد ينقذ 3 أرواح اليوم!</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/register" className="bg-red-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-red-700 transition shadow-lg flex items-center gap-2">
                <i className="fa-solid fa-heart-pulse"></i> سجل كمتبرع الآن
              </Link>
              <Link to="/terms" className="bg-white/10 text-white font-bold px-8 py-3 rounded-xl hover:bg-white/20 transition flex items-center gap-2">
                <i className="fa-solid fa-file-medical"></i> اقرأ شروط التبرع
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

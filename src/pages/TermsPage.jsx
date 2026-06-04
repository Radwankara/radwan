import React from 'react'
import { Link } from 'react-router-dom'

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <section className="py-24 bg-slate-50 relative overflow-hidden animate__animated animate__fadeIn">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-100 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-30 translate-y-1/2 -translate-x-1/2"></div>
        <div className="container mx-auto px-6 relative z-10 text-right">
          <div className="max-w-4xl mx-auto text-center mb-20">
            <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-8 leading-tight">
              شروط <span className="text-red-600 relative inline-block">الانضمام</span> للأبطال
            </h2>
            <p className="text-slate-500 text-xl font-medium leading-relaxed">
              قبل ما تبدأ رحلتك في إنقاذ الأرواح، اتأكد إن "محركك الجسدي" مستعد وجاهز.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {[
              { num: '01', icon: 'fa-cake-candles', title: 'العمر الذهبي', value: '18 - 65 سنة', desc: 'السن اللي جسمك فيه بيبقى في قمة قدرته على تجديد الخلايا.', from: 'from-red-500', to: 'to-rose-600', border: 'bg-gradient-to-b from-red-500 to-rose-600' },
              { num: '02', icon: 'fa-bolt', title: 'الوزن القوي', value: '+50 كجم', desc: 'وزنك هو مخزون الطاقة اللي بيحافظ على توازنك أثناء التبرع.', from: 'from-blue-500', to: 'to-indigo-600', border: 'bg-gradient-to-b from-blue-500 to-indigo-600' },
              { num: '03', icon: 'fa-heart-pulse', title: 'نبض الحياة', value: 'مستقر', desc: 'ضغط دم متزن ونبض منتظم يعني رحلة تبرع آمنة وسهلة.', from: 'from-emerald-500', to: 'to-teal-600', border: 'bg-gradient-to-b from-emerald-500 to-teal-600' },
              { num: '04', icon: 'fa-droplet', title: 'قوة الدم', value: 'هيموجلوبين سليم', desc: 'نسبة حديد كافية عشان تفضل نشيط بعد ما تخلص مهمتك.', from: 'from-orange-500', to: 'to-amber-600', border: 'bg-gradient-to-b from-orange-500 to-amber-600' },
            ].map(c => (
              <div key={c.num} className="group relative bg-white p-8 rounded-[2.5rem] shadow-xl hover:shadow-2xl transition-all duration-500 border border-slate-100 overflow-hidden">
                <div className={`absolute top-0 left-0 w-2 h-full ${c.border}`}></div>
                <div className="text-5xl font-black text-slate-50 mb-4">{c.num}</div>
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${c.from} ${c.to} text-white flex items-center justify-center text-2xl mb-6 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                  <i className={`fa-solid ${c.icon}`}></i>
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">{c.title}</h3>
                <div className="text-lg font-bold text-slate-900 mb-3">{c.value}</div>
                <p className="text-slate-500 text-sm leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row gap-8 items-stretch mb-16">
            <div className="lg:w-2/3 bg-slate-900 rounded-[3rem] p-10 md:p-16 text-white relative overflow-hidden shadow-2xl">
              <h3 className="text-3xl font-black mb-10 relative z-10 flex items-center gap-4">
                <span className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-sm">!</span>
                قائمة الـ 24 ساعة قبل المهمة
              </h3>
              <div className="grid md:grid-cols-2 gap-8 relative z-10">
                {[
                  { icon: 'fa-bed', color: 'text-emerald-400', title: 'قسط كافٍ من الراحة', desc: '6-8 ساعات نوم بتخلي جسمك في وضع الاستعداد المثالي.' },
                  { icon: 'fa-glass-water', color: 'text-blue-400', title: 'الترطيب المستمر', desc: 'اشرب لتر مية زيادة قبل ما تشرفنا بـ ساعتين.' },
                  { icon: 'fa-utensils', color: 'text-orange-400', title: 'وجبة خفيفة', desc: 'ابعد عن الدهون الدسمة، وخليك في السهل والسريع.' },
                  { icon: 'fa-ban-smoke', color: 'text-red-400', title: 'ممنوع التدخين', desc: 'وقف تدخين قبل التبرع بـ ساعتين عشان جودة الأكسجين.' },
                ].map(i => (
                  <div key={i.title} className="flex gap-5">
                    <div className={`${i.color} text-2xl`}><i className={`fa-solid ${i.icon}`}></i></div>
                    <div>
                      <h4 className="font-bold mb-1">{i.title}</h4>
                      <p className="text-slate-400 text-sm italic">{i.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:w-1/3 bg-gradient-to-br from-red-600 to-red-800 rounded-[3rem] p-10 text-white shadow-2xl flex flex-col justify-between">
              <div>
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl mb-6">
                  <i className="fa-solid fa-calendar-check"></i>
                </div>
                <h3 className="text-2xl font-black mb-4">الانتظار بين التبرعات</h3>
                <p className="text-red-100 leading-relaxed mb-6">لا تتبرع قبل مرور 90 يوماً (3 أشهر) من آخر تبرع لك. جسمك يحتاج وقتاً ليعيد بناء مخزونه.</p>
              </div>
              <div className="bg-white/20 rounded-2xl p-4 text-center">
                <p className="text-4xl font-black">90</p>
                <p className="text-red-200 text-sm mt-1">يوم بين كل تبرعين</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 text-center shadow-xl border border-slate-100">
            <h3 className="text-2xl font-black text-slate-900 mb-4">هل أنت مستعد للتبرع؟</h3>
            <p className="text-slate-500 mb-6">إذا كنت تستوفي جميع الشروط، سجّل الآن وكن جزءاً من منقذي الأرواح.</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/register" className="bg-red-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-red-700 transition shadow-lg flex items-center gap-2">
                <i className="fa-solid fa-heart-pulse"></i> سجل كمتبرع الآن
              </Link>
              <Link to="/risks" className="bg-slate-100 text-slate-700 font-bold px-8 py-3 rounded-xl hover:bg-slate-200 transition flex items-center gap-2">
                <i className="fa-solid fa-triangle-exclamation text-amber-500"></i> موانع التبرع
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

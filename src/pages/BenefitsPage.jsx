import React from 'react'
import { Link } from 'react-router-dom'

export default function BenefitsPage() {
  return (
    <div className="min-h-screen">
      <section className="py-32 bg-[#0a0f18] text-white relative overflow-hidden animate__animated animate__fadeIn text-right">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute w-[500px] h-[500px] bg-red-600 rounded-full blur-[150px] -top-40 -left-40 animate-pulse"></div>
          <div className="absolute w-[400px] h-[400px] bg-blue-600 rounded-full blur-[150px] bottom-10 right-10"></div>
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center mb-28 animate__animated animate__fadeInDown">
            <span className="inline-block px-5 py-2 rounded-full bg-red-950 border border-red-500/30 text-red-400 font-bold text-sm mb-6 tracking-widest uppercase shadow-xl">The Hero's Reward</span>
            <h2 className="text-6xl md:text-8xl font-black mb-8 leading-tight tracking-tighter">
              تبرعك.. <br/> <span className="text-transparent bg-clip-text bg-gradient-to-l from-red-600 via-rose-400 to-white text-glow-red">استثمار في ذاتك</span>
            </h2>
            <p className="text-slate-400 text-xl max-w-2xl mx-auto leading-relaxed">
              مش بس بتنقذ حياة غيرك، أنت بتعمل "إعادة ضبط" لصحتك الجسدية والنفسية.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-10 items-stretch">
            <div className="group relative p-10 rounded-[3rem] bg-white/5 backdrop-blur-xl border border-white/10 hover:border-red-500/50 hover:bg-white/10 transition-all duration-700 shadow-2xl flex flex-col justify-between overflow-hidden">
              <div className="relative z-10">
                <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-rose-700 text-white rounded-[2rem] flex items-center justify-center text-4xl mb-10 shadow-glow-red group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                  <i className="fa-solid fa-arrows-rotate"></i>
                </div>
                <h3 className="text-3xl font-black mb-5 tracking-tight">تنشيط مصانع الدم</h3>
                <p className="text-slate-300 leading-relaxed italic text-lg text-right">"بمجرد التبرع، يحفز الجسم نخاع العظم لإنتاج خلايا دم حمراء جديدة وأكثر كفاءة، مما يجدد نشاطك وحيويتك بشكل ملحوظ."</p>
              </div>
              <div className="mt-10 pt-6 border-t border-white/10 text-red-400 font-bold flex items-center gap-3">
                <span>جسم متجدد</span> <i className="fa-solid fa-bolt animate-pulse"></i>
              </div>
            </div>
            <div className="group relative p-10 rounded-[3rem] bg-gradient-to-br from-red-700 to-red-900 border border-red-500/50 hover:scale-105 transition-all duration-700 shadow-glow-red lg:-translate-y-10 flex flex-col justify-between overflow-hidden">
              <div className="relative z-10">
                <div className="w-20 h-20 bg-white text-red-700 rounded-[2rem] flex items-center justify-center text-4xl mb-10 shadow-2xl">
                  <i className="fa-solid fa-shield-heart"></i>
                </div>
                <h3 className="text-3xl font-black mb-5 tracking-tight">درع حماية للقلب</h3>
                <p className="text-red-100 leading-relaxed italic text-lg text-right">"التبرع المنتظم يقلل من مستويات الحديد الزائدة في الدم، مما يحمي جدران الشرايين ويقلل خطر الإصابة بالنوبات القلبية والجلطات."</p>
              </div>
              <div className="mt-10 pt-6 border-t border-red-500/50 text-white font-bold flex items-center gap-3">
                <span>قلب فولاذي</span> <i className="fa-solid fa-heart-pulse"></i>
              </div>
            </div>
            <div className="group relative p-10 rounded-[3rem] bg-white/5 backdrop-blur-xl border border-white/10 hover:border-blue-500/50 hover:bg-white/10 transition-all duration-700 shadow-2xl flex flex-col justify-between overflow-hidden">
              <div className="relative z-10">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-700 text-white rounded-[2rem] flex items-center justify-center text-4xl mb-10 shadow-glow-blue group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500">
                  <i className="fa-solid fa-microscope"></i>
                </div>
                <h3 className="text-3xl font-black mb-5 tracking-tight">فحص طبي شامل</h3>
                <p className="text-slate-300 leading-relaxed italic text-lg text-right">"تحصل مجاناً في كل مرة على تحليل دقيق لنسبة الهيموجلوبين، فصيلة الدم، ضغط الدم، وفيروسات الكبد (B & C)."</p>
              </div>
              <div className="mt-10 pt-6 border-t border-white/10 text-blue-400 font-bold flex items-center gap-3">
                <span>اطمئن على نفسك</span> <i className="fa-solid fa-clipboard-check animate-pulse"></i>
              </div>
            </div>
          </div>

          <div className="mt-28 p-12 md:p-20 rounded-[4rem] bg-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-10 animate__animated animate__fadeInUp">
            <div className="text-right flex-1">
              <span className="text-red-600 font-bold tracking-widest uppercase text-sm mb-2 block">VIGOR OATH</span>
              <h4 className="text-4xl md:text-5xl font-black text-slate-950 mb-6 leading-tight">450 ملليلتر.. <br/> تصنع <span className="text-red-600 underline decoration-red-200">الفرق بين الحياة والموت</span></h4>
              <p className="text-slate-600 text-lg max-w-2xl leading-relaxed">
                هذه الكمية البسيطة التي تتبرع بها كفيلة بإنقاذ حياة <span className="font-bold text-slate-900">3 أشخاص</span>. إنها أعظم صدقة جارية تقدمها.
              </p>
            </div>
            <div className="flex flex-col items-center gap-4 text-center p-8 bg-slate-50 rounded-3xl border border-slate-100 min-w-[250px] shadow-inner">
              <div className="text-5xl font-black text-red-600 mb-1 leading-none">3</div>
              <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">أرواح تنقذها بدمك</p>
              <Link to="/register" className="mt-6 bg-red-600 text-white px-10 py-4 rounded-xl font-black text-lg hover:bg-slate-950 hover:scale-105 transition-all shadow-glow-red flex items-center gap-2">
                <span>سجل الآن</span> <i className="fa-solid fa-hand-holding-heart"></i>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3">أرقام تخليك <span className="text-red-600">تندهش</span></h2>
            <p className="text-slate-500 max-w-lg mx-auto">حقائق طبية مذهلة عن التبرع بالدم</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[
              { icon: 'fa-clock', color: 'from-red-500 to-rose-600', num: '٢', unit: 'ثانية', desc: 'كل ثانيتين شخص يحتاج دم في مكان ما حول العالم' },
              { icon: 'fa-users', color: 'from-blue-500 to-indigo-600', num: '٣', unit: 'أرواح', desc: 'كل تبرع يمكن أن ينقذ ٣ أشخاص مختلفين' },
              { icon: 'fa-droplet', color: 'from-emerald-500 to-teal-600', num: '٤٥٠', unit: 'مل', desc: 'كمية الدم التي تتبرع بها في كل مرة فقط' },
              { icon: 'fa-calendar', color: 'from-amber-500 to-orange-600', num: '٩٠', unit: 'يوم', desc: 'مدة الانتظار الآمنة بين كل تبرعين متتاليين' },
            ].map(s => (
              <div key={s.num} className="bg-white rounded-[2rem] p-6 text-center shadow-sm border border-slate-100 group hover:shadow-lg hover:border-red-100 transition-all duration-300">
                <div className={`w-14 h-14 bg-gradient-to-br ${s.color} rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-xl group-hover:scale-110 transition-transform`}>
                  <i className={`fa-solid ${s.icon}`}></i>
                </div>
                <div className="text-4xl font-black text-slate-900 mb-1">{s.num}</div>
                <div className="text-sm font-bold text-red-600 mb-2">{s.unit}</div>
                <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link to="/register" className="bg-red-600 text-white font-bold px-10 py-4 rounded-2xl hover:bg-red-700 transition shadow-lg inline-flex items-center gap-2 text-lg">
              <i className="fa-solid fa-heart-pulse"></i> ابدأ رحلتك كمنقذ أرواح
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

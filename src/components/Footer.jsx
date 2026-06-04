import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Logo & About */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-700 rounded-2xl flex items-center justify-center shadow-lg">
                <i className="fa-solid fa-droplet text-white text-xl heartbeat"></i>
              </div>
              <div>
                <p className="text-white font-black text-lg leading-none">بنك الدم المصري</p>
                <p className="text-slate-500 text-xs mt-0.5">دمك يُنقذ حياة</p>
              </div>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed mb-4">
              منصة تربط المتبرعين بالمستشفيات في جميع أنحاء مصر، لإنقاذ الأرواح وتوفير الدم للمحتاجين.
            </p>
            <div className="flex gap-3">
              {[
                { icon: 'fa-facebook-f', color: 'hover:bg-blue-600', href: '#' },
                { icon: 'fa-twitter', color: 'hover:bg-sky-500', href: '#' },
                { icon: 'fa-instagram', color: 'hover:bg-pink-600', href: '#' },
                { icon: 'fa-whatsapp', color: 'hover:bg-emerald-600', href: '#' },
              ].map(s => (
                <a key={s.icon} href={s.href} className={`w-9 h-9 rounded-xl bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white ${s.color} transition`}>
                  <i className={`fa-brands ${s.icon} text-sm`}></i>
                </a>
              ))}
            </div>
          </div>

          {/* Info Links */}
          <div>
            <h3 className="text-white font-black text-sm mb-4 flex items-center gap-2">
              <i className="fa-solid fa-heart-pulse text-red-500 text-xs"></i>
              معلومات التبرع
            </h3>
            <ul className="space-y-2.5">
              {[
                { to: '/terms', label: 'شروط التبرع' },
                { to: '/benefits', label: 'فوائد التبرع' },
                { to: '/risks', label: 'موانع التبرع' },
                { to: '/register', label: 'سجل كمتبرع' },
                { to: '/search', label: 'ابحث عن متبرع' },
              ].map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-slate-500 hover:text-red-400 text-sm transition flex items-center gap-2">
                    <i className="fa-solid fa-chevron-left text-[10px] text-red-600"></i>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-black text-sm mb-4 flex items-center gap-2">
              <i className="fa-solid fa-link text-red-500 text-xs"></i>
              روابط سريعة
            </h3>
            <ul className="space-y-2.5">
              {[
                { to: '/', label: 'الصفحة الرئيسية' },
                { to: '/login', label: 'دخول المتبرع' },
                { to: '/hospital-register', label: 'تسجيل مستشفى' },
                { to: '/patient', label: 'طلب دم كمريض' },
                { to: '/contact', label: 'تواصل معنا' },
              ].map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-slate-500 hover:text-red-400 text-sm transition flex items-center gap-2">
                    <i className="fa-solid fa-chevron-left text-[10px] text-red-600"></i>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-black text-sm mb-4 flex items-center gap-2">
              <i className="fa-solid fa-phone text-red-500 text-xs"></i>
              تواصل معنا
            </h3>
            <ul className="space-y-3">
              {[
                { icon: 'fa-phone', text: '+20 100 123 4567', color: 'text-emerald-400' },
                { icon: 'fa-envelope', text: 'info@bloodbank.eg', color: 'text-blue-400' },
                { icon: 'fa-location-dot', text: 'القاهرة، جمهورية مصر العربية', color: 'text-amber-400' },
                { icon: 'fa-clock', text: 'مفتوح ٢٤ ساعة / ٧ أيام', color: 'text-purple-400' },
              ].map(c => (
                <li key={c.icon} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <i className={`fa-solid ${c.icon} ${c.color} text-xs`}></i>
                  </div>
                  <span className="text-slate-500 text-sm leading-relaxed">{c.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Blood Types Banner */}
        <div className="mt-8 pt-6 border-t border-slate-700/50">
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bt => (
              <span key={bt} className="px-3 py-1 bg-slate-700 text-slate-300 text-xs font-black rounded-full border border-slate-600">
                {bt}
              </span>
            ))}
            <span className="px-3 py-1 bg-amber-900/50 text-amber-400 text-xs font-black rounded-full border border-amber-700/50">
              ⭐ RH Null
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-slate-600 text-xs text-center">
              © {new Date().getFullYear()} بنك الدم المصري — مشروع التخرج. جميع الحقوق محفوظة.
            </p>
            <p className="text-slate-600 text-xs text-center flex items-center gap-1.5">
              <i className="fa-solid fa-heart text-red-600 text-[10px]"></i>
              صُنع بحب لإنقاذ الأرواح المصرية
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

import React from 'react'
import { useToast } from '../context/ToastContext.jsx'

const ICONS = {
  success: { icon: 'fa-circle-check', bg: 'bg-emerald-500', text: 'text-emerald-600', light: 'bg-emerald-50 border-emerald-200' },
  error:   { icon: 'fa-circle-xmark', bg: 'bg-red-500',     text: 'text-red-600',     light: 'bg-red-50 border-red-200'     },
  warning: { icon: 'fa-triangle-exclamation', bg: 'bg-amber-500', text: 'text-amber-600', light: 'bg-amber-50 border-amber-200' },
  info:    { icon: 'fa-circle-info',  bg: 'bg-blue-500',    text: 'text-blue-600',    light: 'bg-blue-50 border-blue-200'   },
}

export default function Toast() {
  const { toasts } = useToast()
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
      {toasts.map(t => {
        const cfg = ICONS[t.type] || ICONS.info
        return (
          <div key={t.id} className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl pointer-events-auto animate__animated animate__fadeInDown animate__faster ${cfg.light}`}>
            <div className={`w-8 h-8 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
              <i className={`fa-solid ${cfg.icon} text-white text-sm`}></i>
            </div>
            <p className={`text-sm font-bold flex-1 ${cfg.text}`}>{t.msg}</p>
          </div>
        )
      })}
    </div>
  )
}

import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getNotifications, markAllRead, clearNotifications } from '../utils/storage.js'

export default function Navbar() {
  const { auth, doLogout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unread, setUnread] = useState(0)
  const notifRef = useRef(null)

  const user = auth?.user
  const role = auth?.role

  useEffect(() => {
    if (role === 'donor' && user?.id) {
      const refresh = () => {
        const all = getNotifications().filter(n => String(n.donorId) === String(user.id))
        setNotifications(all)
        setUnread(all.filter(n => !n.read).length)
      }
      refresh()
      const t = setInterval(refresh, 5000)
      return () => clearInterval(t)
    }
  }, [role, user])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  function handleLogout() {
    doLogout()
    navigate('/')
  }

  function handleMarkAllRead() {
    if (user?.id) { markAllRead(user.id); setUnread(0); setNotifications(prev => prev.map(n => ({ ...n, read: true }))) }
  }

  function handleClearAll() {
    if (user?.id) { clearNotifications(user.id); setNotifications([]); setUnread(0); setNotifOpen(false) }
  }

  const navLinks = [
    { to: '/', label: 'الرئيسية', icon: 'fa-home' },
    { to: '/search', label: 'ابحث عن متبرع', icon: 'fa-magnifying-glass' },
    { to: '/terms', label: 'شروط التبرع', icon: 'fa-file-medical' },
    { to: '/benefits', label: 'فوائد التبرع', icon: 'fa-heart-pulse' },
    { to: '/risks', label: 'موانع التبرع', icon: 'fa-triangle-exclamation' },
    { to: '/contact', label: 'تواصل معنا', icon: 'fa-envelope' },
  ]

  const notifIcon = (type) => {
    if (type === 'success') return 'fa-circle-check text-emerald-500'
    if (type === 'error') return 'fa-circle-xmark text-red-500'
    return 'fa-bell text-blue-500'
  }

  return (
    <nav id="navbar" className="glass sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="site-logo flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-2xl flex items-center justify-center shadow-lg">
              <i className="fa-solid fa-droplet text-white text-lg heartbeat"></i>
            </div>
            <div className="leading-none">
              <p className="text-base font-black text-red-700 leading-none">بنك الدم</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">المصري</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} className={`nav-item ${location.pathname === l.to ? 'bg-red-50 text-red-600 border-red-200' : ''}`}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Auth Section */}
          <div className="flex items-center gap-2">
            {/* Notification Bell - donors only */}
            {role === 'donor' && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => { setNotifOpen(v => !v); if (!notifOpen && user?.id) markAllRead(user.id) }}
                  className="relative w-10 h-10 rounded-xl bg-slate-100 hover:bg-red-50 flex items-center justify-center transition group"
                >
                  <i className={`fa-solid fa-bell text-slate-500 group-hover:text-red-600 transition ${unread > 0 ? 'animate-[wiggle_1s_ease-in-out_infinite]' : ''}`}></i>
                  {unread > 0 && (
                    <span className="absolute -top-1 -left-1 w-5 h-5 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-bounce">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute left-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate__animated animate__fadeIn animate__faster">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-gradient-to-l from-red-50 to-white">
                      <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                        <i className="fa-solid fa-bell text-red-600"></i> الإشعارات
                        {unread > 0 && <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">{unread}</span>}
                      </h3>
                      <div className="flex gap-2">
                        <button onClick={handleMarkAllRead} className="text-[10px] text-slate-500 hover:text-red-600 font-bold transition">قراءة الكل</button>
                        <button onClick={handleClearAll} className="text-[10px] text-slate-500 hover:text-red-600 font-bold transition">مسح الكل</button>
                      </div>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                      {notifications.length === 0 ? (
                        <div className="flex flex-col items-center py-8 gap-2">
                          <i className="fa-regular fa-bell text-3xl text-slate-300"></i>
                          <p className="text-xs text-slate-400">لا توجد إشعارات</p>
                        </div>
                      ) : notifications.slice(0, 15).map(n => (
                        <div key={n.id} className={`flex items-start gap-3 px-4 py-3 ${!n.read ? 'bg-red-50/50' : ''}`}>
                          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                            <i className={`fa-solid ${notifIcon(n.type)} text-sm`}></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-700 leading-relaxed">{n.message}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{n.date} | {n.time}</p>
                          </div>
                          {!n.read && <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5 shrink-0"></div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Not logged in */}
            {!role && (
              <>
                <Link to="/login" className="nav-item hidden sm:flex items-center gap-1.5">
                  <i className="fa-solid fa-right-to-bracket text-xs"></i> دخول
                </Link>
                <Link to="/register" className="bg-red-600 text-white font-bold px-4 py-2 rounded-full text-sm hover:bg-red-700 transition shadow-sm hidden sm:block">
                  سجل الآن
                </Link>
              </>
            )}

            {/* Donor */}
            {role === 'donor' && (
              <>
                <Link to="/user-dashboard" className="nav-item hidden sm:flex items-center gap-1.5">
                  <i className="fa-solid fa-gauge text-xs"></i> لوحة التحكم
                </Link>
                <button onClick={handleLogout} className="nav-item text-red-500 hidden sm:flex items-center gap-1.5 hover:bg-red-50 hover:text-red-700 hover:border-red-200">
                  <i className="fa-solid fa-right-from-bracket text-xs"></i> خروج
                </button>
              </>
            )}

            {/* Hospital */}
            {role === 'hospital' && (
              <>
                <Link to="/hospital-dashboard" className="nav-item hidden sm:flex items-center gap-1.5">
                  <i className="fa-solid fa-hospital text-xs"></i> لوحة التحكم
                </Link>
                <button onClick={handleLogout} className="nav-item text-red-500 hidden sm:flex items-center gap-1.5 hover:bg-red-50">
                  <i className="fa-solid fa-right-from-bracket text-xs"></i> خروج
                </button>
              </>
            )}

            {/* Admin */}
            {role === 'admin' && (
              <>
                <Link to="/admin-dashboard" className="nav-item hidden sm:flex items-center gap-1.5">
                  <i className="fa-solid fa-shield-halved text-xs"></i> لوحة الأدمن
                </Link>
                <button onClick={handleLogout} className="nav-item text-red-500 hidden sm:flex items-center gap-1.5 hover:bg-red-50">
                  <i className="fa-solid fa-right-from-bracket text-xs"></i> خروج
                </button>
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(v => !v)}
              className="lg:hidden w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
            >
              <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'} text-sm`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white/95 backdrop-blur-sm px-4 py-3 space-y-1 animate__animated animate__fadeIn animate__faster">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-red-50 hover:text-red-600 font-bold text-sm text-slate-700 transition">
              <i className={`fa-solid ${l.icon} text-xs text-red-400 w-4`}></i>
              {l.label}
            </Link>
          ))}
          <div className="border-t border-slate-100 pt-2 mt-2 space-y-1">
            {!role && (
              <>
                <Link to="/login" className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-slate-50 font-bold text-sm text-slate-700 transition">
                  <i className="fa-solid fa-right-to-bracket text-xs w-4 text-slate-400"></i> دخول
                </Link>
                <Link to="/register" className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm">
                  <i className="fa-solid fa-heart-pulse text-xs w-4"></i> سجل كمتبرع الآن
                </Link>
              </>
            )}
            {role === 'donor' && (
              <>
                <Link to="/user-dashboard" className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-red-50 font-bold text-sm text-slate-700 transition">
                  <i className="fa-solid fa-gauge text-xs w-4 text-red-400"></i> لوحة التحكم
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-red-50 font-bold text-sm text-red-600 transition">
                  <i className="fa-solid fa-right-from-bracket text-xs w-4"></i> خروج
                </button>
              </>
            )}
            {role === 'hospital' && (
              <>
                <Link to="/hospital-dashboard" className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-blue-50 font-bold text-sm text-slate-700 transition">
                  <i className="fa-solid fa-hospital text-xs w-4 text-blue-400"></i> لوحة التحكم
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-red-50 font-bold text-sm text-red-600 transition">
                  <i className="fa-solid fa-right-from-bracket text-xs w-4"></i> خروج
                </button>
              </>
            )}
            {role === 'admin' && (
              <>
                <Link to="/admin-dashboard" className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-purple-50 font-bold text-sm text-slate-700 transition">
                  <i className="fa-solid fa-shield-halved text-xs w-4 text-purple-400"></i> لوحة الأدمن
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-red-50 font-bold text-sm text-red-600 transition">
                  <i className="fa-solid fa-right-from-bracket text-xs w-4"></i> خروج
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

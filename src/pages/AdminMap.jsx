import React, { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { getDonors, getHospitals } from '../utils/storage.js'

const BLOOD_COLORS = {
  'A+': '#ef4444', 'A-': '#f87171', 'B+': '#3b82f6', 'B-': '#6366f1',
  'AB+': '#a855f7', 'AB-': '#8b5cf6', 'O+': '#10b981', 'O-': '#14b8a6',
  'RH Null': '#f59e0b',
}

const CITY_COORDS = {
  'القاهرة': [30.0444, 31.2357], 'الجيزة': [29.9870, 31.2118],
  'الإسكندرية': [31.2001, 29.9187], 'المنصورة': [31.0364, 31.3807],
  'أسيوط': [27.1809, 31.1837], 'طنطا': [30.7865, 31.0004],
  'الشرقية': [30.7333, 31.7167], 'الغربية': [30.7857, 31.0013],
  'الدقهلية': [31.0167, 31.5667], 'كفر الشيخ': [31.1107, 30.9388],
  'البحيرة': [30.8533, 30.5551], 'سوهاج': [26.5591, 31.6957],
  'قنا': [26.1551, 32.7160], 'الأقصر': [25.6872, 32.6396],
  'أسوان': [24.0889, 32.8998], 'بورسعيد': [31.2565, 32.2841],
  'السويس': [29.9668, 32.5498], 'الفيوم': [29.3084, 30.8428],
  'بني سويف': [28.8938, 31.1142], 'المنيا': [28.0871, 30.7618],
  'قليوبية': [30.3292, 31.2186], 'دمياط': [31.4165, 31.8133],
  'الإسماعيلية': [30.5965, 32.2715],
}

function jitter(coord) {
  return coord + (Math.random() - 0.5) * 0.08
}

function MapAutoFit({ positions }) {
  const map = useMap()
  useEffect(() => {
    if (positions.length > 0) {
      try { map.fitBounds(positions, { padding: [40, 40], maxZoom: 9 }) } catch (e) {}
    }
  }, [positions])
  return null
}

export default function AdminMap() {
  const [donors, setDonors] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [selectedBT, setSelectedBT] = useState('all')
  const [selectedCity, setSelectedCity] = useState('all')

  useEffect(() => {
    setDonors(getDonors())
    setHospitals(getHospitals())
  }, [])

  const bloodTypes = ['all', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'RH Null']
  const cities = ['all', ...Object.keys(CITY_COORDS)]

  const filtered = donors.filter(d => {
    const city = d.governorate || d.city || ''
    const btOk = selectedBT === 'all' || d.bloodType === selectedBT
    const cityOk = selectedCity === 'all' || city === selectedCity
    return btOk && cityOk && CITY_COORDS[city]
  })

  const markers = filtered.map(d => {
    const city = d.governorate || d.city || ''
    const base = CITY_COORDS[city] || [30.0444, 31.2357]
    return { ...d, lat: jitter(base[0]), lng: jitter(base[1]) }
  })

  const positions = markers.map(m => [m.lat, m.lng])

  const btStats = {}
  donors.forEach(d => {
    btStats[d.bloodType] = (btStats[d.bloodType] || 0) + 1
  })

  return (
    <div className="min-h-screen bg-slate-900 text-white" dir="rtl">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <i className="fa-solid fa-map-location-dot text-white"></i>
            </div>
            <div>
              <h2 className="text-lg font-black">خريطة المتبرعين</h2>
              <p className="text-xs text-slate-400">{filtered.length} متبرع على الخريطة</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <select value={selectedBT} onChange={e => setSelectedBT(e.target.value)} className="bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-xl text-sm font-bold outline-none">
              {bloodTypes.map(bt => <option key={bt} value={bt}>{bt === 'all' ? 'جميع الفصائل' : bt}</option>)}
            </select>
            <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)} className="bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-xl text-sm font-bold outline-none">
              {cities.map(c => <option key={c} value={c}>{c === 'all' ? 'جميع المدن' : c}</option>)}
            </select>
            <Link to="/admin-dashboard" className="bg-slate-700 border border-slate-600 text-slate-300 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-600 transition flex items-center gap-2">
              <i className="fa-solid fa-arrow-right"></i> العودة
            </Link>
          </div>
        </div>
      </div>

      {/* Map */}
      <div style={{ height: 'calc(100vh - 120px)', position: 'relative' }}>
        <MapContainer center={[27.0, 30.0]} zoom={6} style={{ height: '100%', width: '100%' }} zoomControl={true}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {positions.length > 0 && <MapAutoFit positions={positions} />}
          {markers.map((d, i) => (
            <CircleMarker
              key={i}
              center={[d.lat, d.lng]}
              radius={8}
              fillColor={BLOOD_COLORS[d.bloodType] || '#ef4444'}
              color="#fff"
              weight={2}
              fillOpacity={0.85}
            >
              <Popup>
                <div dir="rtl" className="text-right min-w-[150px]">
                  <div className="font-black text-base mb-1">{d.name || d.fullName}</div>
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="font-bold text-red-600">{d.bloodType}</span>
                    <span className="text-slate-400">|</span>
                    <span className="text-slate-600 text-sm">{d.governorate || d.city}</span>
                  </div>
                  <div className="text-xs text-slate-500">{d.phone}</div>
                  <div className="mt-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${d.adminStatus === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {d.adminStatus === 'approved' ? 'معتمد' : 'قيد المراجعة'}
                    </span>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div className="absolute top-4 left-4 z-[1000] bg-slate-900/95 backdrop-blur-sm rounded-2xl p-4 border border-slate-700 shadow-2xl max-h-80 overflow-y-auto">
          <h4 className="font-black text-white text-sm mb-3 flex items-center gap-2">
            <i className="fa-solid fa-circle-dot text-red-400"></i> دليل الألوان
          </h4>
          <div className="space-y-2">
            {Object.entries(BLOOD_COLORS).map(([bt, color]) => (
              <div key={bt} className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-white/30 flex-shrink-0" style={{ backgroundColor: color }}></div>
                <span className="text-white text-xs font-bold">{bt}</span>
                <span className="text-slate-400 text-xs">({btStats[bt] || 0})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats overlay */}
        <div className="absolute bottom-4 right-4 z-[1000] bg-slate-900/95 backdrop-blur-sm rounded-2xl p-4 border border-slate-700 shadow-2xl">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-black text-red-400">{donors.length}</p>
              <p className="text-[10px] text-slate-400">إجمالي المتبرعين</p>
            </div>
            <div>
              <p className="text-2xl font-black text-emerald-400">{donors.filter(d => d.adminStatus === 'approved').length}</p>
              <p className="text-[10px] text-slate-400">معتمدون</p>
            </div>
            <div>
              <p className="text-2xl font-black text-blue-400">{hospitals.length}</p>
              <p className="text-[10px] text-slate-400">مستشفى</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

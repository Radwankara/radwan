export const APP_VERSION = '4.1'

export function initVersionCheck() {
  const storedVersion = localStorage.getItem('bloodBank_version')
  if (storedVersion !== APP_VERSION) {
    const keysToReset = [
      'bloodBank_donors', 'bloodBank_hospitals', 'bloodBank_pendingHospitals',
      'bloodBank_inventory', 'bloodBank_emergencyRequests', 'bloodBank_waitingList',
      'bloodBank_appointments', 'bloodBank_bloodRequests', 'bloodBank_patients',
      'bloodBank_contactMessages', 'bloodBank_activityLog', 'bloodBank_donorQuestionnaires',
      'bloodBank_auth', 'bloodBank_hasVisited'
    ]
    keysToReset.forEach(key => localStorage.removeItem(key))
    localStorage.setItem('bloodBank_version', APP_VERSION)
  }
}

export const DATA_KEYS = {
  donors: 'bloodBank_donors',
  hospitals: 'bloodBank_hospitals',
  pendingHospitals: 'bloodBank_pendingHospitals',
  inventory: 'bloodBank_inventory',
  emergencyRequests: 'bloodBank_emergencyRequests',
  waitingList: 'bloodBank_waitingList',
  appointments: 'bloodBank_appointments',
  bloodRequests: 'bloodBank_bloodRequests',
  patients: 'bloodBank_patients',
  contactMessages: 'bloodBank_contactMessages',
  adminLoggedIn: 'isAdminLoggedIn',
  activityLog: 'bloodBank_activityLog',
  donorQuestionnaires: 'bloodBank_donorQuestionnaires',
  notifications: 'bloodBank_notifications'
}

export const AUTH_KEY = 'bloodBank_auth'

export function getData(key, defaultVal = []) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : defaultVal
  } catch { return defaultVal }
}
export function setData(key, val) { localStorage.setItem(key, JSON.stringify(val)) }

export function getAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY)) || null } catch { return null }
}
export function setAuth(data) { localStorage.setItem(AUTH_KEY, JSON.stringify(data)) }
export function clearAuth() {
  localStorage.removeItem(AUTH_KEY)
  sessionStorage.removeItem('isAdminLoggedIn')
}
export function login(role, userData) {
  const authObj = { role, user: userData, loginTime: Date.now() }
  setAuth(authObj)
  if (userData && userData.email) {
    localStorage.setItem('_bb_lastEmail', userData.email)
    localStorage.setItem('_bb_lastAuth', JSON.stringify(authObj))
  }
}
export function logout() {
  clearAuth()
}
export function getCurrentUser() { const auth = getAuth(); return auth ? auth.user : null }
export function getCurrentRole() { const auth = getAuth(); return auth ? auth.role : null }
export function isLoggedIn() { return !!getAuth() }
export function isAdminLoggedIn() {
  const auth = getAuth()
  return auth && auth.role === 'admin'
}

export function getNotifications() { return getData(DATA_KEYS.notifications) }
export function addDonorNotification(donorId, message, type) {
  if (!donorId) return
  const notifs = getNotifications()
  notifs.unshift({
    id: Date.now(), donorId: String(donorId), message,
    type: type || 'info', read: false, timestamp: Date.now(),
    time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    date: new Date().toLocaleDateString('ar-EG')
  })
  setData(DATA_KEYS.notifications, notifs.slice(0, 50))
}
export function getUnreadCount(donorId) {
  return getNotifications().filter(n => n.donorId === String(donorId) && !n.read).length
}
export function markAllRead(donorId) {
  const notifs = getNotifications().map(n => n.donorId === String(donorId) ? { ...n, read: true } : n)
  setData(DATA_KEYS.notifications, notifs)
}
export function clearNotifications(donorId) {
  const notifs = getNotifications().filter(n => n.donorId !== String(donorId))
  setData(DATA_KEYS.notifications, notifs)
}
export function getDonorNotifications(emailOrId) {
  return getNotifications().filter(n => n.donorId === String(emailOrId))
}
export function markAllNotificationsRead(emailOrId) { markAllRead(emailOrId) }
export function saveBloodRequest(req) { addBloodRequest(req) }
export function getBloodInventory() { return getInventory() }
export function setBloodInventory(inv) { setInventory(inv) }

export function getActivityLog() { return getData(DATA_KEYS.activityLog) }
export function logActivity(type, description, icon, colorClass) {
  try {
    const log = getActivityLog()
    log.unshift({
      id: Date.now(), type, description,
      icon: icon || 'fa-bell',
      colorClass: colorClass || 'bg-slate-500',
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('ar-EG'),
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    })
    setData(DATA_KEYS.activityLog, log.slice(0, 100))
  } catch(e) {}
}

export function getDonors() { return getData(DATA_KEYS.donors) }
export function saveDonor(donor) {
  const donors = getDonors()
  const existIdx = donors.findIndex(d => d.email === donor.email)
  if (existIdx !== -1) {
    const existing = donors[existIdx]
    donors[existIdx] = { ...existing, ...donor, id: existing.id, adminStatus: existing.adminStatus, registeredAt: existing.registeredAt }
    setData(DATA_KEYS.donors, donors)
    logActivity('donor', `تحديث بيانات متبرع: ${donor.fullName} (${donor.bloodType})`, 'fa-user-pen', 'bg-blue-500')
  } else {
    donor.id = donor.id || Date.now()
    donor.adminStatus = donor.adminStatus || 'pending'
    donor.registeredAt = donor.registeredAt || Date.now()
    donors.push(donor)
    setData(DATA_KEYS.donors, donors)
    const loc = donor.governorate || donor.city || ''
    logActivity('donor', `تسجيل متبرع جديد: ${donor.fullName} (${donor.bloodType})${loc ? ' — ' + loc : ''}`, 'fa-heart-pulse', 'bg-emerald-500')
  }
}

export function getHospitals() { return getData(DATA_KEYS.hospitals) }
export function saveHospital(hospital) {
  const hospitals = getHospitals()
  hospital.id = hospital.id || Date.now()
  hospitals.push(hospital)
  setData(DATA_KEYS.hospitals, hospitals)
}
export function deleteHospital(id) {
  const hospitals = getHospitals().filter(h => String(h.id) !== String(id))
  setData(DATA_KEYS.hospitals, hospitals)
}

export function getPendingHospitals() { return getData(DATA_KEYS.pendingHospitals) }
export function savePendingHospital(hospital) {
  const pending = getPendingHospitals()
  hospital.id = hospital.id || Date.now()
  hospital.status = 'pending'
  hospital.date = new Date().toLocaleDateString('ar-EG')
  pending.push(hospital)
  setData(DATA_KEYS.pendingHospitals, pending)
  logActivity('hospital', `طلب تسجيل مستشفى جديد: ${hospital.name}`, 'fa-hospital', 'bg-amber-500')
}
export function approveHospital(id) {
  const pending = getPendingHospitals()
  const idx = pending.findIndex(h => h.id === id)
  if (idx === -1) return null
  const hospital = { ...pending[idx], status: 'approved' }
  pending.splice(idx, 1)
  setData(DATA_KEYS.pendingHospitals, pending)
  saveHospital(hospital)
  return hospital
}
export function rejectHospital(id) {
  const pending = getPendingHospitals()
  const idx = pending.findIndex(h => h.id === id)
  if (idx === -1) return false
  pending.splice(idx, 1)
  setData(DATA_KEYS.pendingHospitals, pending)
  return true
}

export function getInventory() { return getData(DATA_KEYS.inventory, {}) }
export function setInventory(inv) { setData(DATA_KEYS.inventory, inv) }
export function updateHospitalInventory(hospitalId, bloodType, quantity) {
  const inv = getInventory()
  if (!inv[hospitalId]) inv[hospitalId] = {}
  inv[hospitalId][bloodType] = Math.max(0, parseInt(quantity) || 0)
  setInventory(inv)
}
export function getHospitalInventory(hospitalId) {
  const inv = getInventory()
  const defaults = { 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0 }
  return { ...defaults, ...(inv[hospitalId] || {}) }
}
export function getBloodTypesForHospital(hospitalId) {
  const baseTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  const hospital = getHospitals().find(h => String(h.id) === String(hospitalId))
  const isCairo = hospital && hospital.location && hospital.location.includes('القاهرة')
  if (isCairo) return [...baseTypes, 'RH Null']
  return baseTypes
}
export function isHospitalInCairo(hospitalId) {
  const hospital = getHospitals().find(h => String(h.id) === String(hospitalId))
  return !!(hospital && hospital.location && hospital.location.includes('القاهرة'))
}

export function getEmergencyRequests() { return getData(DATA_KEYS.emergencyRequests) }
export function addEmergencyRequest(req) {
  const reqs = getEmergencyRequests()
  req.id = req.id || Date.now()
  req.date = new Date().toLocaleDateString('ar-EG')
  req.status = 'pending_admin'
  reqs.push(req)
  setData(DATA_KEYS.emergencyRequests, reqs)
}

export function getWaitingList() { return getData(DATA_KEYS.waitingList) }
export function addToWaitingList(patient) {
  const list = getWaitingList()
  patient.id = patient.id || Date.now()
  patient.date = new Date().toLocaleDateString('ar-EG')
  list.push(patient)
  setData(DATA_KEYS.waitingList, list)
}
export function archiveWaitingItem(id) {
  const list = getWaitingList()
  const item = list.find(w => w.id === id || String(w.id) === String(id))
  if (item) { item.status = 'archived'; setData(DATA_KEYS.waitingList, list) }
}

export function getAppointments() { return getData(DATA_KEYS.appointments) }

export function getBloodRequests() { return getData(DATA_KEYS.bloodRequests) }
export function addBloodRequest(req) {
  const reqs = getBloodRequests()
  req.id = req.id || Date.now()
  req.date = new Date().toLocaleDateString('ar-EG')
  req.status = 'pending'
  reqs.push(req)
  setData(DATA_KEYS.bloodRequests, reqs)
  logActivity('bloodRequest', `طلب دم جديد من: ${req.requesterName || 'مجهول'} (${req.bloodType})`, 'fa-droplet', 'bg-red-500')
}
export function getHospitalBloodRequests(hospitalId) {
  return getBloodRequests().filter(r => String(r.hospitalId) === String(hospitalId))
}
export function updateBloodRequestStatus(id, status, appointmentDate, approvedBy) {
  const reqs = getBloodRequests()
  const req = reqs.find(r => r.id === id)
  if (req) {
    req.status = status
    if (appointmentDate) req.appointmentDate = appointmentDate
    if (approvedBy) req.approvedBy = approvedBy
    if (status === 'approved') {
      req.approvedAt = Date.now()
      if (req.hospitalId && req.bloodType) {
        const inv = getInventory()
        if (!inv[req.hospitalId]) inv[req.hospitalId] = {}
        const qty = parseInt(req.quantity) || 1
        inv[req.hospitalId][req.bloodType] = (inv[req.hospitalId][req.bloodType] || 0) + qty
        setInventory(inv)
      }
    }
    setData(DATA_KEYS.bloodRequests, reqs)
    if (req.requesterId) {
      if (status === 'approved') {
        const apptText = appointmentDate ? ` — الموعد: ${appointmentDate}` : ''
        addDonorNotification(req.requesterId, `تمت الموافقة على طلب التبرع بفصيلة ${req.bloodType}${apptText}`, 'success')
        const updated = getBloodRequests().map(r => {
          if (String(r.requesterId) === String(req.requesterId) && r.id !== id && r.status === 'pending') {
            return { ...r, status: 'cancelled_approved_elsewhere' }
          }
          return r
        })
        setData(DATA_KEYS.bloodRequests, updated)
      } else if (status === 'rejected') {
        addDonorNotification(req.requesterId, `تم رفض طلب التبرع بفصيلة ${req.bloodType}`, 'error')
      }
    }
  }
}

export function getPatients() { return getData(DATA_KEYS.patients) }
export function savePatient(patient) {
  const patients = getPatients()
  patient.id = patient.id || Date.now()
  patient.date = new Date().toLocaleDateString('ar-EG')
  patient.status = 'pending'
  patients.push(patient)
  setData(DATA_KEYS.patients, patients)
  const hosp = patient.targetHospitalName ? ' — ' + patient.targetHospitalName : ''
  logActivity('patient', `طلب دم من مريض: ${patient.fullName} (${patient.bloodType})${hosp}`, 'fa-bed-pulse', 'bg-purple-500')
  return patient.id
}
export function getPatientsByHospital(hospitalId) {
  return getPatients().filter(p => String(p.targetHospitalId) === String(hospitalId))
}
export function updatePatientStatus(id, status, appointmentDate) {
  const patients = getPatients()
  const p = patients.find(pt => pt.id === id)
  if (p) {
    p.status = status
    if (appointmentDate) p.appointmentDate = appointmentDate
    if (status === 'approved') p.approvedAt = Date.now()
    setData(DATA_KEYS.patients, patients)
    if (p.requesterId) {
      if (status === 'approved') {
        const apptText = appointmentDate ? ` — الموعد: ${appointmentDate}` : ''
        addDonorNotification(p.requesterId, `تمت الموافقة على طلب الدم للمريض ${p.fullName} (${p.bloodType})${apptText}`, 'success')
      } else if (status === 'rejected') {
        addDonorNotification(p.requesterId, `تم رفض طلب الدم للمريض ${p.fullName} (${p.bloodType})`, 'error')
      }
    }
  }
}

export function getContactMessages() { return getData(DATA_KEYS.contactMessages) }
export function saveContactMessage(msg) {
  const msgs = getContactMessages()
  msg.id = msg.id || Date.now()
  msg.date = new Date().toLocaleDateString('ar-EG')
  msgs.push(msg)
  setData(DATA_KEYS.contactMessages, msgs)
}

export function getDonorQuestionnaires() { return getData(DATA_KEYS.donorQuestionnaires) }
export function saveDonorQuestionnaire(q) {
  const qs = getDonorQuestionnaires()
  q.id = q.id || Date.now()
  q.date = new Date().toLocaleDateString('ar-EG')
  q.status = 'pending'
  qs.push(q)
  setData(DATA_KEYS.donorQuestionnaires, qs)
  logActivity('questionnaire', `استمارة تبرع جديدة من: ${q.donorName} (${q.donorBloodType})`, 'fa-clipboard-list', 'bg-blue-500')
}
export function getHospitalQuestionnaires(hospitalId) {
  return getDonorQuestionnaires().filter(q => String(q.hospitalId) === String(hospitalId))
}
export function updateQuestionnaireStatus(id, status, appointmentDate) {
  const qs = getDonorQuestionnaires()
  const q = qs.find(x => x.id === id)
  if (q) {
    q.status = status
    if (appointmentDate) q.appointmentDate = appointmentDate
    if (status === 'approved') {
      q.approvedAt = Date.now()
      if (q.hospitalId && q.donorBloodType) {
        const inv = getInventory()
        if (!inv[q.hospitalId]) inv[q.hospitalId] = {}
        inv[q.hospitalId][q.donorBloodType] = (inv[q.hospitalId][q.donorBloodType] || 0) + 1
        setInventory(inv)
      }
    }
    setData(DATA_KEYS.donorQuestionnaires, qs)
    if (q.donorId) {
      if (status === 'approved') {
        const apptText = appointmentDate ? ` — الموعد: ${appointmentDate}` : ''
        addDonorNotification(q.donorId, `تمت الموافقة على استمارة التبرع (${q.donorBloodType})${apptText}`, 'success')
      } else if (status === 'rejected') {
        addDonorNotification(q.donorId, `تم رفض استمارة التبرع (${q.donorBloodType})`, 'error')
      }
    }
  }
}

export function approveDonor(id) {
  const donors = getDonors()
  const d = donors.find(x => String(x.id) === String(id))
  if (d) {
    d.adminStatus = 'approved'
    setData(DATA_KEYS.donors, donors)
    logActivity('blood_approved', `تمت الموافقة على متبرع: ${d.fullName} (${d.bloodType})`, 'fa-circle-check', 'bg-emerald-600')
    addDonorNotification(d.id, `تمت الموافقة على حسابك كمتبرع بفصيلة ${d.bloodType}`, 'success')
  }
}
export function rejectDonor(id) {
  const donors = getDonors().filter(d => String(d.id) !== String(id))
  setData(DATA_KEYS.donors, donors)
}

export function seedDemoData() {
  if (getHospitals().length === 0) {
    const hospitals = [
      { id: 1001, name: 'مستشفى القصر العيني', license: 'QA-2024-001', contactPerson: 'د. أحمد منصور', phone: '01001234567', email: 'qasr@bloodbank.eg', location: 'القاهرة — الجيزة', password: 'hospital123', status: 'approved' },
      { id: 1002, name: 'مستشفى المعهد القومي للقلب', license: 'NHI-2024-002', contactPerson: 'د. سمية الغزالي', phone: '01112345678', email: 'heart@bloodbank.eg', location: 'القاهرة — أبو الريش', password: 'hospital123', status: 'approved' },
      { id: 1003, name: 'مستشفى الإسكندرية العام', license: 'ALX-2024-003', contactPerson: 'د. محمود السيد', phone: '01223456789', email: 'alex@bloodbank.eg', location: 'الإسكندرية — المنتزه', password: 'hospital123', status: 'approved' },
      { id: 1004, name: 'مستشفى المنصورة الجامعي', license: 'MAN-2024-004', contactPerson: 'د. هبة رمضان', phone: '01334567890', email: 'mans@bloodbank.eg', location: 'المنصورة — الدقهلية', password: 'hospital123', status: 'approved' },
      { id: 1005, name: 'مستشفى أسيوط الجامعي', license: 'ASY-2024-005', contactPerson: 'د. سامي عبد الله', phone: '01445678901', email: 'assiut@bloodbank.eg', location: 'أسيوط', password: 'hospital123', status: 'approved' },
      { id: 1006, name: 'مستشفى طنطا الجامعي', license: 'TAN-2024-006', contactPerson: 'د. نادية حلمي', phone: '01556789012', email: 'tanta@bloodbank.eg', location: 'طنطا — الغربية', password: 'hospital123', status: 'approved' },
    ]
    setData(DATA_KEYS.hospitals, hospitals)
    const inv = {
      1001: { 'A+': 5, 'A-': 2, 'B+': 8, 'B-': 1, 'AB+': 3, 'AB-': 0, 'O+': 12, 'O-': 4, 'RH Null': 1 },
      1002: { 'A+': 3, 'A-': 0, 'B+': 6, 'B-': 2, 'AB+': 1, 'AB-': 0, 'O+': 9, 'O-': 2, 'RH Null': 2 },
      1003: { 'A+': 7, 'A-': 3, 'B+': 4, 'B-': 1, 'AB+': 2, 'AB-': 1, 'O+': 11, 'O-': 3 },
      1004: { 'A+': 4, 'A-': 1, 'B+': 5, 'B-': 0, 'AB+': 2, 'AB-': 0, 'O+': 8, 'O-': 2 },
      1005: { 'A+': 6, 'A-': 2, 'B+': 7, 'B-': 1, 'AB+': 3, 'AB-': 1, 'O+': 10, 'O-': 3 },
      1006: { 'A+': 5, 'A-': 1, 'B+': 4, 'B-': 2, 'AB+': 2, 'AB-': 0, 'O+': 7, 'O-': 1 },
    }
    setInventory(inv)
  }

  if (getDonors().length === 0) {
    const now = Date.now()
    const donors = [
      { id: 2001, fullName: 'محمد علي إبراهيم', email: 'mohamed@demo.com', password: 'demo123', phone: '01001111111', bloodType: 'O+', governorate: 'القاهرة', city: 'القاهرة', hospitalId: 1001, adminStatus: 'approved', gender: 'male', registeredAt: now - 15*86400000 },
      { id: 2002, fullName: 'فاطمة حسن سالم', email: 'fatma@demo.com', password: 'demo123', phone: '01112222222', bloodType: 'A+', governorate: 'الجيزة', city: 'الجيزة', hospitalId: 1001, adminStatus: 'approved', gender: 'female', registeredAt: now - 12*86400000 },
      { id: 2003, fullName: 'أحمد سعيد النجار', email: 'ahmed@demo.com', password: 'demo123', phone: '01223333333', bloodType: 'B+', governorate: 'الإسكندرية', city: 'الإسكندرية', hospitalId: 1003, adminStatus: 'approved', gender: 'male', registeredAt: now - 10*86400000 },
      { id: 2004, fullName: 'نور الهدى عبد الرحمن', email: 'nour@demo.com', password: 'demo123', phone: '01334444444', bloodType: 'AB-', governorate: 'المنصورة', city: 'المنصورة', hospitalId: 1004, adminStatus: 'pending', gender: 'female', registeredAt: now - 2*86400000 },
      { id: 2005, fullName: 'عمر خالد فؤاد', email: 'omar@demo.com', password: 'demo123', phone: '01005555555', bloodType: 'O-', governorate: 'القاهرة', city: 'القاهرة', hospitalId: 1002, adminStatus: 'approved', gender: 'male', registeredAt: now - 8*86400000 },
      { id: 2006, fullName: 'ريم محمود طه', email: 'reem@demo.com', password: 'demo123', phone: '01116666666', bloodType: 'RH Null', governorate: 'القاهرة', city: 'القاهرة', hospitalId: 1001, adminStatus: 'approved', gender: 'female', registeredAt: now - 20*86400000 },
      { id: 2007, fullName: 'كريم مصطفى جلال', email: 'karim@demo.com', password: 'demo123', phone: '01227777777', bloodType: 'A-', governorate: 'الإسكندرية', city: 'الإسكندرية', hospitalId: 1003, adminStatus: 'approved', gender: 'male', registeredAt: now - 5*86400000 },
      { id: 2008, fullName: 'سلمى يوسف السيد', email: 'salma@demo.com', password: 'demo123', phone: '01338888888', bloodType: 'B-', governorate: 'الغربية', city: 'طنطا', hospitalId: 1006, adminStatus: 'approved', gender: 'female', registeredAt: now - 7*86400000 },
      { id: 2009, fullName: 'حسام الدين عمران', email: 'hossam@demo.com', password: 'demo123', phone: '01449999999', bloodType: 'AB+', governorate: 'أسيوط', city: 'أسيوط', hospitalId: 1005, adminStatus: 'approved', gender: 'male', registeredAt: now - 3*86400000 },
      { id: 2010, fullName: 'مريم عصام حسني', email: 'mariam@demo.com', password: 'demo123', phone: '01550000000', bloodType: 'O+', governorate: 'القاهرة', city: 'القاهرة', hospitalId: 1001, adminStatus: 'approved', gender: 'female', registeredAt: now - 1*86400000 },
      { id: 2011, fullName: 'طارق أسامة منصور', email: 'tarek@demo.com', password: 'demo123', phone: '01661111111', bloodType: 'B+', governorate: 'الدقهلية', city: 'المنصورة', hospitalId: 1004, adminStatus: 'approved', gender: 'male', registeredAt: now - 6*86400000 },
      { id: 2012, fullName: 'دينا حمدي عوض', email: 'dina@demo.com', password: 'demo123', phone: '01772222222', bloodType: 'A+', governorate: 'الجيزة', city: 'الجيزة', hospitalId: 1001, adminStatus: 'pending', gender: 'female', registeredAt: now - 3600000 },
      { id: 2013, fullName: 'ياسين رضا عبدالعال', email: 'yassin@demo.com', password: 'demo123', phone: '01883333333', bloodType: 'O-', governorate: 'الإسكندرية', city: 'الإسكندرية', hospitalId: 1003, adminStatus: 'approved', gender: 'male', registeredAt: now - 4*86400000 },
      { id: 2014, fullName: 'رنا إبراهيم حجازي', email: 'rana@demo.com', password: 'demo123', phone: '01994444444', bloodType: 'AB+', governorate: 'أسيوط', city: 'أسيوط', hospitalId: 1005, adminStatus: 'approved', gender: 'female', registeredAt: now - 9*86400000 },
      { id: 2015, fullName: 'عبدالرحمن نبيل قاسم', email: 'abdel@demo.com', password: 'demo123', phone: '01105555555', bloodType: 'O+', governorate: 'الغربية', city: 'طنطا', hospitalId: 1006, adminStatus: 'approved', gender: 'male', registeredAt: now - 11*86400000 },
    ]
    setData(DATA_KEYS.donors, donors)
  }

  if (getBloodRequests().length === 0) {
    const now = Date.now()
    const reqs = [
      { id: 3001, requesterId: 2001, requesterName: 'محمد علي إبراهيم', requesterPhone: '01001111111', requesterEmail: 'mohamed@demo.com', bloodType: 'O+', quantity: 2, hospitalId: 1001, hospitalName: 'مستشفى القصر العيني', date: '١٥/٥/٢٠٢٦', status: 'approved', appointmentDate: '٢٠/٥/٢٠٢٦ | 09:00 (صباحي)', approvedBy: 'hospital', approvedAt: now - 3*3600000, seenByDonor: true },
      { id: 3002, requesterId: 2002, requesterName: 'فاطمة حسن سالم', requesterPhone: '01112222222', requesterEmail: 'fatma@demo.com', bloodType: 'A+', quantity: 1, hospitalId: 1001, hospitalName: 'مستشفى القصر العيني', date: '١٦/٥/٢٠٢٦', status: 'pending' },
      { id: 3003, requesterId: 2003, requesterName: 'أحمد سعيد النجار', requesterPhone: '01223333333', requesterEmail: 'ahmed@demo.com', bloodType: 'B+', quantity: 3, hospitalId: 1003, hospitalName: 'مستشفى الإسكندرية العام', date: '١٦/٥/٢٠٢٦', status: 'pending' },
      { id: 3004, requesterId: 2005, requesterName: 'عمر خالد فؤاد', requesterPhone: '01005555555', requesterEmail: 'omar@demo.com', bloodType: 'O-', quantity: 2, hospitalId: 1002, hospitalName: 'مستشفى المعهد القومي للقلب', date: '١٧/٥/٢٠٢٦', status: 'rejected' },
      { id: 3005, requesterId: 2007, requesterName: 'كريم مصطفى جلال', requesterPhone: '01227777777', requesterEmail: 'karim@demo.com', bloodType: 'A-', quantity: 2, hospitalId: 1003, hospitalName: 'مستشفى الإسكندرية العام', date: '١٧/٥/٢٠٢٦', status: 'approved', appointmentDate: '٢١/٥/٢٠٢٦ | 10:00 (صباحي)', approvedBy: 'hospital', approvedAt: now - 6*3600000 },
      { id: 3006, requesterId: 2008, requesterName: 'سلمى يوسف السيد', requesterPhone: '01338888888', requesterEmail: 'salma@demo.com', bloodType: 'B-', quantity: 1, hospitalId: 1006, hospitalName: 'مستشفى طنطا الجامعي', date: '١٧/٥/٢٠٢٦', status: 'pending' },
      { id: 3007, requesterId: 2009, requesterName: 'حسام الدين عمران', requesterPhone: '01449999999', requesterEmail: 'hossam@demo.com', bloodType: 'AB+', quantity: 2, hospitalId: 1005, hospitalName: 'مستشفى أسيوط الجامعي', date: '١٧/٥/٢٠٢٦', status: 'approved', appointmentDate: '٢٢/٥/٢٠٢٦ | 08:00 (صباحي)', approvedBy: 'hospital', approvedAt: now - 24*3600000 },
      { id: 3008, requesterId: 2010, requesterName: 'مريم عصام حسني', requesterPhone: '01550000000', requesterEmail: 'mariam@demo.com', bloodType: 'O+', quantity: 1, hospitalId: 1001, hospitalName: 'مستشفى القصر العيني', date: '١٧/٥/٢٠٢٦', status: 'pending' },
      { id: 3009, requesterId: 2006, requesterName: 'ريم محمود طه', requesterPhone: '01116666666', requesterEmail: 'reem@demo.com', bloodType: 'RH Null', quantity: 1, hospitalId: 1001, hospitalName: 'مستشفى القصر العيني', date: '١٨/٥/٢٠٢٦', status: 'approved', appointmentDate: '٢٣/٥/٢٠٢٦ | 10:00 (صباحي)', approvedBy: 'hospital', approvedAt: now - 2*3600000 },
      { id: 3010, requesterId: 2012, requesterName: 'دينا حمدي عوض', requesterPhone: '01772222222', requesterEmail: 'dina@demo.com', bloodType: 'A+', quantity: 2, hospitalId: 1002, hospitalName: 'مستشفى المعهد القومي للقلب', date: '١٨/٥/٢٠٢٦', status: 'pending' },
      { id: 3011, requesterId: 2015, requesterName: 'عبدالرحمن نبيل قاسم', requesterPhone: '01105555555', requesterEmail: 'abdel@demo.com', bloodType: 'O+', quantity: 3, hospitalId: 1002, hospitalName: 'مستشفى المعهد القومي للقلب', date: '١٧/٥/٢٠٢٦', status: 'approved', appointmentDate: '٢٢/٥/٢٠٢٦ | 11:00 (صباحي)', approvedBy: 'hospital', approvedAt: now - 5*3600000 },
      { id: 3012, requesterId: 2013, requesterName: 'ياسين رضا عبدالعال', requesterPhone: '01883333333', requesterEmail: 'yassin@demo.com', bloodType: 'O-', quantity: 2, hospitalId: 1003, hospitalName: 'مستشفى الإسكندرية العام', date: '١٨/٥/٢٠٢٦', status: 'pending' },
      { id: 3013, requesterId: 2004, requesterName: 'نور الهدى عبد الرحمن', requesterPhone: '01334444444', requesterEmail: 'nour@demo.com', bloodType: 'AB-', quantity: 1, hospitalId: 1004, hospitalName: 'مستشفى المنصورة الجامعي', date: '١٦/٥/٢٠٢٦', status: 'pending' },
      { id: 3014, requesterId: 2011, requesterName: 'طارق أسامة منصور', requesterPhone: '01661111111', requesterEmail: 'tarek@demo.com', bloodType: 'B+', quantity: 2, hospitalId: 1004, hospitalName: 'مستشفى المنصورة الجامعي', date: '١٧/٥/٢٠٢٦', status: 'approved', appointmentDate: '٢٢/٥/٢٠٢٦ | 09:30 (صباحي)', approvedBy: 'hospital', approvedAt: now - 12*3600000 },
      { id: 3015, requesterId: 2004, requesterName: 'نور الهدى عبد الرحمن', requesterPhone: '01334444444', requesterEmail: 'nour@demo.com', bloodType: 'AB-', quantity: 2, hospitalId: 1004, hospitalName: 'مستشفى المنصورة الجامعي', date: '١٨/٥/٢٠٢٦', status: 'pending' },
      { id: 3016, requesterId: 2014, requesterName: 'رنا إبراهيم حجازي', requesterPhone: '01994444444', requesterEmail: 'rana@demo.com', bloodType: 'AB+', quantity: 3, hospitalId: 1005, hospitalName: 'مستشفى أسيوط الجامعي', date: '١٦/٥/٢٠٢٦', status: 'pending' },
      { id: 3017, requesterId: 2009, requesterName: 'حسام الدين عمران', requesterPhone: '01449999999', requesterEmail: 'hossam@demo.com', bloodType: 'AB+', quantity: 1, hospitalId: 1005, hospitalName: 'مستشفى أسيوط الجامعي', date: '١٨/٥/٢٠٢٦', status: 'pending' },
      { id: 3018, requesterId: 2015, requesterName: 'عبدالرحمن نبيل قاسم', requesterPhone: '01105555555', requesterEmail: 'abdel@demo.com', bloodType: 'O+', quantity: 2, hospitalId: 1006, hospitalName: 'مستشفى طنطا الجامعي', date: '١٦/٥/٢٠٢٦', status: 'approved', appointmentDate: '٢١/٥/٢٠٢٦ | 09:00 (صباحي)', approvedBy: 'hospital', approvedAt: now - 18*3600000 },
      { id: 3019, requesterId: 2008, requesterName: 'سلمى يوسف السيد', requesterPhone: '01338888888', requesterEmail: 'salma@demo.com', bloodType: 'B-', quantity: 2, hospitalId: 1006, hospitalName: 'مستشفى طنطا الجامعي', date: '١٨/٥/٢٠٢٦', status: 'pending' },
    ]
    setData(DATA_KEYS.bloodRequests, reqs)
  }

  if (getPatients().length === 0) {
    const now = Date.now()
    const patients = [
      { id: 4001, fullName: 'سارة محمد أبو العلا', phone: '01009876543', requesterEmail: 'sara@demo.com', bloodType: 'A+', quantity: 2, medicalCondition: 'حادث سيارة — نزيف داخلي حاد', targetHospitalId: 1001, targetHospitalName: 'مستشفى القصر العيني', nationalId: '29901011234567', date: '١٥/٥/٢٠٢٦', status: 'approved', approvedAt: now - 5*3600000, appointmentDate: '٢٠/٥/٢٠٢٦ | 10:00 (صباحي)' },
      { id: 4002, fullName: 'يوسف إبراهيم شوقي', phone: '01198765432', requesterEmail: 'yousef@demo.com', bloodType: 'B-', quantity: 3, medicalCondition: 'جراحة مفتوحة في القلب', targetHospitalId: 1002, targetHospitalName: 'مستشفى المعهد القومي للقلب', nationalId: '29801011234570', date: '١٦/٥/٢٠٢٦', status: 'pending' },
      { id: 4003, fullName: 'منى صلاح الدين', phone: '01287654321', requesterEmail: 'mona@demo.com', bloodType: 'O+', quantity: 4, medicalCondition: 'فقر دم حاد — تلاسيميا', targetHospitalId: 1003, targetHospitalName: 'مستشفى الإسكندرية العام', nationalId: '30201011234572', date: '١٧/٥/٢٠٢٦', status: 'pending' },
      { id: 4004, fullName: 'ماجدة رفعت خليل', phone: '01376543210', requesterEmail: 'magda@demo.com', bloodType: 'AB+', quantity: 2, medicalCondition: 'عملية ولادة قيصرية طارئة', targetHospitalId: 1004, targetHospitalName: 'مستشفى المنصورة الجامعي', nationalId: '29501011234574', date: '١٦/٥/٢٠٢٦', status: 'approved', approvedAt: now - 2*86400000, appointmentDate: '١٨/٥/٢٠٢٦ | 07:00 (صباحي)' },
      { id: 4005, fullName: 'إبراهيم أنور رمضان', phone: '01465432109', requesterEmail: 'ibrahim@demo.com', bloodType: 'O-', quantity: 5, medicalCondition: 'سرطان الدم — علاج كيماوي مكثف', targetHospitalId: 1005, targetHospitalName: 'مستشفى أسيوط الجامعي', nationalId: '29301011234576', date: '١٥/٥/٢٠٢٦', status: 'pending' },
      { id: 4006, fullName: 'لطيفة سعد الحامد', phone: '01554321098', requesterEmail: 'latifa@demo.com', bloodType: 'B+', quantity: 2, medicalCondition: 'فشل كلوي حاد — غسيل دم طارئ', targetHospitalId: 1006, targetHospitalName: 'مستشفى طنطا الجامعي', nationalId: '29101011234578', date: '١٧/٥/٢٠٢٦', status: 'pending' },
      { id: 4007, fullName: 'رامي أشرف الجوهري', phone: '01029876543', requesterEmail: 'rami@demo.com', bloodType: 'O+', quantity: 3, medicalCondition: 'عملية استئصال ورم — يحتاج دم طارئ', targetHospitalId: 1001, targetHospitalName: 'مستشفى القصر العيني', nationalId: '30001011234568', date: '١٧/٥/٢٠٢٦', status: 'pending' },
      { id: 4008, fullName: 'هدى نبيل الشريف', phone: '01039876543', requesterEmail: 'hoda@demo.com', bloodType: 'AB+', quantity: 2, medicalCondition: 'فقر دم شديد مزمن', targetHospitalId: 1001, targetHospitalName: 'مستشفى القصر العيني', nationalId: '28501011234569', date: '١٨/٥/٢٠٢٦', status: 'pending' },
      { id: 4009, fullName: 'عزة حمدي السويفي', phone: '01198765433', requesterEmail: 'azza@demo.com', bloodType: 'O-', quantity: 4, medicalCondition: 'قصور القلب الحاد', targetHospitalId: 1002, targetHospitalName: 'مستشفى المعهد القومي للقلب', nationalId: '29701011234571', date: '١٧/٥/٢٠٢٦', status: 'approved', approvedAt: now - 10*3600000, appointmentDate: '٢٢/٥/٢٠٢٦ | 08:30 (صباحي)' },
      { id: 4010, fullName: 'أسامة فتحي عوض', phone: '01287654322', requesterEmail: 'osama@demo.com', bloodType: 'B+', quantity: 2, medicalCondition: 'حادث طريق — نزيف خارجي وداخلي', targetHospitalId: 1003, targetHospitalName: 'مستشفى الإسكندرية العام', nationalId: '29601011234573', date: '١٦/٥/٢٠٢٦', status: 'approved', approvedAt: now - 8*3600000, appointmentDate: '٢١/٥/٢٠٢٦ | 09:00 (صباحي)' },
      { id: 4011, fullName: 'كمال عبد المنعم صالح', phone: '01376543211', requesterEmail: 'kamal@demo.com', bloodType: 'A+', quantity: 3, medicalCondition: 'سرطان القولون — جلسة علاج كيماوي', targetHospitalId: 1004, targetHospitalName: 'مستشفى المنصورة الجامعي', nationalId: '29401011234575', date: '١٧/٥/٢٠٢٦', status: 'pending' },
      { id: 4012, fullName: 'نجلاء ربيع الحسيني', phone: '01465432110', requesterEmail: 'naglaa@demo.com', bloodType: 'AB+', quantity: 2, medicalCondition: 'تليف كبدي — انتظار زراعة', targetHospitalId: 1005, targetHospitalName: 'مستشفى أسيوط الجامعي', nationalId: '29201011234577', date: '١٦/٥/٢٠٢٦', status: 'approved', approvedAt: now - 3*86400000, appointmentDate: '١٩/٥/٢٠٢٦ | 08:00 (صباحي)' },
      { id: 4013, fullName: 'شيماء علي الأنصاري', phone: '01554321099', requesterEmail: 'shaimaa@demo.com', bloodType: 'O+', quantity: 3, medicalCondition: 'حوادث متعددة — كسور مع نزيف', targetHospitalId: 1006, targetHospitalName: 'مستشفى طنطا الجامعي', nationalId: '30001011234579', date: '١٦/٥/٢٠٢٦', status: 'approved', approvedAt: now - 4*3600000, appointmentDate: '٢١/٥/٢٠٢٦ | 10:30 (صباحي)' },
      { id: 4014, fullName: 'رضا فريد الجمل', phone: '01554321100', requesterEmail: 'reda@demo.com', bloodType: 'A-', quantity: 2, medicalCondition: 'إصابة رياضية — تمزق عضلي مع نزيف', targetHospitalId: 1006, targetHospitalName: 'مستشفى طنطا الجامعي', nationalId: '29801011234580', date: '١٨/٥/٢٠٢٦', status: 'pending' },
    ]
    setData(DATA_KEYS.patients, patients)
  }

  if (getWaitingList().length === 0) {
    const waitingList = [
      { id: 6001, name: 'هاني سامي درويش', phone: '01001231231', bloodType: 'O-', notes: 'مريض سرطان — يحتاج دم بشكل عاجل', hospitalId: 1001, hospitalName: 'مستشفى القصر العيني', date: '١٥/٥/٢٠٢٦' },
      { id: 6002, name: 'إسراء عبد الفتاح', phone: '01112312312', bloodType: 'AB+', notes: 'جراحة ورم في الدماغ', hospitalId: 1002, hospitalName: 'مستشفى المعهد القومي للقلب', date: '١٦/٥/٢٠٢٦' },
      { id: 6003, name: 'وائل محمد خليفة', phone: '01223123123', bloodType: 'A-', notes: 'حادث عمل — كسر مضاعف مع نزيف', hospitalId: 1003, hospitalName: 'مستشفى الإسكندرية العام', date: '١٧/٥/٢٠٢٦' },
      { id: 6004, name: 'أيمن صبري الخطيب', phone: '01334321231', bloodType: 'O+', notes: 'عملية قلب مفتوح', hospitalId: 1004, hospitalName: 'مستشفى المنصورة الجامعي', date: '١٦/٥/٢٠٢٦' },
      { id: 6005, name: 'جهاد محمود الشيمي', phone: '01445432121', bloodType: 'B+', notes: 'عملية ورم — يحتاج وحدات احتياطية', hospitalId: 1005, hospitalName: 'مستشفى أسيوط الجامعي', date: '١٥/٥/٢٠٢٦' },
      { id: 6006, name: 'ثروت سعيد العوضي', phone: '01556543211', bloodType: 'A+', notes: 'عملية كبرى في الجهاز الهضمي', hospitalId: 1006, hospitalName: 'مستشفى طنطا الجامعي', date: '١٦/٥/٢٠٢٦' },
      { id: 6007, name: 'سوزان أمين فهمي', phone: '01001231232', bloodType: 'A+', notes: 'عملية استئصال معدة', hospitalId: 1001, hospitalName: 'مستشفى القصر العيني', date: '١٧/٥/٢٠٢٦' },
      { id: 6008, name: 'خالد عبد الباسط', phone: '01001231233', bloodType: 'B+', notes: 'حادث سيارة طارئ — ICU', hospitalId: 1001, hospitalName: 'مستشفى القصر العيني', date: '١٨/٥/٢٠٢٦' },
      { id: 6009, name: 'باسم طلعت مرسي', phone: '01112312313', bloodType: 'O-', notes: 'قسطرة قلب طارئة', hospitalId: 1002, hospitalName: 'مستشفى المعهد القومي للقلب', date: '١٧/٥/٢٠٢٦' },
      { id: 6010, name: 'دعاء سمير الشاعر', phone: '01223123124', bloodType: 'B-', notes: 'عملية استئصال كلية', hospitalId: 1003, hospitalName: 'مستشفى الإسكندرية العام', date: '١٦/٥/٢٠٢٦' },
      { id: 6011, name: 'نهاد فتحي الزيات', phone: '01334321232', bloodType: 'AB-', notes: 'فشل كبدي — زراعة وشيكة', hospitalId: 1004, hospitalName: 'مستشفى المنصورة الجامعي', date: '١٧/٥/٢٠٢٦' },
      { id: 6012, name: 'منال محمد أبو النجا', phone: '01445432122', bloodType: 'O-', notes: 'حادث طريق — نزيف داخلي', hospitalId: 1005, hospitalName: 'مستشفى أسيوط الجامعي', date: '١٦/٥/٢٠٢٦' },
    ]
    setData(DATA_KEYS.waitingList, waitingList)
  }
}

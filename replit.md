# بنك الدم المصري — Egyptian Blood Bank

مشروع تخرج: منصة ويب لبنك الدم المصري تربط المتبرعين بالمستشفيات.

## Stack
- **Frontend**: React 19 + React Router DOM v7 + Tailwind CSS v4 (npm)
- **Build**: Vite 8 + `@tailwindcss/vite` plugin + `@vitejs/plugin-react`
- **Map**: Leaflet + react-leaflet v5
- **Backend**: localStorage (no server-side backend)
- **Server**: Vite dev server — port 5000

## Project Directory
All source files live in **`src/`**. Old HTML files remain in root (dormant — not served).

```
src/
  main.jsx           ← Vite entry point
  index.css          ← @import "tailwindcss"
  App.jsx            ← React Router routes (19 routes)
  context/
    AuthContext.jsx   ← useAuth() — currentUser, userType, login, logout
    ToastContext.jsx  ← useToast() — showToast(msg, type)
  utils/
    storage.js        ← All localStorage helpers (DATA_KEYS, seedDemoData, etc.)
  components/
    Navbar.jsx        ← Responsive navbar with auth-aware links
    Footer.jsx        ← Full footer with links
    Toast.jsx         ← Toast notification component
    Chatbot.jsx       ← Floating chatbot widget
  pages/
    HomePage.jsx      ← Landing page with live activity feed + animated counters
    LoginPage.jsx     ← Donor/Hospital login
    SignupPage.jsx    ← Create account
    RegisterPage.jsx  ← Donor registration form (full questionnaire)
    UserDashboard.jsx ← Donor dashboard (pending reqs, archive, notifications, tips)
    HospitalDashboard.jsx ← Hospital dashboard (inventory, patients, waiting list)
    AdminDashboard.jsx    ← Admin dashboard (tabbed: pending, approved, donors, patients, requests, archive, messages)
    AdminLogin.jsx    ← Admin login (admin@bloodbank.eg / admin123)
    SearchPage.jsx    ← Blood search by type + city
    PatientPage.jsx   ← Patient blood request form (hospital mode auto-detects)
    UserReports.jsx   ← Donor personal reports
    HospitalReports.jsx ← Hospital reports (inventory charts + tables)
    AdminReports.jsx  ← Admin reports (system-wide stats + charts)
    AdminMap.jsx      ← Leaflet map — donor locations by blood type + city filter
    TermsPage.jsx     ← شروط التبرع
    BenefitsPage.jsx  ← فوائد التبرع
    RisksPage.jsx     ← موانع التبرع
    ContactPage.jsx   ← تواصل معنا
    HospitalRegisterPage.jsx ← تسجيل مستشفى
```

## Route Mapping
| Route | Page |
|-------|------|
| `/` | HomePage |
| `/login` | LoginPage |
| `/register` | RegisterPage |
| `/signup` | SignupPage |
| `/user-dashboard` | UserDashboard |
| `/hospital-dashboard` | HospitalDashboard |
| `/admin-dashboard` | AdminDashboard |
| `/admin-login` | AdminLogin |
| `/search` | SearchPage |
| `/patient` | PatientPage |
| `/user-reports` | UserReports |
| `/hospital-reports` | HospitalReports |
| `/admin-reports` | AdminReports |
| `/admin-map` | AdminMap |
| `/terms` | TermsPage |
| `/benefits` | BenefitsPage |
| `/risks` | RisksPage |
| `/contact` | ContactPage |
| `/hospital-register` | HospitalRegisterPage |

## Key localStorage Keys (DATA_KEYS in storage.js)
- `bloodBank_donors` — donors (adminStatus: pending/approved)
- `bloodBank_hospitals` — approved hospitals
- `bloodBank_pendingHospitals` — hospitals awaiting approval
- `bloodBank_inventory` — blood inventory per hospital
- `bloodBank_bloodRequests` — donor blood requests
- `bloodBank_patients` — patient requests
- `bloodBank_waitingList` — hospital waiting list
- `bloodBank_contactMessages` — contact form submissions
- `bloodBank_activityLog` — system activity feed
- `bloodBank_notifications` — donor notifications

## Important storage.js Aliases
These aliases exist so imports remain consistent:
- `getDonorNotifications(email)` → filters `getNotifications()` by donorId
- `markAllNotificationsRead(email)` → calls `markAllRead()`
- `saveBloodRequest(req)` → calls `addBloodRequest(req)`
- `getBloodInventory()` → calls `getInventory()`
- `setBloodInventory(inv)` → calls `setInventory(inv)`
- `archiveWaitingItem(id)` → sets waitingList item status to 'archived'

## Credentials
- **Admin**: email=`admin@bloodbank.eg`, password=`admin123`
- **Hospital login**: password=`hospital123` (shared for all seeded hospitals)
- **Demo donors**: multiple accounts at `*@demo.com` / password=`demo123`

## APP_VERSION
`APP_VERSION = '4.1'` in storage.js — changing this clears all localStorage on next page load.

## Workflow
```
Start application: npm run dev
```
Vite dev server on port 5000 with hot-module replacement.

## Blood Types
Standard: A+, A-, B+, B-, AB+, AB-, O+, O-
Special: RH Null (الدم الذهبي) — available only in Cairo hospitals

## User Preferences
- لا تغير أي وظيفة أو مظهر من الموقع الأصلي
- احتراف في الكود وفصل المسؤوليات

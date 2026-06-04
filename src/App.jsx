import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Toast from './components/Toast.jsx'
import Chatbot from './components/Chatbot.jsx'

import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import UserDashboard from './pages/UserDashboard.jsx'
import HospitalDashboard from './pages/HospitalDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import SearchPage from './pages/SearchPage.jsx'
import PatientPage from './pages/PatientPage.jsx'
import UserReports from './pages/UserReports.jsx'
import HospitalReports from './pages/HospitalReports.jsx'
import AdminReports from './pages/AdminReports.jsx'
import AdminMap from './pages/AdminMap.jsx'
import TermsPage from './pages/TermsPage.jsx'
import BenefitsPage from './pages/BenefitsPage.jsx'
import RisksPage from './pages/RisksPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import HospitalRegisterPage from './pages/HospitalRegisterPage.jsx'

const DASHBOARD_ROUTES = [
  '/user-dashboard', '/hospital-dashboard', '/admin-dashboard',
  '/user-reports', '/hospital-reports', '/admin-reports', '/admin-map'
]

export default function App() {
  const isDashboard = DASHBOARD_ROUTES.some(r => window.location.pathname.startsWith(r))

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/patient" element={<PatientPage />} />
          <Route path="/user-reports" element={<UserReports />} />
          <Route path="/hospital-reports" element={<HospitalReports />} />
          <Route path="/admin-reports" element={<AdminReports />} />
          <Route path="/admin-map" element={<AdminMap />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/benefits" element={<BenefitsPage />} />
          <Route path="/risks" element={<RisksPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/hospital-register" element={<HospitalRegisterPage />} />
        </Routes>
      </main>
      <Footer />
      <Toast />
      <Chatbot />
    </div>
  )
}

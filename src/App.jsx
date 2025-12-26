import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/toaster.jsx';
import { I18nextProvider } from 'react-i18next';
import { LanguageProvider } from './contexts/LanguageContext.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import i18n from './i18n/i18n.js';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import MedicationPage from './pages/MedicationPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import NutritionPage from './pages/NutritionPage.jsx';
import ProfileCreationPage from './pages/ProfileCreationPage.jsx';
import ProfileSetup from './pages/ProfileSetup.jsx';
import SignUpPage from './pages/SignUpPage.jsx';
import WellnessPage from './pages/WellnessPage.jsx';
import FamilyPage from './pages/FamilyPage.jsx';
import MentalWellnessPage from './pages/MentalWellnessPage.jsx';
import HelpPage from './pages/HelpPage.jsx';
import AppointmentsPage from './pages/AppointmentsPage.jsx';
import HealthJournalPage from './pages/HealthJournalPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import EmailVerifiedPage from './pages/auth/EmailVerifiedPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Import translation files
import './i18n/i18n.js';

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <LanguageProvider>
        <AuthProvider>
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/profile-setup" element={<ProfileSetup />} />
              <Route path="/email-verified" element={<EmailVerifiedPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="medications" element={<MedicationPage />} />
                  <Route path="health-journal" element={<HealthJournalPage />} />
                  <Route path="appointments" element={<AppointmentsPage />} />
                  <Route path="nutrition" element={<NutritionPage />} />
                  <Route path="wellness" element={<WellnessPage />} />
                  <Route path="mental-wellness" element={<MentalWellnessPage />} />
                  <Route path="family-network" element={<FamilyPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="help" element={<HelpPage />} />
                  <Route path="profile/create" element={<ProfileCreationPage />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster />
          </Suspense>
        </AuthProvider>
      </LanguageProvider>
    </I18nextProvider>
  );
}

export default App;

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './providers/AuthContext';
import { HeroProvider } from './providers/HeroContext';
import { ConfirmationHandler } from '@/features/auth/components/ConfirmationHandler';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import Layout from '@/shared/components/layout/Layout';

// Public Pages
import HomePage from '../pages/public/Home/HomePage';
import AboutPage from '../pages/public/About/AboutPage';
import ContactPage from '../features/contact/pages/ContactPage';
import EventsPage from '@/features/events/pages/public/EventsPage';
import DonationsPage from '@/features/donations/pages/DonationsPage';
import ServicesPage from '../pages/public/Services/ServicesPage';
import ProgramsPage from '../pages/public/Programs/ProgramsPage';
import NotFoundPage from '../pages/public/NotFound/NotFoundPage';
import ExperiencePage from '../pages/public/Experience/ExperiencePage';
import HelpPage from '../pages/public/Help/HelpPage';
import PartnerPage from '@/features/partners/pages/public/PartnerPage';
import StaffPage from '../pages/public/Staff/StaffPage';
import MissionsPage from '@/features/missions/pages/public/MissionsPage';
import PantryPage from '@/features/pantry/pages/public/PantryPage';
import FoodPantryPage from '@/features/pantry/pages/public/FoodPantryPage';
import ClothingPantryPage from '@/features/pantry/pages/public/ClothingPantryPage';
import VolunteerOpportunitiesPage from '@/features/volunteers/pages/public/VolunteerOpportunitiesPage';
import VolunteerOpportunityDetailPage from '@/features/volunteers/pages/public/VolunteerOpportunityDetailPage';

// Auth Pages
import LoginPage from '@/features/auth/pages/LoginPage';
import RegisterPage from '@/features/auth/pages/RegisterPage';
import QuickRegisterPage from '@/features/auth/pages/QuickRegisterPage';
import CompleteProfilePage from '@/features/auth/pages/CompleteProfilePage';
import EmailConfirmationPage from '@/features/auth/pages/EmailConfirmationPage';

// User Pages
import DashboardPage from '../pages/user/Dashboard/DashboardPage';
import ProfilePage from '../pages/user/Profile/ProfilePage';
import { HouseholdManagement } from '@/features/households/pages/HouseholdManagement';

// Admin Pages
import AdminDashboardPage from '../pages/admin/Dashboard/AdminDashboardPage';
import AdminUsersPage from '@/features/users/pages/admin/AdminUsersPage';
import AdminDonationsPage from '@/features/donations/pages/admin/AdminDonationsPage';
import AdminEventsPage from '@/features/events/pages/admin/AdminEventsPage';
import AdminLocationsPage from '@/features/locations/pages/admin/AdminLocationsPage';
import ContactInquiriesPage from '@/features/contact/pages/admin/ContactInquiriesPage';
import FeatureManagementPage from '../pages/admin/FeatureManagement/FeatureManagementPage';
import AssetManagementPage from '@/features/media/pages/admin/AssetManagementPage';

export default function Router() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <HeroProvider>
          <ConfirmationHandler>
            <Layout>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/donations" element={<DonationsPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/programs" element={<ProgramsPage />} />
                <Route path="/experience" element={<ExperiencePage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/partner" element={<PartnerPage />} />
                <Route path="/staff" element={<StaffPage />} />
                <Route path="/missions" element={<MissionsPage />} />
                <Route path="/pantry" element={<PantryPage />} />
                <Route path="/food-pantry" element={<FoodPantryPage />} />
                <Route path="/clothing-pantry" element={<ClothingPantryPage />} />
                <Route path="/volunteer-opportunities" element={<VolunteerOpportunitiesPage />} />
                <Route path="/volunteer-opportunities/:id" element={<VolunteerOpportunityDetailPage />} />

                {/* Auth Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<QuickRegisterPage />} />
                <Route path="/register-full" element={<RegisterPage />} />
                <Route path="/complete-profile" element={<CompleteProfilePage />} />
                <Route path="/auth/confirm" element={<EmailConfirmationPage />} />

                {/* Protected User Routes */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } />
                <Route path="/household" element={
                  <ProtectedRoute>
                    <HouseholdManagement />
                  </ProtectedRoute>
                } />

                {/* Protected Admin Routes */}
                <Route path="/admin-dashboard" element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/users" element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminUsersPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/donations" element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDonationsPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/events" element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminEventsPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/locations" element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminLocationsPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/contact-inquiries" element={
                  <ProtectedRoute requiredRole="admin">
                    <ContactInquiriesPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/feature-management" element={
                  <ProtectedRoute requiredRole="admin">
                    <FeatureManagementPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/assets" element={
                  <ProtectedRoute requiredRole="admin">
                    <AssetManagementPage />
                  </ProtectedRoute>
                } />

                {/* 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Layout>
          </ConfirmationHandler>
        </HeroProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
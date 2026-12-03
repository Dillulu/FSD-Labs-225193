import { Suspense, lazy } from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import PageLoader from './components/PageLoader';
import './App.css';

// Code splitting and lazy loading for each admin page
const OverviewPage = lazy(() => import('./pages/OverviewPage'));
const PatientsPage = lazy(() => import('./pages/PatientsPage'));
const AppointmentsPage = lazy(() => import('./pages/AppointmentsPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));

function DashboardShell() {
  const { activePage, toast } = useAdmin();

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="content-column">
        <Topbar />

        <main className="main-area">
          <Suspense fallback={<PageLoader />}>
            {activePage === 'overview' && <OverviewPage />}
            {activePage === 'patients' && <PatientsPage />}
            {activePage === 'appointments' && <AppointmentsPage />}
            {activePage === 'analytics' && <AnalyticsPage />}
          </Suspense>
        </main>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AdminProvider>
      <DashboardShell />
    </AdminProvider>
  );
}

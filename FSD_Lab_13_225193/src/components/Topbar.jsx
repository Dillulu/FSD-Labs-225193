import { Moon, Sun } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

const pageTitles = {
  overview: 'Dashboard Overview',
  patients: 'Patient Records & Import/Export',
  appointments: 'Appointments Management',
  analytics: 'Analytics & Reports',
};

export default function Topbar() {
  const { activePage, theme, toggleTheme, stats } = useAdmin();

  return (
    <header className="topbar">
      <div>
        <h1>{pageTitles[activePage] || 'Dashboard'}</h1>
        <p className="topbar-sub">
          {stats.totalPatients} patients · {stats.scheduledAppointments} scheduled visits
        </p>
      </div>

      <div className="topbar-actions">
        <span className="status-pill">System Online</span>
        <button
          type="button"
          className="btn-outline"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
      </div>
    </header>
  );
}

import {
  Activity,
  BarChart3,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'appointments', label: 'Appointments', icon: CalendarClock },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
];

export default function Sidebar() {
  const { activePage, setActivePage, sidebarCollapsed, setSidebarCollapsed } = useAdmin();

  return (
    <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-badge">
          <Activity size={20} />
        </div>
        {!sidebarCollapsed && (
          <div>
            <strong>MediTrack</strong>
            <small>Clinic Admin</small>
          </div>
        )}
        <button
          type="button"
          className="collapse-btn"
          onClick={() => setSidebarCollapsed((c) => !c)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Dashboard navigation">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`nav-item ${activePage === id ? 'active' : ''}`}
            onClick={() => setActivePage(id)}
            title={label}
          >
            <Icon size={18} />
            {!sidebarCollapsed && <span>{label}</span>}
          </button>
        ))}
      </nav>

      {!sidebarCollapsed && (
        <div className="sidebar-foot">
          <span className="foot-label">Admin Session</span>
          <strong>Hamza Tahir · 225193</strong>
        </div>
      )}
    </aside>
  );
}

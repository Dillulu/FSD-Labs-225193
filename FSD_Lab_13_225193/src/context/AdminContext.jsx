import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { initialAppointments, initialPatients } from '../data/clinicData';
import { clearQueryCache } from '../utils/dataCache';

const AdminContext = createContext(null);

const STORAGE_KEYS = {
  patients: 'meditrack_patients_v1',
  appointments: 'meditrack_appointments_v1',
  theme: 'meditrack_theme_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AdminProvider({ children }) {
  const [activePage, setActivePage] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) || 'light');
  const [patients, setPatients] = useState(() =>
    readStorage(STORAGE_KEYS.patients, initialPatients)
  );
  const [appointments, setAppointments] = useState(() =>
    readStorage(STORAGE_KEYS.appointments, initialAppointments)
  );
  const [dataVersion, setDataVersion] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
  }, []);

  // Persist patients, appointments, and theme
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const addPatient = useCallback(
    (patientInput) => {
      const record = {
        ...patientInput,
        id: `PT-${Math.floor(200 + Math.random() * 799)}`,
        age: Number(patientInput.age) || 30,
        bill: Number(patientInput.bill) || 120,
        visitDate: new Date().toISOString().slice(0, 10),
      };
      clearQueryCache();
      setDataVersion((v) => v + 1);
      setPatients((prev) => [record, ...prev]);
      showToast(`Added patient ${record.name}`);
    },
    [showToast]
  );

  const cyclePatientStatus = useCallback(
    (id) => {
      const order = ['Outpatient', 'Admitted', 'Discharged'];
      clearQueryCache();
      setDataVersion((v) => v + 1);
      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const next = order[(order.indexOf(p.status) + 1) % order.length];
          return { ...p, status: next };
        })
      );
      showToast('Updated patient status');
    },
    [showToast]
  );

  const deletePatient = useCallback(
    (id, name) => {
      clearQueryCache();
      setDataVersion((v) => v + 1);
      setPatients((prev) => prev.filter((p) => p.id !== id));
      showToast(`Removed ${name}`);
    },
    [showToast]
  );

  const importPatients = useCallback(
    (importedRows) => {
      if (!importedRows.length) {
        showToast('No valid records found in file');
        return;
      }
      clearQueryCache();
      setDataVersion((v) => v + 1);
      setPatients((prev) => [...importedRows, ...prev]);
      showToast(`Imported ${importedRows.length} patient record(s)`);
    },
    [showToast]
  );

  const addAppointment = useCallback(
    (aptInput) => {
      const record = {
        ...aptInput,
        id: `APT-${Math.floor(400 + Math.random() * 599)}`,
        status: 'Scheduled',
      };
      setAppointments((prev) => [record, ...prev]);
      showToast(`Scheduled appointment for ${record.patientName}`);
    },
    [showToast]
  );

  const updateAppointmentStatus = useCallback(
    (id, status) => {
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      showToast(`Appointment marked ${status}`);
    },
    [showToast]
  );

  const deleteAppointment = useCallback(
    (id) => {
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      showToast('Appointment removed');
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const stats = useMemo(() => {
    const admittedCount = patients.filter((p) => p.status === 'Admitted').length;
    const totalBilling = patients.reduce((sum, p) => sum + Number(p.bill || 0), 0);
    const scheduledAppointments = appointments.filter((a) => a.status === 'Scheduled').length;
    return {
      totalPatients: patients.length,
      admittedCount,
      totalBilling,
      scheduledAppointments,
      totalAppointments: appointments.length,
    };
  }, [patients, appointments]);

  const value = useMemo(
    () => ({
      activePage,
      setActivePage,
      sidebarCollapsed,
      setSidebarCollapsed,
      theme,
      toggleTheme,
      patients,
      appointments,
      dataVersion,
      stats,
      toast,
      showToast,
      addPatient,
      cyclePatientStatus,
      deletePatient,
      importPatients,
      addAppointment,
      updateAppointmentStatus,
      deleteAppointment,
    }),
    [
      activePage,
      sidebarCollapsed,
      theme,
      toggleTheme,
      patients,
      appointments,
      dataVersion,
      stats,
      toast,
      showToast,
      addPatient,
      cyclePatientStatus,
      deletePatient,
      importPatients,
      addAppointment,
      updateAppointmentStatus,
      deleteAppointment,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used inside AdminProvider');
  }
  return ctx;
}

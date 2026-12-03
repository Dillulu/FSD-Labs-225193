import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { appointmentStatuses, departments } from '../data/clinicData';
import { useDebounce } from '../hooks/useDebounce';

const EMPTY_APT = {
  patientName: '',
  doctor: 'Dr. Tariq Mehmood',
  department: 'Cardiology',
  date: '2026-12-03',
  time: '10:30 AM',
};

export default function AppointmentsPage() {
  const {
    appointments,
    addAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    showToast,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_APT);

  const debouncedSearch = useDebounce(search, 250);

  const filtered = useMemo(() => {
    const term = debouncedSearch.toLowerCase().trim();
    return appointments.filter((a) => {
      const matchesTerm =
        !term ||
        a.patientName.toLowerCase().includes(term) ||
        a.doctor.toLowerCase().includes(term) ||
        a.id.toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [appointments, debouncedSearch, statusFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.patientName.trim()) {
      showToast('Enter patient name for appointment');
      return;
    }
    addAppointment({ ...form, patientName: form.patientName.trim() });
    setForm(EMPTY_APT);
    setShowForm(false);
  };

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="toolbar-row">
          <div className="search-field">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search appointments by patient or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {appointmentStatuses.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>

          <button type="button" className="btn-primary" onClick={() => setShowForm((v) => !v)}>
            <Plus size={16} />
            <span>New Appointment</span>
          </button>
        </div>

        {showForm && (
          <form className="inline-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Patient name"
              value={form.patientName}
              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
            />
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              {departments
                .filter((d) => d !== 'All')
                .map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
            </select>
            <input
              type="text"
              placeholder="Doctor"
              value={form.doctor}
              onChange={(e) => setForm({ ...form, doctor: e.target.value })}
            />
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <input
              type="text"
              placeholder="Time (e.g. 02:30 PM)"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
            <button type="submit" className="btn-primary">
              Schedule
            </button>
          </form>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((apt) => (
                <tr key={apt.id}>
                  <td>{apt.id}</td>
                  <td>
                    <strong>{apt.patientName}</strong>
                  </td>
                  <td>{apt.department}</td>
                  <td>{apt.doctor}</td>
                  <td>
                    {apt.date} · {apt.time}
                  </td>
                  <td>
                    <span className={`badge ${apt.status.toLowerCase()}`}>{apt.status}</span>
                  </td>
                  <td className="apt-actions">
                    <select
                      className="mini-select"
                      value={apt.status}
                      onChange={(e) => updateAppointmentStatus(apt.id, e.target.value)}
                      aria-label={`Update status for ${apt.id}`}
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <button
                      type="button"
                      className="icon-danger"
                      onClick={() => deleteAppointment(apt.id)}
                      aria-label={`Delete ${apt.id}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

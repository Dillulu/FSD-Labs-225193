import { useMemo } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { BedDouble, CalendarCheck, DollarSign, Users } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { monthlyPerformance } from '../data/clinicData';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function OverviewPage() {
  const { patients, appointments, stats, theme, setActivePage } = useAdmin();
  const tickColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.22)';

  const barData = useMemo(
    () => ({
      labels: monthlyPerformance.map((m) => m.month),
      datasets: [
        {
          label: 'Monthly Visits',
          data: monthlyPerformance.map((m) => m.visits),
          backgroundColor: '#4f46e5',
          borderRadius: 6,
        },
      ],
    }),
    []
  );

  const deptDistribution = useMemo(() => {
    const counts = { Cardiology: 0, Orthopedics: 0, Pediatrics: 0, General: 0 };
    patients.forEach((p) => {
      counts[p.department] = (counts[p.department] || 0) + 1;
    });
    return {
      labels: Object.keys(counts),
      datasets: [
        {
          data: Object.values(counts),
          backgroundColor: ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b'],
          borderWidth: 0,
        },
      ],
    };
  }, [patients]);

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: tickColor }, grid: { display: false } },
        y: { ticks: { color: tickColor }, grid: { color: gridColor } },
      },
    }),
    [tickColor, gridColor]
  );

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: tickColor, boxWidth: 12, padding: 14 },
        },
      },
    }),
    [tickColor]
  );

  return (
    <div className="page-stack">
      <section className="kpi-grid" aria-label="Clinic KPI summary">
        <div className="kpi-card">
          <div className="kpi-icon indigo">
            <Users size={20} />
          </div>
          <div>
            <span>Total Patients</span>
            <strong>{stats.totalPatients}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon amber">
            <BedDouble size={20} />
          </div>
          <div>
            <span>Currently Admitted</span>
            <strong>{stats.admittedCount}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon emerald">
            <CalendarCheck size={20} />
          </div>
          <div>
            <span>Scheduled Visits</span>
            <strong>{stats.scheduledAppointments}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon sky">
            <DollarSign size={20} />
          </div>
          <div>
            <span>Total Billing</span>
            <strong>${stats.totalBilling.toLocaleString()}</strong>
          </div>
        </div>
      </section>

      <section className="charts-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Monthly Patient Visits</h2>
            <button type="button" className="link-btn" onClick={() => setActivePage('analytics')}>
              View Full Reports →
            </button>
          </div>
          <div className="chart-box">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Patients by Department</h2>
          </div>
          <div className="chart-box">
            <Doughnut data={deptDistribution} options={doughnutOptions} />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Recent Appointments Activity</h2>
          <button type="button" className="link-btn" onClick={() => setActivePage('appointments')}>
            Manage Appointments →
          </button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Schedule</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.slice(0, 4).map((apt) => (
                <tr key={apt.id}>
                  <td>{apt.id}</td>
                  <td>{apt.patientName}</td>
                  <td>{apt.department}</td>
                  <td>{apt.doctor}</td>
                  <td>
                    {apt.date} · {apt.time}
                  </td>
                  <td>
                    <span className={`badge ${apt.status.toLowerCase()}`}>{apt.status}</span>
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

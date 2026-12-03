import { useMemo } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { monthlyPerformance } from '../data/clinicData';
import { exportAsCSV, exportAsJSON, exportPatientsPDF } from '../utils/exportImport';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function AnalyticsPage() {
  const { patients, theme, showToast } = useAdmin();
  const tickColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.22)';

  const revenueData = useMemo(
    () => ({
      labels: monthlyPerformance.map((m) => m.month),
      datasets: [
        {
          label: 'Monthly Revenue ($)',
          data: monthlyPerformance.map((m) => m.revenue),
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.14)',
          fill: true,
          tension: 0.35,
        },
      ],
    }),
    []
  );

  const lineOptions = useMemo(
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

  const deptSummary = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      if (!map[p.department]) {
        map[p.department] = { department: p.department, count: 0, revenue: 0, admitted: 0 };
      }
      map[p.department].count += 1;
      map[p.department].revenue += Number(p.bill || 0);
      if (p.status === 'Admitted') map[p.department].admitted += 1;
    });
    return Object.values(map);
  }, [patients]);

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-head">
          <h2>Revenue Trend (6 Months)</h2>
          <div className="io-actions">
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                exportAsCSV(patients, 'clinic_analytics_export.csv');
                showToast('Exported CSV report');
              }}
            >
              <FileSpreadsheet size={15} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                exportAsJSON(patients, 'clinic_analytics_export.json');
                showToast('Exported JSON report');
              }}
            >
              <Download size={15} />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                exportPatientsPDF(patients, 'clinic_summary_report.pdf');
                showToast('Downloaded PDF report');
              }}
            >
              <FileText size={15} />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
        <div className="chart-box tall">
          <Line data={revenueData} options={lineOptions} />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Department Performance Breakdown</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Total Patients</th>
                <th>Admitted</th>
                <th>Total Billed</th>
              </tr>
            </thead>
            <tbody>
              {deptSummary.map((row) => (
                <tr key={row.department}>
                  <td>
                    <strong>{row.department}</strong>
                  </td>
                  <td>{row.count}</td>
                  <td>{row.admitted}</td>
                  <td>${row.revenue.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

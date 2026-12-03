import { useMemo, useRef, useState } from 'react';
import { Download, FileSpreadsheet, FileText, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { departments, patientStatuses } from '../data/clinicData';
import { useDebounce } from '../hooks/useDebounce';
import { getCacheSize, getCachedQuery, setCachedQuery } from '../utils/dataCache';
import {
  exportAsCSV,
  exportAsJSON,
  exportPatientsPDF,
  parseImportedFile,
} from '../utils/exportImport';

const EMPTY_FORM = {
  name: '',
  age: '',
  department: 'Cardiology',
  doctor: 'Dr. Tariq Mehmood',
  status: 'Outpatient',
  bill: '',
};

export default function PatientsPage() {
  const {
    patients,
    dataVersion,
    addPatient,
    cyclePatientStatus,
    deletePatient,
    importPatients,
    showToast,
  } = useAdmin();

  const [searchInput, setSearchInput] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const fileInputRef = useRef(null);

  // Debounce search input by 300ms
  const debouncedSearch = useDebounce(searchInput, 300);

  // Cached query lookup keyed by filters + data version
  const { records: filteredPatients, cacheHit, cacheEntries } = useMemo(() => {
    const cacheKey = `${dataVersion}|${debouncedSearch.toLowerCase().trim()}|${departmentFilter}|${statusFilter}`;
    const cached = getCachedQuery(cacheKey);
    if (cached) {
      return { records: cached, cacheHit: true, cacheEntries: getCacheSize() };
    }

    const term = debouncedSearch.toLowerCase().trim();
    const result = patients.filter((p) => {
      const matchesSearch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.id.toLowerCase().includes(term) ||
        p.doctor.toLowerCase().includes(term);
      const matchesDept = departmentFilter === 'All' || p.department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });

    setCachedQuery(cacheKey, result);
    return { records: result, cacheHit: false, cacheEntries: getCacheSize() };
  }, [patients, dataVersion, debouncedSearch, departmentFilter, statusFilter]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Patient name is required');
      return;
    }
    addPatient({ ...form, name: form.name.trim() });
    setForm(EMPTY_FORM);
    setShowAddForm(false);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedFile(text, file.name);
      importPatients(imported);
    } catch {
      showToast('Failed to parse imported file');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="toolbar-row">
          <div className="search-field">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search patient, ID, or doctor (debounced)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search patients"
            />
          </div>

          <select
            className="select-input"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                Dept: {d}
              </option>
            ))}
          </select>

          <select
            className="select-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            {patientStatuses.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowAddForm((v) => !v)}
          >
            <Plus size={16} />
            <span>Add Patient</span>
          </button>
        </div>

        <div className="io-bar">
          <div className="meta-badges">
            <span className="meta-chip">
              Showing {filteredPatients.length} of {patients.length}
            </span>
            <span className="meta-chip">
              Query Cache: {cacheHit ? 'Hit' : 'Stored'} ({cacheEntries})
            </span>
          </div>

          <div className="io-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv"
              hidden
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="btn-outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              <span>Import CSV/JSON</span>
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                exportAsCSV(filteredPatients);
                showToast('Exported records to CSV');
              }}
            >
              <FileSpreadsheet size={15} />
              <span>CSV</span>
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                exportAsJSON(filteredPatients);
                showToast('Exported records to JSON');
              }}
            >
              <Download size={15} />
              <span>JSON</span>
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                exportPatientsPDF(filteredPatients);
                showToast('Generated PDF report');
              }}
            >
              <FileText size={15} />
              <span>PDF</span>
            </button>
          </div>
        </div>

        {showAddForm && (
          <form className="inline-form" onSubmit={handleAddSubmit}>
            <input
              type="text"
              placeholder="Patient full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              type="number"
              placeholder="Age"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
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
              placeholder="Assigned doctor"
              value={form.doctor}
              onChange={(e) => setForm({ ...form, doctor: e.target.value })}
            />
            <input
              type="number"
              placeholder="Bill ($)"
              value={form.bill}
              onChange={(e) => setForm({ ...form, bill: e.target.value })}
            />
            <button type="submit" className="btn-primary">
              Save Record
            </button>
          </form>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient Name</th>
                <th>Age</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Status</th>
                <th>Bill</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-cell">
                    No matching patient records found.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{p.age}</td>
                    <td>{p.department}</td>
                    <td>{p.doctor}</td>
                    <td>
                      <button
                        type="button"
                        className={`badge clickable ${p.status.toLowerCase()}`}
                        onClick={() => cyclePatientStatus(p.id)}
                        title="Click to cycle status"
                      >
                        {p.status}
                      </button>
                    </td>
                    <td>${p.bill}</td>
                    <td>
                      <button
                        type="button"
                        className="icon-danger"
                        onClick={() => deletePatient(p.id, p.name)}
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

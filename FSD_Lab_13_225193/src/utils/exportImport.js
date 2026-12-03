import { jsPDF } from 'jspdf';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAsJSON(records, filename = 'meditrack_patients.json') {
  const blob = new Blob([JSON.stringify(records, null, 2)], {
    type: 'application/json',
  });
  triggerDownload(blob, filename);
}

export function exportAsCSV(records, filename = 'meditrack_patients.csv') {
  if (!records.length) return;
  const headers = ['id', 'name', 'age', 'department', 'doctor', 'status', 'visitDate', 'bill'];
  const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const lines = [
    headers.join(','),
    ...records.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
}

export function exportPatientsPDF(records, filename = 'meditrack_report.pdf') {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('MediTrack Admin — Patient Summary Report', 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleDateString()} | Total Records: ${records.length}`, 14, 25);

  let y = 36;
  doc.setFontSize(9.5);
  doc.setTextColor(20);
  doc.setFont(undefined, 'bold');
  doc.text('ID', 14, y);
  doc.text('Patient Name', 34, y);
  doc.text('Department', 84, y);
  doc.text('Doctor', 120, y);
  doc.text('Status', 164, y);
  doc.text('Bill', 190, y);

  y += 4;
  doc.line(14, y, 198, y);
  y += 6;

  doc.setFont(undefined, 'normal');
  records.slice(0, 28).forEach((row) => {
    doc.text(String(row.id), 14, y);
    doc.text(String(row.name).slice(0, 22), 34, y);
    doc.text(String(row.department), 84, y);
    doc.text(String(row.doctor).slice(0, 20), 120, y);
    doc.text(String(row.status), 164, y);
    doc.text(`$${row.bill}`, 190, y);
    y += 7;
    if (y > 278) {
      doc.addPage();
      y = 20;
    }
  });

  doc.save(filename);
}

export function parseImportedFile(text, fileName) {
  if (fileName.toLowerCase().endsWith('.json')) {
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    return list
      .filter((item) => item && item.name)
      .map((item, idx) => ({
        id: item.id || `PT-${Date.now().toString().slice(-3)}${idx}`,
        name: String(item.name).trim(),
        age: Number(item.age) || 30,
        department: item.department || 'General',
        doctor: item.doctor || 'Dr. Kamran Ali',
        status: item.status || 'Outpatient',
        visitDate: item.visitDate || new Date().toISOString().slice(0, 10),
        bill: Number(item.bill) || 100,
      }));
  }

  // Parse CSV
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (rows.length < 2) return [];

  const splitRow = (line) =>
    line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, ''));

  const headers = splitRow(rows[0]).map((h) => h.toLowerCase());
  return rows.slice(1).map((line, idx) => {
    const cols = splitRow(line);
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i] ?? '';
    });
    return {
      id: obj.id || `PT-${Date.now().toString().slice(-3)}${idx}`,
      name: obj.name || `Imported Patient ${idx + 1}`,
      age: Number(obj.age) || 30,
      department: obj.department || 'General',
      doctor: obj.doctor || 'Dr. Kamran Ali',
      status: obj.status || 'Outpatient',
      visitDate: obj.visitdate || new Date().toISOString().slice(0, 10),
      bill: Number(obj.bill) || 120,
    };
  });
}

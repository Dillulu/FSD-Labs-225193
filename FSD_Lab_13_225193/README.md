# CS-301L: Full Stack Development — Lab 13
**MediTrack — React Admin Dashboard**

- **Student:** Hamza Tahir
- **Registration ID:** 225193
- **Instructor:** M. Fahad Qasim
- **Course:** CS-301L — Full Stack Development
- **Semester:** BSCS VB
- **Campus:** Air University Kamra Campus

## Implemented Requirements
1. **Dashboard Overview:** KPI summary cards, recent clinic appointments table, and interactive charts.
2. **Management Interfaces:** Dedicated **Patients** and **Appointments** management views (create, search, filter, cycle status, delete).
3. **Data Visualization:** `chart.js` + `react-chartjs-2` Bar, Doughnut, and Line charts.
4. **Data Import & Export:** Client-side CSV/JSON import and CSV, JSON, and PDF (`jspdf`) export.
5. **Interactive Features:** Collapsible sidebar navigation, theme switcher, department/status filters, and live toast notifications.
6. **React Functionality:** `useState`, `useEffect`, `useContext`, `useRef`, `useMemo`, `useCallback`, and custom `useDebounce` hook.
7. **Third-Party Integrations:** `chart.js`, `react-chartjs-2`, `lucide-react`, and `jspdf`.
8. **Performance Optimization:** `React.lazy` + `Suspense` code splitting, modular folder structure, debounced search, and TTL query result caching (`dataCache.js`).

## How to Run
```bash
npm ci
npm run dev
```
Open `http://localhost:5173` in your browser.

export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="spinner" />
      <span>Loading dashboard module...</span>
    </div>
  );
}

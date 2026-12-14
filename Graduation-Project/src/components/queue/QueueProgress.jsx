export default function QueueProgress({ value, label }) {
  return (
    <div>
      <div className="d-flex justify-content-between small fw-semibold mb-1">
        <span>{label}</span><span>{value}%</span>
      </div>
      <div className="progress" style={{ height: 10 }} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin="0" aria-valuemax="100">
        <div className="progress-bar bg-primary" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

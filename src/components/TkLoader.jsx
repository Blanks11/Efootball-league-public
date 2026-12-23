import './tkLoader.css'

export default function TkLoader({ label = 'Loading…' }) {
  return (
    <div className="tk-loader" role="status">
      <div className="tk-stage" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`tk-bar tk-bar${n}`}>
            {[-4, -1, 2, 4].map((z) => <i key={z} style={{ transform: `translateZ(${z}px)` }} />)}
            <b><em>{n}</em><u /></b>
          </div>
        ))}
      </div>
      <p>{label}</p>
    </div>
  )
}

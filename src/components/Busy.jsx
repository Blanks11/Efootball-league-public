import TkLoader from './TkLoader'
import './busy.css'

export default function Busy() {
  return <span className="tk-mini"><TkLoader /></span>
}

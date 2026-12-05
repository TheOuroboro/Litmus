import { Link, useLocation } from 'react-router-dom';

export default function Header() {
  const { pathname } = useLocation();
  return (
    <header className="header">
      <Link to="/" className="logo" aria-label="Litmus home">
        <span className="logo-mark">L</span>
        <span className="logo-word">LITMUS</span>
      </Link>
      {pathname !== '/analyse' && (
        <Link to="/analyse" className="btn btn-ghost btn-sm">
          Analyse →
        </Link>
      )}
    </header>
  );
}

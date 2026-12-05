import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import Logo from './Logo';

const LINKS = [
  { id: 'how', label: 'How it works' },
  { id: 'features', label: 'Features' },
  { id: 'who', label: "Who it's for" },
  { id: 'faq', label: 'FAQs' },
];

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function goTo(id: string) {
    setOpen(false);
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    if (pathname !== '/') {
      navigate('/');
      setTimeout(scroll, 60);
    } else scroll();
  }

  return (
    <header className={`nav-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="nav" aria-label="Main">
        <Link to="/" aria-label="Litmus home">
          <Logo />
        </Link>

        <div className={`nav-links ${open ? 'is-open' : ''}`}>
          {LINKS.map((l) => (
            <button key={l.id} type="button" className="nav-link" onClick={() => goTo(l.id)}>
              {l.label}
            </button>
          ))}
          <Link to="/analyse" className="btn btn-primary btn-sm nav-cta-mobile">
            Analyse my idea <ArrowRight size={16} />
          </Link>
        </div>

        <div className="nav-right">
          <Link to="/analyse" className="btn btn-primary btn-sm nav-cta">
            Analyse my idea <ArrowRight size={16} />
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
    </header>
  );
}

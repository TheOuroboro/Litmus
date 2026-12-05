import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo />
          <p>Stress-test your business idea in 30 seconds. Built by Team Litmus at the Claude Builder Club, University of Lagos.</p>
        </div>
        <p className="footer-note">
          Powered by Claude. Litmus output is AI-generated: use it to sharpen your thinking, not as financial advice.
        </p>
      </div>
    </footer>
  );
}

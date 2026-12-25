
import { Link } from "react-router-dom";
import { ArrowUpRight, Aperture, Globe } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              ORYN<span>.</span>
            </a>

            <p>
              Thoughtful spaces.
              <br />
              Timeless experiences.
            </p>
          </div>

          <div className="footer-column">
            <span className="footer-heading">EXPLORE</span>
            <a href="#home">Home</a>
            <a href="#about">About Studio</a>
            <a href="#services">Our Services</a>
            <Link to="/design-studio">3D Design Studio</Link>
            <a href="#contact">Contact</a>
          </div>

          <div className="footer-column">
  <span className="footer-heading">CONNECT</span>

  <a href="mailto:YOUR_EMAIL@example.com">
    Email Us <ArrowUpRight size={14} />
  </a>

  <a href="#" target="_blank" rel="noreferrer">
    <Aperture size={15} />
    Instagram
    <ArrowUpRight size={14} />
  </a>

  <a href="#" target="_blank" rel="noreferrer">
    <Globe size={15} />
    LinkedIn
    <ArrowUpRight size={14} />
  </a>
</div>

          <div className="footer-cta">
            <span className="footer-heading">HAVE A PROJECT IN MIND?</span>
            <a href="#contact" className="footer-contact-link">
              Let's talk <ArrowUpRight size={19} />
            </a>
            <p>Good spaces start with good conversations.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {currentYear} ORYN STUDIO. ALL RIGHTS RESERVED.</span>

          <span className="footer-credit">
            DESIGNED WITH INTENTION <span>✳</span>
          </span>

          <a href="#home" className="back-to-top">
            BACK TO TOP ↑
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

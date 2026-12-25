import { motion } from "motion/react";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  Aperture,
  Globe,
} from "lucide-react";
import type { FormEvent } from "react";

const Contact = () => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("name") || "");
    const email = String(formData.get("email") || "");
    const service = String(formData.get("service") || "");
    const message = String(formData.get("message") || "");

    const subject = encodeURIComponent(`Project Enquiry — ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nService: ${service}\n\nProject Details:\n${message}`
    );

    // Replace this with your studio's actual email address.
    window.location.href = `mailto:YOUR_EMAIL@example.com?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-container">
        <motion.div
          className="contact-intro"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
        >
          <span className="section-kicker">GET IN TOUCH</span>

          <h2>
            Let's create
            <br />
            something <span>meaningful.</span>
          </h2>

          <p className="contact-description">
            Every remarkable space begins with a conversation. Tell us about
            your vision, and let's explore how we can bring it to life.
          </p>

          <div className="contact-details">
            <a href="mailto:YOUR_EMAIL@example.com" className="contact-detail">
              <span className="contact-detail-icon">
                <Mail size={18} />
              </span>
              <span>
                <small>Email us</small>
                <strong>YOUR_EMAIL@example.com</strong>
              </span>
              <ArrowUpRight size={17} />
            </a>

            <a href="tel:+910000000000" className="contact-detail">
              <span className="contact-detail-icon">
                <Phone size={18} />
              </span>
              <span>
                <small>Call us</small>
                <strong>+91 00000 00000</strong>
              </span>
              <ArrowUpRight size={17} />
            </a>

            <div className="contact-detail">
              <span className="contact-detail-icon">
                <MapPin size={18} />
              </span>
              <span>
                <small>Our studio</small>
                <strong>Your City, India</strong>
              </span>
            </div>
          </div>

         <div className="contact-socials">
            <span>FOLLOW OUR WORK</span>

            <a href="#" aria-label="Instagram" target="_blank" rel="noreferrer">
                <Aperture size={18} />
            </a>

            <a href="#" aria-label="LinkedIn" target="_blank" rel="noreferrer">
                <Globe size={18} />
            </a>
        </div>
        </motion.div>

        <motion.div
          className="contact-form-wrapper"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <div className="contact-form-heading">
            <span>01 / PROJECT ENQUIRY</span>
            <h3>Tell us about your project.</h3>
            <p>Share a few details and we'll take it from there.</p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-row">
              <label>
                Your Name
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                />
              </label>
            </div>

            <label>
              Service You're Interested In
              <select name="service" defaultValue="" required>
                <option value="" disabled>
                  Select a service
                </option>
                <option value="Residential Interiors">Residential Interiors</option>
                <option value="Commercial Spaces">Commercial Spaces</option>
                <option value="Space Planning & Styling">Space Planning & Styling</option>
                <option value="Kitchen & Dining Design">Kitchen & Dining Design</option>
                <option value="Lighting & Material Selection">Lighting & Material Selection</option>
                <option value="Renovation & Restoration">Renovation & Restoration</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label>
              Tell Us About Your Project
              <textarea
                name="message"
                rows={4}
                placeholder="A little about your space, ideas, requirements..."
                required
              />
            </label>

            <button type="submit" className="contact-submit">
              Send Enquiry
              <ArrowUpRight size={18} />
            </button>

            <p className="contact-form-note">
              Your enquiry will open in your default email application.
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;


import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

const services = [
  {
    number: "01",
    title: "Residential Interiors",
    description:
      "Personalized living spaces designed around comfort, character and the way you live.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1000",
    alt: "Elegant modern residential living room",
  },
  {
    number: "02",
    title: "Commercial Spaces",
    description:
      "Thoughtful environments that express your brand and create meaningful experiences.",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=1000",
    alt: "Contemporary commercial interior",
  },
  {
    number: "03",
    title: "Space Planning & Styling",
    description:
      "Balanced layouts, refined materials and carefully selected details that bring spaces together.",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=1000",
    alt: "Refined interior styling",
  },
  {
    number: "04",
    title: "Kitchen & Dining Design",
    description:
      "Functional kitchens and inviting dining spaces shaped around everyday living.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000",
    alt: "Contemporary kitchen and dining space",
  },
  {
    number: "05",
    title: "Lighting & Material Selection",
    description:
      "Carefully selected textures, finishes and lighting that bring depth and atmosphere to interiors.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1000",
    alt: "Interior materials and lighting",
  },
  {
    number: "06",
    title: "Renovation & Restoration",
    description:
      "Reimagining existing spaces through considered updates, refined finishes and thoughtful details.",
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?q=80&w=1000",
    alt: "Renovated contemporary interior",
  },
];

function Services() {
  const [activePage, setActivePage] = useState(0);

    const servicesPerPage = 3;
    const totalPages = Math.ceil(services.length / servicesPerPage);

    const visibleServices = services.slice(
    activePage * servicesPerPage,
    (activePage + 1) * servicesPerPage
    );

    const previousSlide = () => {
    setActivePage((current) => Math.max(0, current - 1));
    };

    const nextSlide = () => {
    setActivePage((current) =>
        Math.min(totalPages - 1, current + 1)
    );
    };

  return (
    <section id="services" className="services-section">
      <div className="services-container">

        <motion.div
          className="services-heading"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <div>
            <div className="section-kicker-wrap">
              <span className="section-kicker-line" />
              <p className="services-kicker">What We Do</p>
            </div>

            <h2 className="services-title">
              Spaces shaped around
              <span> the way you live.</span>
            </h2>
          </div>

          <div className="services-intro-area">
            <p className="services-intro">
              From intimate homes to inspiring workspaces, we bring
              architecture, materials and thoughtful details together
              to create places that feel right.
            </p>

            {/* Slider Controls */}
            <div className="services-controls">
                <button
                type="button"
                onClick={previousSlide}
                className="service-arrow"
                aria-label="Previous services"
                disabled={activePage === 0}
                >
                <ArrowLeft size={19} />
                </button>

                <span className="services-counter">
  {String(activePage * servicesPerPage + 1).padStart(2, "0")}
  {" – "}
  {String(Math.min((activePage + 1) * servicesPerPage, services.length)).padStart(2, "0")}
</span>

                <button
                type="button"
                onClick={nextSlide}
                className="service-arrow"
                aria-label="Next services"
                disabled={activePage === totalPages - 1}
                >
                <ArrowRight size={19} />
                </button>
            </div>
          </div>
        </motion.div>

        {/* Service Carousel */}
        <div className="services-grid">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleServices.map((service, _index) => (
              <motion.article
                key={service.number}
                className="service-card"
                initial={{ opacity: 0, x: 35 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -35 }}
                transition={{ duration: 0.35 }}
              >
                <a
                  href="#contact"
                  className="service-image-link"
                  aria-label={`Discuss ${service.title}`}
                >
                  <div className="service-image">
                    <img
                      src={service.image}
                      alt={service.alt}
                      loading="lazy"
                    />
                  </div>
                </a>

                <div className="service-content">
                  <div className="service-meta">
                    <span>{service.number}</span>
                    <span className="service-meta-line" />
                    <span>ORYN STUDIO</span>
                  </div>

                  <h3>{service.title}</h3>
                  <p>{service.description}</p>

                  <a href="#contact" className="service-link">
                    Discuss Your Project
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        <div className="services-footer">
          <p>Every space begins with an idea.</p>
          <a href="#contact">
            Let's create yours
            <ArrowUpRight size={17} />
          </a>
        </div>

      </div>
    </section>
  );
}

export default Services;

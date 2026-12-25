
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

const principles = [
  {
    number: "01",
    title: "Thoughtful Design",
    description:
      "Every detail is considered to create spaces with purpose and personality.",
  },
  {
    number: "02",
    title: "Timeless Aesthetics",
    description:
      "We embrace natural materials, balanced proportions and enduring elegance.",
  },
  {
    number: "03",
    title: "Personal Expression",
    description:
      "Each space reflects the lifestyle, character and vision of the people within it.",
  },
];

function About() {
  return (
    <section id="about" className="about-section">
      <div className="about-container">

        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="about-heading"
        >
          <div className="section-kicker-wrap">
            <span className="section-kicker-line" />
            <p className="section-kicker">About Our Studio</p>
          </div>

          <h2 className="section-heading">
            Creating spaces with
            <span className="section-heading-accent">
              {" "}meaning and intention.
            </span>
          </h2>
        </motion.div>

        {/* Main Content */}
        <div className="about-grid">

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            className="about-visual"
          >
            <div className="about-image-wrap">
              <motion.img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200"
                alt="Contemporary interior with natural materials"
                whileHover={{ scale: 1.035 }}
                transition={{ duration: 0.7 }}
                loading="lazy"
              />
            </div>

            <div className="about-image-accent">
              <span>Designed to belong.</span>
            </div>
          </motion.div>

          {/* Studio Information */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="about-information"
          >
            <p className="about-copy">
              Oryn Studio is a home planning, building design, and architecture
              platform built for homeowners, architects, designers, and
              construction professionals alike.
            </p>

            <p className="about-copy">
              We bring together thoughtful planning, refined materials
              and considered details to create interiors that feel
              personal, balanced and timeless.
            </p>

            {/* Design Principles */}
            <div className="principle-list">
              {principles.map((item, index) => (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                  }}
                  className="principle-row"
                >
                  <span className="principle-number">
                    {item.number}
                  </span>

                  <div>
                    <h3 className="principle-title">
                      {item.title}
                    </h3>

                    <p className="principle-description">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <a
              href="#services"
              className="about-explore"
            >
              Discover Our Approach
              <ArrowUpRight size={17} />
            </a>
          </motion.div>
        </div>
        
      </div>
    </section>
  );
}

export default About;

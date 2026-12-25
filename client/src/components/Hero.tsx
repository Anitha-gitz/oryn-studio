
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDown } from 'lucide-react';

function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex items-center justify-center overflow-hidden py-16 sm:py-20 m-5 rounded-lg shadow-lg"
    >
      {/* Animated Background */}
      <motion.div
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{
          duration: 2.5,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="hero-background absolute inset-0"
      />

      {/* Overlays */}
      <div className="hero-overlay absolute inset-0" />
      <div className="hero-gradient absolute inset-0" />

      {/* Hero Content */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-6 text-center">

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex items-center justify-center gap-3 sm:gap-4 mb-8"
        >
          <span className="hero-eyebrow-line w-6 sm:w-8 h-px shrink-0" />

          <p className="hero-eyebrow text-[10px] sm:text-xs md:text-sm uppercase tracking-[0.25em] sm:tracking-[0.35em]">
            Home Planning, Architecture & 3D Visualization
          </p>

          <span className="hero-eyebrow-line w-6 sm:w-8 h-px shrink-0" />
        </motion.div>

        {/* Main Heading */}
        <h1 className="hero-heading text-[clamp(2.5rem,8vw,5rem)] md:text-7xl lg:text-8xl font-medium leading-[1.08] tracking-tight">

          <motion.span
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 1,
              delay: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="block"
          >
            Designing Spaces
          </motion.span>

          <motion.span
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 1,
              delay: 0.75,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="hero-heading-accent block italic"
          >
            That Tell Your Story
          </motion.span>

        </h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="hero-description mt-6 sm:mt-8 max-w-xl mx-auto text-sm sm:text-base md:text-lg leading-relaxed"
        >
          We help homeowners, architects, and builders plan complete homes
          and buildings in 2D and 3D — from floor plans and multi-floor
          structures to roofs, balconies, materials, and finished interiors.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
        >

          {/* Primary CTA */}
          <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
            <Link
              to="/design-studio"
              className="hero-primary group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 sm:px-8 py-3.5 text-sm"
            >
              Open 3D Design Studio

              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </motion.div>

          {/* Secondary CTA */}
          <motion.a
            href="#contact"
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            className="hero-secondary group w-full sm:w-auto inline-flex items-center justify-center gap-4 px-7 sm:px-8 py-4 text-sm"
          >
            Start a Project

            <ArrowUpRight
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </motion.a>

        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="hero-scroll hidden sm:flex absolute bottom-7 left-1/2 -translate-x-1/2 flex-col items-center gap-3"
        aria-label="Scroll to about section"
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">
          Scroll to Explore
        </span>

        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <ArrowDown size={18} strokeWidth={1.5} />
        </motion.div>
      </motion.a>

    </section>
  );
}

export default Hero;

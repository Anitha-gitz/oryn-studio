import { motion } from "motion/react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Box,
  Layers,
  Compass,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import ConstructionVideo from "../design-studio/components/ConstructionVideo";

const highlights = [
  {
    icon: Layers,
    title: "Live 2D Floor Plans",
    desc: "Precision grid snapping, multi-room layouts, wall drawing, and instant door/window openings.",
    accent: "#67b3ff",
  },
  {
    icon: Box,
    title: "Real-Time 3D Engine",
    desc: "True 3D walls, PBR textures, lighting moods, and direct drag or Transform Gizmo editing.",
    accent: "#f8be38",
  },
  {
    icon: Compass,
    title: "First-Person Walkthrough",
    desc: "Orbit, pan, zoom to any object, or walk straight through your designed interior using WASD.",
    accent: "#BFD8EF",
  },
  {
    icon: SlidersHorizontal,
    title: "Instant 2D ↔ 3D Sync",
    desc: "Every move, rotation, color pick, and resize updates both views simultaneously in real time.",
    accent: "#ad084d",
  },
];

const stats = [
  { value: "2D + 3D", label: "Synchronized CAD Workspace" },
  { value: "25+", label: "Procedural & GLB Assets" },
  { value: "11", label: "Architectural PBR Materials" },
  { value: "4", label: "Dynamic Lighting Moods" },
];

export default function StudioShowcase() {
  return (
    <section
      id="studio-preview"
      className="relative overflow-hidden border-y border-white/10 bg-[#21151B] px-5 py-24 md:px-10 lg:px-16"
    >
      {/* Subtle architectural blueprint grid overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #BFD8EF 1px, transparent 1px), linear-gradient(to bottom, #BFD8EF 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Ambient radial accents honoring ORYN palette */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-[#860239]/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#67b3ff]/12 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Heading Row */}
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-9 bg-[#f8be38]" />
              <span className="text-[11px] font-semibold tracking-[0.26em] text-[#f8be38] uppercase">
                Complete Building & Home Planning Studio
              </span>
            </div>

            <h2 className="font-serif text-4xl leading-[1.08] font-medium text-[#F8F7F5] md:text-5xl lg:text-6xl">
              Plan in 2D.
              <span className="block italic text-[#f8be38]">
                Experience in real 3D.
              </span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="flex flex-col items-start gap-5 lg:col-span-5 lg:items-end lg:text-right"
          >
            <p className="max-w-md text-sm leading-7 text-white/68 md:text-base">
              Draft accurate architectural floor plans, drag furniture and
              finishes straight into 3D space, and adjust lighting, colors, and
              layouts with effortless precision.
            </p>
            <Link
              to="/design-studio/intro"
              className="group inline-flex items-center gap-3 rounded-lg bg-[#f8be38] px-7 py-3.5 text-sm font-semibold text-[#21151B] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#ffcf5d]"
            >
              <Sparkles size={15} />
              Start Designing
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </motion.div>
        </div>

        {/* Construction Time-Lapse Video Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="relative mt-12 h-64 overflow-hidden rounded-2xl border border-white/12 shadow-2xl sm:h-80 lg:h-[360px]"
        >
          <ConstructionVideo durationSec={11.5} loop />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#170e13]/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-5 flex items-center gap-2 rounded-full border border-white/15 bg-[#170e13]/75 px-3 py-1 text-[11px] text-[#DCEBFA] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#f8be38]" />
            <span>Foundation to Finished Home · Interactive 2D & 3D Studio</span>
          </div>
        </motion.div>

        {/* Architectural Feature Cards */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className="group rounded-xl border border-white/12 bg-white/[0.035] p-6 backdrop-blur-sm transition-colors hover:border-[#f8be38]/50 hover:bg-white/[0.06]"
              >
                <div
                  className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#170e13]"
                  style={{ color: item.accent }}
                >
                  <Icon size={20} />
                </div>
                <h3 className="font-serif text-2xl font-medium text-[#F8F7F5]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/60">
                  {item.desc}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* Stats Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.15 }}
          className="mt-12 grid grid-cols-2 gap-6 rounded-xl border border-white/10 bg-[#170e13]/75 px-6 py-7 backdrop-blur-md md:grid-cols-4"
        >
          {stats.map((s) => (
            <div key={s.label} className="text-center md:text-left">
              <p className="font-serif text-3xl font-semibold text-[#f8be38] md:text-4xl">
                {s.value}
              </p>
              <p className="mt-1 text-xs tracking-wide text-[#BFD8EF]/80">
                {s.label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

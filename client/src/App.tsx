import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Services from "./components/Services";
import StudioShowcase from "./components/StudioShowcase";
import AIStudio from "./components/ai-studio/AIStudio";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import DesignStudio from "./design-studio/pages/DesignStudio";
import MyProjects from "./design-studio/pages/MyProjects";

function LandingPage() {
  return (
    <main className="min-h-screen bg-[#443c40]">
      <Navbar />
      <Hero />
      <About />
      <Services />
      <StudioShowcase />
      <AIStudio />
      <Contact />
      <Footer />
    </main>
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/design-studio" element={<DesignStudio />} />
        <Route path="/design-studio/projects" element={<MyProjects />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

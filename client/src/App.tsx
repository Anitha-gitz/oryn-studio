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
import StudioIntro from "./design-studio/pages/StudioIntro";
import StudioTutorial from "./design-studio/pages/StudioTutorial";
import StudioAuth from "./design-studio/pages/StudioAuth";
import { getStoredToken } from "./design-studio/services/api";

const TUTORIAL_KEY = "oryn_tutorial_completed_v1";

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

function ProtectedStudioRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = Boolean(getStoredToken());
  if (isAuthenticated) return <>{children}</>;

  const completedTutorial = (() => {
    try {
      return localStorage.getItem(TUTORIAL_KEY) === "1";
    } catch {
      return false;
    }
  })();

  return (
    <Navigate
      to={completedTutorial ? "/design-studio/auth" : "/design-studio/intro"}
      replace
    />
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/design-studio/intro" element={<StudioIntro />} />
        <Route path="/design-studio/tutorial" element={<StudioTutorial />} />
        <Route path="/design-studio/auth" element={<StudioAuth />} />
        <Route
          path="/design-studio"
          element={
            <ProtectedStudioRoute>
              <DesignStudio />
            </ProtectedStudioRoute>
          }
        />
        <Route
          path="/design-studio/projects"
          element={
            <ProtectedStudioRoute>
              <MyProjects />
            </ProtectedStudioRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

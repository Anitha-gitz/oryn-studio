import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LogIn, UserPlus, PlayCircle } from "lucide-react";
import { api, setStoredToken } from "../services/api";

export default function StudioAuth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === "register"
          ? await api.register(name.trim(), email.trim(), password)
          : await api.login(email.trim(), password);
      setStoredToken(res.token);
      navigate("/design-studio", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach backend API. Ensure server & MongoDB are running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#180f14] px-4 py-10 text-[#F8F7F5]">
      <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#21151B] p-7 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/55 transition hover:text-[#f8be38]"
          >
            <ArrowLeft size={14} /> Home
          </Link>
          <Link
            to="/design-studio/tutorial"
            className="inline-flex items-center gap-1.5 text-xs text-[#BFD8EF] transition hover:text-[#f8be38]"
          >
            <PlayCircle size={14} /> Replay Tutorial
          </Link>
        </div>

        <div className="mb-6">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-[#f8be38] uppercase">
            ORYN STUDIO
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-medium text-[#F8F7F5]">
            {mode === "login" ? "Welcome back" : "Create your studio account"}
          </h1>
          <p className="mt-1.5 text-xs text-white/60">
            Sign in to enter the 2D & 3D Design Studio and save projects to MongoDB.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-[11px] text-white/65">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-white/15 bg-[#160e12] px-3 py-2.5 text-xs text-white outline-none focus:border-[#f8be38]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] text-white/65">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="designer@example.com"
              className="w-full rounded-lg border border-white/15 bg-[#160e12] px-3 py-2.5 text-xs text-white outline-none focus:border-[#f8be38]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-white/65">Password</label>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-white/15 bg-[#160e12] px-3 py-2.5 text-xs text-white outline-none focus:border-[#f8be38]"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-400/30 bg-red-950/35 px-3 py-2 text-[11px] text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#f8be38] py-2.5 text-xs font-semibold text-[#21151B] transition hover:bg-[#ffcf5d] disabled:opacity-60"
          >
            {mode === "login" ? <LogIn size={14} /> : <UserPlus size={14} />}
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In & Enter Studio"
                : "Create Account & Enter Studio"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setMode(mode === "login" ? "register" : "login");
          }}
          className="mt-5 w-full text-center text-xs text-[#BFD8EF] transition hover:text-[#f8be38]"
        >
          {mode === "login"
            ? "New to ORYN Studio? Create an account"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}

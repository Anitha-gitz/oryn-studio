import { useState } from "react";
import { X, LogIn, UserPlus } from "lucide-react";
import { api, setStoredToken } from "../services/api";
import type { AuthUser } from "../types/design.types";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
}

const AuthModal = ({ open, onClose, onAuthenticated }: AuthModalProps) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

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
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-xl border border-white/15 bg-[#21151B] p-6 text-white shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl">
              {mode === "login" ? "Sign In" : "Create Account"}
            </h2>
            <p className="text-[11px] text-white/50">
              Sync your ORYN Studio projects to MongoDB.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-[10px] text-white/60">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border border-white/15 bg-[#1a1015] px-3 py-2 text-xs text-white outline-none focus:border-[#f8be38]"
                placeholder="Anitha"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-[10px] text-white/60">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-white/15 bg-[#1a1015] px-3 py-2 text-xs text-white outline-none focus:border-[#f8be38]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] text-white/60">Password</label>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-white/15 bg-[#1a1015] px-3 py-2 text-xs text-white outline-none focus:border-[#f8be38]"
              placeholder="••••••"
            />
          </div>

          {error && (
            <p className="rounded border border-red-400/30 bg-red-950/30 px-3 py-2 text-[11px] text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded bg-[#f8be38] py-2.5 text-xs font-semibold text-[#21151B] transition hover:bg-[#ffcf5d] disabled:opacity-60"
          >
            {mode === "login" ? <LogIn size={14} /> : <UserPlus size={14} />}
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setMode(mode === "login" ? "register" : "login");
          }}
          className="mt-4 w-full text-center text-[11px] text-[#BFD8EF] hover:text-[#f8be38]"
        >
          {mode === "login"
            ? "New to ORYN Studio? Create an account"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
};

export default AuthModal;

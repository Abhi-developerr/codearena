import { useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { ArrowRight, Code2, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useAuth } from "../context/authContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { session, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (session) return <Navigate to="/problems" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Passwords match nahi karte.");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await register({ name: name.trim(), email: email.trim(), password });
      } else {
        await login({ email: email.trim(), password });
      }

      navigate(
        location.state?.from || searchParams.get("from") || "/problems",
        { replace: true }
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          (requestError.request && !requestError.response
            ? "API se response nahi mila. Backend aur CORS settings check karein."
            : isRegister
              ? "Account create nahi ho saka. Details check karke phir try karein."
              : "Email ya password sahi nahi hai.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -left-36 -top-40 size-[30rem] rounded-full bg-green-500/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 size-[32rem] rounded-full bg-cyan-500/[0.07] blur-[120px]" />

      <div className="relative w-full max-w-md">
        <Link to="/problems" className="mb-8 flex items-center justify-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-green-400 text-gray-950 shadow-lg shadow-green-500/20">
            <Code2 size={24} strokeWidth={2.5} />
          </span>
          <span className="text-2xl font-bold tracking-tight">CodeArena</span>
        </Link>

        <section className="rounded-2xl border border-arena-border bg-arena-panel/90 p-6 shadow-2xl shadow-black/20 sm:p-8">
          <div className="mb-7">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-green-400">
              Your next challenge awaits
            </p>
            <h1 className="text-2xl font-bold">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-2 text-sm leading-6 text-arena-muted">
              {isRegister
                ? "Join CodeArena and start practicing coding problems."
                : "Sign in to continue solving and track your progress."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Name</span>
                <span className="flex items-center gap-3 rounded-xl border border-arena-border bg-arena-bg px-3.5 focus-within:border-green-400/70">
                  <UserRound size={17} className="text-arena-muted" />
                  <input
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Email</span>
              <span className="flex items-center gap-3 rounded-xl border border-arena-border bg-arena-bg px-3.5 focus-within:border-green-400/70">
                <Mail size={17} className="text-arena-muted" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-200">Password</span>
              <span className="flex items-center gap-3 rounded-xl border border-arena-border bg-arena-bg px-3.5 focus-within:border-green-400/70">
                <LockKeyhole size={17} className="text-arena-muted" />
                <input
                  type="password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  required
                  minLength={isRegister ? 8 : undefined}
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isRegister ? "At least 8 characters" : "Your password"}
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                />
              </span>
            </label>

            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Confirm password</span>
                <span className="flex items-center gap-3 rounded-xl border border-arena-border bg-arena-bg px-3.5 focus-within:border-green-400/70">
                  <LockKeyhole size={17} className="text-arena-muted" />
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repeat your password"
                    className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-slate-600"
                  />
                </span>
              </label>
            )}

            {error && (
              <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-400 px-4 py-3 font-semibold text-gray-950 transition hover:bg-green-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  {isRegister ? "Creating account..." : "Signing in..."}
                </>
              ) : (
                <>
                  {isRegister ? "Create account" : "Sign in"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-arena-muted">
            {isRegister ? "Already have an account?" : "New to CodeArena?"}{" "}
            <Link
              to={isRegister ? "/login" : "/register"}
              className="font-semibold text-green-400 hover:text-green-300"
            >
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}

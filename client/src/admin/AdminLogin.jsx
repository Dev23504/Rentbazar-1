
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

const API = (
  import.meta.env.VITE_API_URL ||
  "https://rentbazar-backend-dev.onrender.com"
).replace(/\/$/, "");

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to login.");
      }

      const token =
        data.token ||
        data.accessToken ||
        data.user?.token;

      const user =
        data.user ||
        data.data?.user;

      if (!token || !user) {
        throw new Error("Invalid login response from server.");
      }

      if (user.role !== "admin") {
        throw new Error(
          "Access denied. Only administrator accounts can access this panel."
        );
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(new Event("authChanged"));

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
          <ShieldCheck size={32} />
        </div>

        <div className="mt-5 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            RentBazar Admin
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Sign in with your administrator account
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-6">
          <label
            htmlFor="admin-email"
            className="block text-sm font-semibold text-slate-700"
          >
            Email Address
          </label>

          <input
            id="admin-email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="mt-4">
          <label
            htmlFor="admin-password"
            className="block text-sm font-semibold text-slate-700"
          >
            Password
          </label>

          <div className="mt-2 flex items-center rounded-xl border border-slate-300 pr-3 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl px-4 py-3 outline-none"
            />

            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="text-slate-500 transition hover:text-indigo-600"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !email.trim() || !password}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Signing in...
            </>
          ) : (
            "Admin Login"
          )}
        </button>

        <p className="mt-6 text-center text-xs text-slate-400">
          Authorized administrator access only
        </p>
      </form>
    </div>
  );
}

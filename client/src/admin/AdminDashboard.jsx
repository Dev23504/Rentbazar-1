
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  CalendarCheck,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  RefreshCw,
  IndianRupee,
} from "lucide-react";

const API = (
  import.meta.env.VITE_API_URL ||
  "https://rentbazar-backend-dev.onrender.com"
).replace(/\/$/, "");

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login as admin.");
      }

      const response = await fetch(`${API}/api/admin/dashboard`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load dashboard.");
      }

      if (!data.stats) {
        throw new Error("Dashboard statistics not received from server.");
      }

      setStats(data.stats);
    } catch (err) {
      console.error("ADMIN DASHBOARD ERROR:", err);
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const cards = [
    {
      label: "Total Users",
      key: "totalUsers",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Total Bookings",
      key: "totalBookings",
      icon: CalendarCheck,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Pending KYC",
      key: "pendingKYC",
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      label: "Verified KYC",
      key: "verifiedKYC",
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Rejected KYC",
      key: "rejectedKYC",
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Total Revenue",
      key: "totalRevenue",
      icon: IndianRupee,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      currency: true,
    },
  ];

  const links = [
    {
      to: "/admin/kyc",
      label: "Review KYC",
      icon: ShieldCheck,
    },
    {
      to: "/admin/users",
      label: "Manage Users",
      icon: Users,
    },
    {
      to: "/admin/bookings",
      label: "Manage Bookings",
      icon: CalendarCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              RentBazar Administration
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-slate-500">
              Manage users, bookings and identity verification.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh Dashboard
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ label, key, icon: Icon, color, bg, currency }) => (
            <div
              key={key}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-slate-500">{label}</p>

                <div className={`rounded-xl p-3 ${bg}`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-900">
                {loading && !stats
                  ? "..."
                  : currency
                  ? `₹${Number(stats?.[key] || 0).toLocaleString("en-IN")}`
                  : Number(stats?.[key] || 0).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-400 hover:shadow-md"
            >
              <span className="flex items-center gap-3 font-semibold text-slate-800">
                <Icon className="h-5 w-5 text-indigo-600" />
                {label}
              </span>

              <ArrowRight className="h-5 w-5 text-slate-400" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

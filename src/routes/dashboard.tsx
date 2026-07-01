import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Bell,
  Search,
  ArrowLeft,
  Moon,
  Sun,
} from "lucide-react";
import { MiraLogo } from "@/components/mira/MiraLogo";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Clinical Dashboard — MIRA" },
      { name: "description", content: "MIRA clinical dashboard for patient records and AI-driven biomarker analysis." },
    ],
  }),
  component: DashboardLayout,
});

const navItems: Array<{ to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }> = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/patients", label: "All Patients", icon: Users },
  { to: "/dashboard/add", label: "Add Patient", icon: UserPlus },
];

function DashboardLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") {
      setTheme(saved);
      return;
    }
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="relative min-h-screen flex bg-lab overflow-hidden">
      {/* ambient medical backdrop */}
      <div className="pointer-events-none absolute inset-0 opacity-80" style={{ background: "radial-gradient(circle at top left, rgba(6, 182, 212, 0.14), transparent 24%), radial-gradient(circle at bottom right, rgba(99, 102, 241, 0.12), transparent 20%)" }} />
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-20" />
      <div className="pointer-events-none absolute -top-32 left-1/3 h-[480px] w-[480px] rounded-full bg-cyan/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[520px] w-[520px] rounded-full bg-indigo/15 blur-3xl" />
      <div className="pointer-events-none absolute top-28 left-12 h-28 w-28 rounded-3xl border border-cyan/20 bg-cyan/10 blur-2xl" />
      <div className="pointer-events-none absolute bottom-24 right-12 h-28 w-28 rounded-3xl border border-indigo/20 bg-indigo/10 blur-2xl" />
      <div className="pointer-events-none absolute inset-x-0 top-[28%] h-28 opacity-20">
        <svg className="h-full w-full" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M0 60 L180 60 L210 40 L240 80 L260 20 L280 70 L320 60 L360 60 L380 40 L400 80 L420 20 L440 60 L620 60 L650 50 L680 70 L720 30 L760 90 L800 60 L1200 60" />
        </svg>
      </div>

      <aside className="relative z-10 hidden md:flex w-64 shrink-0 flex-col border-r bg-background/80 backdrop-blur-xl">
        <div className="p-5 border-b">
          <MiraLogo />
        </div>
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-ink text-white shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-ink transition"
          >
            <ArrowLeft className="h-3 w-3" /> Back to home
          </Link>
        </div>
      </aside>

      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b bg-background/70 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-6 h-16">
            <div className="md:hidden"><MiraLogo /></div>
            <div className="hidden md:flex flex-1 max-w-md items-center gap-2 rounded-full border bg-lab px-4 py-2 text-sm text-muted-foreground">
              <Search className="h-4 w-4" />
              <input className="bg-transparent outline-none w-full" placeholder="Search patients, biomarkers, or diagnoses…" />
              <kbd className="font-mono text-[10px] border rounded px-1.5 py-0.5">⌘K</kbd>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
                className="relative h-9 w-9 grid place-items-center rounded-full border hover:bg-secondary transition"
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              >
                {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
              <span className="hidden sm:inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-stable animate-mira-pulse" />
                All Systems Operational
              </span>
              <button className="relative h-9 w-9 grid place-items-center rounded-full border hover:bg-secondary transition" aria-label="Notifications">
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-risk animate-mira-pulse" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Home, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { appData } from "@/lib/app-data";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type AuthSearch = { mode?: string | undefined; role?: string | undefined };

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    mode: typeof search['mode'] === "string" ? search['mode'] : undefined,
    role: typeof search['role'] === "string" ? search['role'] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in or create an account — HouseHunt" },
      {
        name: "description",
        content:
          "Access your HouseHunt account as a tenant, landlord or admin to manage rentals, listings and tour requests.",
      },
      { property: "og:title", content: "Sign in or create an account — HouseHunt" },
      {
        property: "og:description",
        content: "Access your HouseHunt account as a tenant, landlord or admin.",
      },
    ],
  }),
  component: AuthPage,
});

const ROLE_OPTIONS: { value: AppRole; label: string; blurb: string }[] = [
  { value: "tenant", label: "Tenant", blurb: "Search homes and book tours" },
  { value: "landlord", label: "Landlord", blurb: "List and manage properties" },
  { value: "admin", label: "Admin", blurb: "Review listings and users" },
];

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();

  const [tab, setTab] = useState(search.mode === "register" ? "register" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedRole, setSelectedRole] = useState<AppRole>(
    (search.role as AppRole) ?? "tenant",
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate({
        to: role === "admin" ? "/admin" : role === "landlord" ? "/landlord" : "/dashboard",
        replace: true,
      });
    }
  }, [loading, user, role, navigate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await appData.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome back");
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await appData.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { full_name: fullName, role: selectedRole },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Account created — you're all set.");
  }

  async function handleGoogle() {
    setBusy(true);
    const { error } = await appData.auth.signInWithOAuth({ provider: "google" });

    if (error) {
      setBusy(false);
      toast.error(error.message || "Google sign-in failed. Please try again.");
    }
  }

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div className="hidden lg:block">
        <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <Home className="size-6" />
        </span>
        <h1 className="mt-6 text-4xl font-bold leading-tight">
          Renting, without the runaround.
        </h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          One account gets you verified listings, saved favourites, tour requests and —
          if you own property — a full owner dashboard.
        </p>
        <ul className="mt-8 space-y-3 text-sm text-muted-foreground">
          {ROLE_OPTIONS.map((r) => (
            <li key={r.value} className="flex gap-3">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
              <span>
                <span className="font-medium text-foreground">{r.label}</span> — {r.blurb}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="surface-panel mx-auto w-full max-w-md p-6 sm:p-8">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Sign in</TabsTrigger>
            <TabsTrigger value="register">Create account</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <Button type="submit" variant="accent" className="w-full" size="lg" disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : null} Sign in
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register" className="mt-6">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Morgan"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </div>
              <div className="space-y-2">
                <Label>I am a…</Label>
                <div className="grid gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setSelectedRole(r.value)}
                      className={cn(
                        "rounded-xl border border-border p-3 text-left transition-colors hover:bg-secondary",
                        selectedRole === r.value &&
                          "border-primary bg-primary/5 ring-1 ring-primary",
                      )}
                    >
                      <p className="text-sm font-semibold">{r.label}</p>
                      <p className="text-xs text-muted-foreground">{r.blurb}</p>
                    </button>
                  ))}
                </div>
              </div>
              <Button type="submit" variant="accent" className="w-full" size="lg" disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : null} Create account
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>

        <Button variant="outline" className="w-full" size="lg" onClick={handleGoogle} disabled={busy}>
          Continue with Google (demo)
        </Button>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing you agree to the HouseHunt terms.{" "}
          <Link to="/properties" className="underline underline-offset-2">
            Browse without an account
          </Link>
        </p>
      </div>
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  MapPin,
  ShieldCheck,
  CalendarCheck,
  Wallet,
  Building2,
  ArrowRight,
} from "lucide-react";
import { appData } from "@/lib/app-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyCard } from "@/components/PropertyCard";
import { PROPERTY_TYPES, type Property } from "@/lib/properties";
import heroImage from "@/assets/hero-home.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HouseHunt — Find your next rental home" },
      {
        name: "description",
        content:
          "Search verified apartments, villas and studios, request a tour in seconds, and manage every rental from one dashboard.",
      },
      { property: "og:title", content: "HouseHunt — Find your next rental home" },
      {
        property: "og:description",
        content:
          "Search verified apartments, villas and studios, request a tour in seconds, and manage every rental from one dashboard.",
      },
    ],
  }),
  component: Index,
});

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Every listing reviewed",
    body: "Nothing goes live until our team approves it, so the home you see is the home you get.",
  },
  {
    icon: CalendarCheck,
    title: "Tours in two clicks",
    body: "Pick a date, send a note, and the owner replies straight from their dashboard.",
  },
  {
    icon: Wallet,
    title: "Honest pricing",
    body: "Monthly rent up front. No hidden fees, no surprise service charges at signing.",
  },
  {
    icon: Building2,
    title: "Built for owners too",
    body: "List a property, track requests, and manage availability without spreadsheets.",
  },
];

function Index() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [type, setType] = useState("all");

  const { data: featured, isLoading } = useQuery({
    queryKey: ["featured-properties"],
    queryFn: async () => {
      const { data, error } = await appData
        .from("properties")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(6);
      if (error) throw error;
      return data as Property[];
    },
  });

  function runSearch(e: React.FormEvent) {
    e.preventDefault();
    navigate({
      to: "/properties",
      search: {
        ...(keyword ? { q: keyword } : {}),
        ...(type !== "all" ? { type } : {}),
      },
    });
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src={heroImage}
          alt="Warm modern rental home at golden hour"
          width={1920}
          height={1280}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-gradient absolute inset-0 opacity-85" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 md:py-32 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-1 text-xs font-medium text-primary-foreground backdrop-blur">
              <MapPin className="size-3.5" /> 12 cities · 1,400+ verified homes
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] text-primary-foreground sm:text-5xl md:text-6xl">
              Find a place that
              <span className="text-gradient-accent"> actually feels like home</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-primary-foreground/80 sm:text-lg">
              HouseHunt puts reviewed rentals, real owner contacts and tour booking in
              one place — for tenants, landlords and everyone in between.
            </p>
          </div>

          <form
            onSubmit={runSearch}
            className="mt-10 flex flex-col gap-3 rounded-2xl border border-primary-foreground/15 bg-card/95 p-3 shadow-[var(--shadow-lift)] backdrop-blur sm:flex-row sm:items-center lg:max-w-3xl"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="City, neighbourhood or listing name"
                className="h-11 border-0 pl-9 shadow-none focus-visible:ring-0"
              />
            </div>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="h-11 sm:w-44">
                <SelectValue placeholder="Any type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any type</SelectItem>
                {PROPERTY_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" variant="hero" size="lg" className="h-11">
              Search homes
            </Button>
          </form>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Featured homes</h2>
            <p className="mt-2 text-muted-foreground">
              Freshly approved listings from owners across our network.
            </p>
          </div>
          <Button variant="subtle" asChild>
            <Link to="/properties">
              Browse all <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-2xl" />
              ))
            : featured?.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">Why renters stay with us</h2>
            <p className="mt-2 text-muted-foreground">
              We removed the parts of renting that waste your weekend.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="surface-panel p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="hero-gradient overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold text-primary-foreground sm:text-4xl">
            Own a property? Fill it in days, not months.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
            List for free, get reviewed within a day, and handle every tour request from
            a single owner dashboard.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button variant="hero" size="lg" asChild>
              <Link to="/auth" search={{ mode: "register", role: "landlord" }}>
                List your property
              </Link>
            </Button>
            <Button variant="onDark" size="lg" asChild>
              <Link to="/properties">Explore rentals</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

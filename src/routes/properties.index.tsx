import { useMemo, useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { appData } from "@/lib/app-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PropertyCard } from "@/components/PropertyCard";
import { AMENITIES, PROPERTY_TYPES, formatPrice, type Property } from "@/lib/properties";
import { cn } from "@/lib/utils";

type PropertySearch = { q?: string | undefined; type?: string | undefined };

export const Route = createFileRoute("/properties/")({
  validateSearch: (search: Record<string, unknown>): PropertySearch => ({
    q: typeof search['q'] === "string" ? search['q'] : undefined,
    type: typeof search['type'] === "string" ? search['type'] : undefined,
  }),

  head: () => ({
    meta: [
      { title: "Browse rentals — HouseHunt" },
      {
        name: "description",
        content:
          "Filter verified rentals by location, price, property type and amenities. Apartments, villas, studios and family houses.",
      },
      { property: "og:title", content: "Browse rentals — HouseHunt" },
      {
        property: "og:description",
        content:
          "Filter verified rentals by location, price, property type and amenities on HouseHunt.",
      },
    ],
  }),
  component: BrowsePage,
});

const MAX_PRICE = 10000;

function BrowsePage() {
  const search = Route.useSearch();
  const [keyword, setKeyword] = useState(search.q ?? "");
  const [location, setLocation] = useState("");
  const [type, setType] = useState(search.type ?? "all");
  const [price, setPrice] = useState<number[]>([0, MAX_PRICE]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setKeyword(search.q ?? "");
    setType(search.type ?? "all");
  }, [search.q, search.type]);

  const { data, isLoading } = useQuery({
    queryKey: ["properties"],
    queryFn: async () => {
      const { data, error } = await appData
        .from("properties")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Property[];
    },
  });

  const results = useMemo(() => {
    let list = data ?? [];
    const k = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    if (k) {
      list = list.filter((p) =>
        [p.title, p.description, p.city, p.location].join(" ").toLowerCase().includes(k),
      );
    }
    if (loc) {
      list = list.filter((p) =>
        `${p.city} ${p.location}`.toLowerCase().includes(loc),
      );
    }
    if (type !== "all") list = list.filter((p) => p.type === type);
    list = list.filter(
      (p) => Number(p.price) >= price[0]! && Number(p.price) <= price[1]!,
    );
    if (amenities.length) {
      list = list.filter((p) => amenities.every((a) => p.amenities.includes(a)));
    }

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc") sorted.sort((a, b) => Number(b.price) - Number(a.price));
    return sorted;
  }, [data, keyword, location, type, price, amenities, sort]);

  function toggleAmenity(a: string) {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }

  function reset() {
    setKeyword("");
    setLocation("");
    setType("all");
    setPrice([0, MAX_PRICE]);
    setAmenities([]);
  }

  const activeCount =
    (keyword ? 1 : 0) +
    (location ? 1 : 0) +
    (type !== "all" ? 1 : 0) +
    amenities.length +
    (price[0] !== 0 || price[1] !== MAX_PRICE ? 1 : 0);

  const filterPanel = (
    <div className="space-y-7">
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or street"
        />
      </div>

      <div className="space-y-2">
        <Label>Property type</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setType("all")}
            className={cn(
              "rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-secondary",
              type === "all" && "border-primary bg-primary text-primary-foreground hover:bg-primary",
            )}
          >
            All
          </button>
          {PROPERTY_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              className={cn(
                "rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-secondary",
                type === t.value &&
                  "border-primary bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Monthly price</Label>
          <span className="text-xs text-muted-foreground">
            {formatPrice(price[0]!)} – {formatPrice(price[1]!)}
          </span>
        </div>
        <Slider
          value={price}
          onValueChange={setPrice}
          min={0}
          max={MAX_PRICE}
          step={100}
        />
      </div>

      <div className="space-y-3">
        <Label>Amenities</Label>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          {AMENITIES.map((a) => (
            <label key={a} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox
                checked={amenities.includes(a)}
                onCheckedChange={() => toggleAmenity(a)}
              />
              {a}
            </label>
          ))}
        </div>
      </div>

      <Button variant="subtle" className="w-full" onClick={reset}>
        Clear filters
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Browse rentals</h1>
          <p className="mt-2 text-muted-foreground">
            {isLoading ? "Loading homes…" : `${results.length} homes match your search`}
          </p>
        </div>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="price-asc">Price: low to high</SelectItem>
            <SelectItem value="price-desc">Price: high to low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="relative mt-6">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search by keyword, city or listing name"
          className="h-12 pl-10"
        />
      </div>

      <div className="mt-4 flex items-center gap-3 lg:hidden">
        <Button variant="outline" onClick={() => setFiltersOpen((v) => !v)}>
          <SlidersHorizontal className="size-4" /> Filters
          {activeCount ? <Badge className="ml-1">{activeCount}</Badge> : null}
        </Button>
        {activeCount ? (
          <Button variant="ghost" size="sm" onClick={reset}>
            <X className="size-4" /> Clear
          </Button>
        ) : null}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className={cn("lg:block", filtersOpen ? "block" : "hidden")}>
          <div className="surface-panel sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto p-5">
            {filterPanel}
          </div>
        </aside>

        <div>
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-2xl" />
              ))}
            </div>
          ) : results.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <div className="surface-panel grid place-items-center px-6 py-20 text-center">
              <h3 className="text-lg font-semibold">No homes match those filters</h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Try widening your price range or removing a couple of amenities.
              </p>
              <Button variant="subtle" className="mt-5" onClick={reset}>
                Reset filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

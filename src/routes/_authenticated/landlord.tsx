import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Plus, Trash2, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { appData } from "@/lib/app-data";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AMENITIES,
  FALLBACK_IMAGE,
  PROPERTY_TYPES,
  formatPrice,
} from "@/lib/properties";

export const Route = createFileRoute("/_authenticated/landlord")({
  head: () => ({
    meta: [
      { title: "Owner dashboard — HouseHunt" },
      {
        name: "description",
        content: "List new rentals, manage your portfolio and review tour requests on HouseHunt.",
      },
      { property: "og:title", content: "Owner dashboard — HouseHunt" },
      {
        property: "og:description",
        content: "List new rentals and manage tour requests.",
      },
    ],
  }),
  component: LandlordDashboard,
});

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-warning text-warning-foreground hover:bg-warning",
  approved: "bg-success text-success-foreground hover:bg-success",
  rejected: "bg-destructive text-destructive-foreground hover:bg-destructive",
  confirmed: "bg-success text-success-foreground hover:bg-success",
  cancelled: "bg-muted text-muted-foreground hover:bg-muted",
};

const EMPTY = {
  title: "",
  description: "",
  price: "",
  location: "",
  city: "",
  type: "apartment" as "apartment" | "villa" | "studio" | "house",
  bedrooms: "1",
  bathrooms: "1",
  area_sqft: "800",
  images: "",
};

function LandlordDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const { data: listings, isLoading } = useQuery({
    queryKey: ["my-listings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await appData
        .from("properties")
        .select("*")
        .eq("owner_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: requests } = useQuery({
    queryKey: ["owner-bookings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await appData
        .from("bookings")
        .select("*, properties!inner(id, title, owner_id)")
        .eq("properties.owner_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  function set<K extends keyof typeof EMPTY>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const imageList = form.images
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const { error } = await appData.from("properties").insert({
      owner_id: user.id,
      title: form.title,
      description: form.description,
      price: Number(form.price),
      location: form.location,
      city: form.city,
      type: form.type,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area_sqft: Number(form.area_sqft),
      amenities,
      images: imageList.length ? imageList : [FALLBACK_IMAGE],
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing submitted for review");
    setForm(EMPTY);
    setAmenities([]);
    void queryClient.invalidateQueries({ queryKey: ["my-listings"] });
  }

  async function remove(id: string) {
    const { error } = await appData.from("properties").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing deleted");
    void queryClient.invalidateQueries({ queryKey: ["my-listings"] });
  }

  async function setBookingStatus(id: string, status: "confirmed" | "cancelled") {
    const { error } = await appData.from("bookings").update({ status }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Request ${status}`);
    void queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Owner dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Publish new rentals and keep your portfolio up to date.
      </p>

      <Tabs defaultValue="listings" className="mt-8">
        <TabsList>
          <TabsTrigger value="listings">
            <Building2 className="mr-2 size-4" /> Listings
          </TabsTrigger>
          <TabsTrigger value="new">
            <Plus className="mr-2 size-4" /> New listing
          </TabsTrigger>
          <TabsTrigger value="requests">
            <CalendarDays className="mr-2 size-4" /> Tour requests
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="mt-6">
          {isLoading ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : listings?.length ? (
            <div className="space-y-4">
              {listings.map((p) => (
                <div
                  key={p.id}
                  className="surface-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={p.images?.[0] ?? FALLBACK_IMAGE}
                    alt={p.title}
                    loading="lazy"
                    className="h-28 w-full rounded-xl object-cover sm:w-40"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{p.title}</h3>
                      <Badge className={STATUS_STYLES[p.status]}>{p.status}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {p.location}, {p.city}
                    </p>
                    <p className="mt-2 text-sm font-medium">
                      {formatPrice(Number(p.price))}/mo · {p.bedrooms} bd · {p.bathrooms} ba
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/properties/$id" params={{ id: p.id }}>
                        View
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => remove(p.id)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="surface-panel grid place-items-center px-6 py-16 text-center">
              <h3 className="text-lg font-semibold">No listings yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Add your first property from the “New listing” tab.
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="new" className="mt-6">
          <form onSubmit={submit} className="surface-panel max-w-3xl space-y-5 p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  required
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Sunlit two-bedroom near the park"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Monthly rent (USD)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Property type</Label>
                <Select value={form.type} onValueChange={(v) => set("type", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Neighbourhood</Label>
                <Input
                  id="location"
                  required
                  value={form.location}
                  onChange={(e) => set("location", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  required
                  value={form.city}
                  onChange={(e) => set("city", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bedrooms">Bedrooms</Label>
                <Input
                  id="bedrooms"
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={(e) => set("bedrooms", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bathrooms">Bathrooms</Label>
                <Input
                  id="bathrooms"
                  type="number"
                  min="0"
                  value={form.bathrooms}
                  onChange={(e) => set("bathrooms", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">Area (sq ft)</Label>
                <Input
                  id="area"
                  type="number"
                  min="0"
                  value={form.area_sqft}
                  onChange={(e) => set("area_sqft", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={5}
                required
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Tell renters what makes this home special…"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="images">Image URLs</Label>
              <Textarea
                id="images"
                rows={3}
                value={form.images}
                onChange={(e) => set("images", e.target.value)}
                placeholder="One URL per line"
              />
            </div>

            <div className="space-y-3">
              <Label>Amenities</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {AMENITIES.map((a) => (
                  <label key={a} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={amenities.includes(a)}
                      onCheckedChange={(c) =>
                        setAmenities((prev) =>
                          c ? [...prev, a] : prev.filter((x) => x !== a),
                        )
                      }
                    />
                    {a}
                  </label>
                ))}
              </div>
            </div>

            <Button type="submit" variant="accent" size="lg" disabled={saving}>
              {saving ? "Publishing…" : "Submit for review"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="requests" className="mt-6">
          {requests?.length ? (
            <div className="space-y-4">
              {requests.map((b) => (
                <div
                  key={b.id}
                  className="surface-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">
                        {(b.properties as { title: string } | null)?.title}
                      </h3>
                      <Badge className={STATUS_STYLES[b.status]}>{b.status}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Move-in request
                    </p>
                    <p className="mt-1 text-sm">
                      Move-in {new Date(b.start_date).toLocaleDateString()}
                    </p>
                    {b.message ? (
                      <p className="mt-2 text-sm text-muted-foreground">“{b.message}”</p>
                    ) : null}
                  </div>
                  {b.status === "pending" ? (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setBookingStatus(b.id, "confirmed")}>
                        Confirm
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setBookingStatus(b.id, "cancelled")}
                      >
                        Decline
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="surface-panel grid place-items-center px-6 py-16 text-center">
              <h3 className="text-lg font-semibold">No tour requests yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Requests from renters will appear here.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

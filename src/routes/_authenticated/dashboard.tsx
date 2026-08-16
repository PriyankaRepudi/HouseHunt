import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Heart, User as UserIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { appData } from "@/lib/app-data";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PropertyCard } from "@/components/PropertyCard";
import { FALLBACK_IMAGE, formatPrice, type Property } from "@/lib/properties";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard — HouseHunt" },
      {
        name: "description",
        content: "Track your tour requests, saved homes and profile settings on HouseHunt.",
      },
      { property: "og:title", content: "Your dashboard — HouseHunt" },
      {
        property: "og:description",
        content: "Track tour requests, saved homes and profile settings.",
      },
    ],
  }),
  component: TenantDashboard,
});

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-warning text-warning-foreground hover:bg-warning",
  confirmed: "bg-success text-success-foreground hover:bg-success",
  cancelled: "bg-muted text-muted-foreground hover:bg-muted",
};

function TenantDashboard() {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setPhone(profile.phone ?? "");
    }
  }, [profile]);

  const { data: bookings, isLoading: loadingBookings } = useQuery({
    queryKey: ["my-bookings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await appData
        .from("bookings")
        .select("*, properties(*)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: favorites, isLoading: loadingFavorites } = useQuery({
    queryKey: ["my-favorites", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await appData
        .from("favorites")
        .select("id, properties(*)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await appData
      .from("profiles")
      .update({ full_name: fullName, phone })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Profile updated");
  }

  async function cancelBooking(id: string) {
    const { error } = await appData
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Booking cancelled");
    void queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold sm:text-4xl">
        Hi {profile?.full_name?.split(" ")[0] || "there"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        Your rentals, saved homes and account settings.
      </p>

      <Tabs defaultValue="bookings" className="mt-8">
        <TabsList>
          <TabsTrigger value="bookings">
            <CalendarDays className="mr-2 size-4" /> Bookings
          </TabsTrigger>
          <TabsTrigger value="favorites">
            <Heart className="mr-2 size-4" /> Favorites
          </TabsTrigger>
          <TabsTrigger value="profile">
            <UserIcon className="mr-2 size-4" /> Profile
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="mt-6">
          {loadingBookings ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : bookings?.length ? (
            <div className="space-y-4">
              {bookings.map((b) => {
                const p = b.properties as Property | null;
                return (
                  <div
                    key={b.id}
                    className="surface-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                  >
                    <img
                      src={p?.images?.[0] ?? FALLBACK_IMAGE}
                      alt={p?.title ?? "Property"}
                      loading="lazy"
                      className="h-28 w-full rounded-xl object-cover sm:w-40"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{p?.title ?? "Listing removed"}</h3>
                        <Badge className={STATUS_STYLES[b.status]}>{b.status}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {p ? `${p.location}, ${p.city}` : "—"}
                      </p>
                      <p className="mt-2 text-sm">
                        {new Date(b.start_date).toLocaleDateString()}
                        {b.end_date ? ` → ${new Date(b.end_date).toLocaleDateString()}` : ""}
                        {p ? ` · ${formatPrice(Number(p.price))}/mo` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {p ? (
                        <Button variant="outline" size="sm" asChild>
                          <Link to="/properties/$id" params={{ id: p.id }}>
                            View
                          </Link>
                        </Button>
                      ) : null}
                      {b.status !== "cancelled" ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => cancelBooking(b.id)}
                        >
                          Cancel
                        </Button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No bookings yet"
              body="Request a tour on any listing and it will show up here."
            />
          )}
        </TabsContent>

        <TabsContent value="favorites" className="mt-6">
          {loadingFavorites ? (
            <Skeleton className="h-80 rounded-2xl" />
          ) : favorites?.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((f) => {
                const p = f.properties as Property | null;
                if (!p) return null;
                return (
                  <div key={f.id} className="relative">
                    <PropertyCard property={p} />
                    <button
                      onClick={async () => {
                        await appData.from("favorites").delete().eq("id", f.id);
                        toast.success("Removed from favorites");
                        void queryClient.invalidateQueries({ queryKey: ["my-favorites"] });
                      }}
                      className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-card text-muted-foreground shadow-sm transition-colors hover:text-destructive"
                      aria-label="Remove from favorites"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No saved homes"
              body="Tap the heart on a listing to keep it here for later."
            />
          )}
        </TabsContent>

        <TabsContent value="profile" className="mt-6">
          <form onSubmit={saveProfile} className="surface-panel max-w-lg space-y-5 p-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={profile?.email ?? ""} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullname">Full name</Label>
              <Input
                id="fullname"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <Button type="submit" variant="accent" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="surface-panel grid place-items-center px-6 py-16 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>
      <Button variant="subtle" className="mt-5" asChild>
        <Link to="/properties">Browse rentals</Link>
      </Button>
    </div>
  );
}

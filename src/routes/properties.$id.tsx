import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BedDouble,
  Bath,
  Maximize,
  MapPin,
  Phone,
  Check,
  Heart,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { appData } from "@/lib/app-data";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FALLBACK_IMAGE, formatPrice, typeLabel, type Property } from "@/lib/properties";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/properties/$id")({
  head: () => ({
    meta: [
      { title: "Rental details — HouseHunt" },
      {
        name: "description",
        content:
          "Photos, amenities, pricing and owner contact details for this HouseHunt rental — plus instant tour requests.",
      },
      { property: "og:title", content: "Rental details — HouseHunt" },
      {
        property: "og:description",
        content: "Photos, amenities, pricing and owner contact for this HouseHunt rental.",
      },
    ],
  }),
  component: PropertyDetail,
});

function PropertyDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [activeImage, setActiveImage] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: property, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: async () => {
      const { data, error } = await appData
        .from("properties")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as Property | null;
    },
  });

  const { data: favorite } = useQuery({
    queryKey: ["favorite", id, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await appData
        .from("favorites")
        .select("id")
        .eq("property_id", id)
        .eq("user_id", user!.id)
        .maybeSingle();
      return data;
    },
  });

  async function toggleFavorite() {
    if (!user) {
      toast.error("Sign in to save homes");
      navigate({ to: "/auth" });
      return;
    }
    if (favorite) {
      await appData.from("favorites").delete().eq("id", favorite.id);
      toast.success("Removed from favorites");
    } else {
      await appData.from("favorites").insert({ property_id: id, user_id: user.id });
      toast.success("Saved to favorites");
    }
    void queryClient.invalidateQueries({ queryKey: ["favorite", id, user.id] });
    void queryClient.invalidateQueries({ queryKey: ["my-favorites"] });
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      toast.error("Sign in to request a tour");
      navigate({ to: "/auth" });
      return;
    }
    setSubmitting(true);
    const { error } = await appData.from("bookings").insert({
      user_id: user.id,
      property_id: id,
      start_date: startDate,
      end_date: endDate || null,
      message,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Request sent — the owner will be in touch.");
    setBookingOpen(false);
    setMessage("");
    void queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-[420px] rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto grid max-w-md place-items-center px-4 py-32 text-center">
        <h1 className="text-2xl font-bold">Listing unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This home may have been removed or is awaiting approval.
        </p>
        <Button variant="subtle" className="mt-6" asChild>
          <Link to="/properties">Back to browse</Link>
        </Button>
      </div>
    );
  }

  const images = property.images?.length ? property.images : [FALLBACK_IMAGE];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/properties"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to listings
      </Link>

      {/* Gallery */}
      <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_260px]">
        <div className="overflow-hidden rounded-2xl bg-muted">
          <img
            src={images[activeImage] ?? images[0]!}
            alt={property.title}
            className="aspect-16/10 w-full object-cover"
          />
        </div>
        <div className="flex gap-3 overflow-x-auto lg:flex-col lg:overflow-y-auto">
          {images.map((img, i) => (
            <button
              key={img + i}
              onClick={() => setActiveImage(i)}
              className={cn(
                "shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                i === activeImage ? "border-accent" : "border-transparent opacity-75",
              )}
            >
              <img
                src={img}
                alt={`${property.title} photo ${i + 1}`}
                loading="lazy"
                className="h-24 w-36 object-cover lg:h-28 lg:w-full"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{typeLabel(property.type)}</Badge>
            <Badge className="bg-success text-success-foreground hover:bg-success">
              Verified listing
            </Badge>
          </div>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{property.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-4" /> {property.location}, {property.city}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 sm:max-w-md">
            {[
              { icon: BedDouble, label: "Bedrooms", value: property.bedrooms },
              { icon: Bath, label: "Bathrooms", value: property.bathrooms },
              { icon: Maximize, label: "Area", value: `${property.area_sqft} ft²` },
            ].map((s) => (
              <div key={s.label} className="surface-panel p-4">
                <s.icon className="size-4 text-primary" />
                <p className="mt-2 text-lg font-semibold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          <section className="mt-10">
            <h2 className="text-xl font-semibold">About this home</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
              {property.description}
            </p>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold">Amenities</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {property.amenities.map((a) => (
                <span
                  key={a}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1.5 text-sm"
                >
                  <Check className="size-3.5 text-primary" /> {a}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Booking sidebar */}
        <aside>
          <div className="surface-panel sticky top-24 p-6">
            <p className="text-3xl font-bold">
              {formatPrice(Number(property.price))}
              <span className="text-base font-normal text-muted-foreground">/month</span>
            </p>

            <div className="mt-5 space-y-1 border-t border-border pt-5">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Listed by
              </p>
              <p className="font-semibold">{property.owner_name}</p>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Phone className="size-3.5" /> {property.owner_phone}
              </p>
            </div>

            <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
              <DialogTrigger asChild>
                <Button variant="hero" size="lg" className="mt-6 w-full">
                  Book now / Request tour
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Request a tour</DialogTitle>
                  <DialogDescription>
                    Tell {property.owner_name} when you'd like to visit {property.title}.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={submitBooking} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="start">Move-in / visit date</Label>
                      <Input
                        id="start"
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end">Until (optional)</Label>
                      <Input
                        id="end"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="msg">Message</Label>
                    <Textarea
                      id="msg"
                      rows={4}
                      placeholder="Introduce yourself and mention preferred times…"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit" variant="accent" disabled={submitting}>
                      {submitting ? "Sending…" : "Send request"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Button variant="outline" className="mt-3 w-full" onClick={toggleFavorite}>
              <Heart className={cn("size-4", favorite && "fill-accent text-accent")} />
              {favorite ? "Saved" : "Save to favorites"}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import { BedDouble, Bath, Maximize, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FALLBACK_IMAGE, formatPrice, typeLabel, type Property } from "@/lib/properties";

export function PropertyCard({ property }: { property: Property }) {
  const image = property.images?.[0] ?? FALLBACK_IMAGE;

  return (
    <Link
      to="/properties/$id"
      params={{ id: property.id }}
      className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-muted">
        <img
          src={image}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="bg-card text-foreground shadow-sm hover:bg-card">
            {typeLabel(property.type)}
          </Badge>
        </div>
        <div className="absolute bottom-3 right-3 rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground shadow-sm">
          {formatPrice(Number(property.price))}
          <span className="text-xs font-normal opacity-80">/mo</span>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-base font-semibold">{property.title}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="line-clamp-1">
              {property.location}, {property.city}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <BedDouble className="size-4" /> {property.bedrooms} bed
          </span>
          <span className="flex items-center gap-1.5">
            <Bath className="size-4" /> {property.bathrooms} bath
          </span>
          <span className="flex items-center gap-1.5">
            <Maximize className="size-4" /> {property.area_sqft} ft²
          </span>
        </div>
      </div>
    </Link>
  );
}

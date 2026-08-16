import type { Property } from "@/lib/app-data";

export type { Property };

export const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "villa", label: "Villa" },
  { value: "studio", label: "Studio" },
  { value: "house", label: "House" },
] as const;

export const AMENITIES = [
  "WiFi",
  "Parking",
  "Pool",
  "Garden",
  "Gym",
  "Elevator",
  "Air Conditioning",
  "Heating",
  "Furnished",
  "Pet Friendly",
  "Laundry",
  "Balcony",
  "Rooftop",
  "Fireplace",
  "Dishwasher",
  "Concierge",
];

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600&q=80";

export function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function typeLabel(value: string) {
  return PROPERTY_TYPES.find((t) => t.value === value)?.label ?? value;
}

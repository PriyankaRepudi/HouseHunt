export type AppRole = "tenant" | "landlord" | "admin";
export type PropertyType = "apartment" | "villa" | "studio" | "house";
export type ListingStatus = "pending" | "approved" | "rejected";
export type BookingStatus = "pending" | "confirmed" | "cancelled";

export interface User {
  id: string;
  email: string;
  user_metadata: { full_name?: string; role?: AppRole };
}
export interface Session {
  access_token: string;
  user: User;
}
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
}
export interface Property {
  id: string;
  owner_id: string | null;
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  images: string[];
  amenities: string[];
  status: ListingStatus;
  owner_name: string;
  owner_phone: string;
  created_at: string;
}
export interface Booking {
  id: string;
  user_id: string;
  property_id: string;
  start_date: string;
  end_date: string | null;
  message: string;
  status: BookingStatus;
  created_at: string;
  properties?: Pick<Property, "id" | "title" | "owner_id"> | null;
}
export interface Favorite {
  id: string;
  user_id: string;
  property_id: string;
  created_at: string;
}

type LocalDb = {
  users: Array<User & { password: string }>;
  profiles: Profile[];
  user_roles: Array<{ id: string; user_id: string; role: AppRole }>;
  properties: Property[];
  bookings: Booking[];
  favorites: Favorite[];
  currentUserId: string | null;
};

const now = () => new Date().toISOString();
const id = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600&q=80";

const seedProperties: Property[] = [
  {
    id: "property-1", owner_id: null, title: "Sunlit Loft on Harbor Street",
    description: "A bright corner loft with floor-to-ceiling windows, oak floors and a chef's kitchen. Steps from the waterfront promenade, cafes and the metro line.",
    price: 2450, location: "Harbor Street 42", city: "San Francisco", type: "apartment",
    bedrooms: 2, bathrooms: 2, area_sqft: 1180,
    images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1600&q=80","https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1600&q=80","https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&q=80"],
    amenities: ["WiFi","Parking","Air Conditioning","Elevator","Balcony"], status: "approved", owner_name: "Mara Ellison", owner_phone: "+1 (555) 214-8890", created_at: now()
  },
  {
    id: "property-2", owner_id: null, title: "Cedar Hill Villa with Pool",
    description: "Six-bedroom villa set on a private acre with heated pool, outdoor kitchen and mature cedar gardens. Fully furnished and pet friendly.",
    price: 7800, location: "Cedar Hill Drive 9", city: "Austin", type: "villa",
    bedrooms: 6, bathrooms: 5, area_sqft: 4600,
    images: ["https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&q=80","https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80","https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&q=80"],
    amenities: ["Pool","Garden","Parking","Pet Friendly","Air Conditioning","Furnished"], status: "approved", owner_name: "Daniel Okafor", owner_phone: "+1 (555) 771-2210", created_at: now()
  },
  {
    id: "property-3", owner_id: null, title: "Minimal Studio in Old Town",
    description: "Compact, thoughtfully designed studio with built-in storage, a Murphy bed and a south-facing window seat. Utilities included.",
    price: 1150, location: "Rue Vieille 18", city: "Lisbon", type: "studio",
    bedrooms: 1, bathrooms: 1, area_sqft: 420,
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=80","https://images.unsplash.com/photo-1505873242700-f289a29e1e0f?w=1600&q=80"],
    amenities: ["WiFi","Furnished","Heating","Laundry"], status: "approved", owner_name: "Ines Moreira", owner_phone: "+351 912 004 118", created_at: now()
  },
  {
    id: "property-4", owner_id: null, title: "Glass House at Pine Ridge",
    description: "Architect-designed glass and timber home overlooking the valley. Open-plan living, wood stove and a wraparound deck.",
    price: 5200, location: "Pine Ridge Road 3", city: "Portland", type: "house",
    bedrooms: 4, bathrooms: 3, area_sqft: 2900,
    images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80","https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1600&q=80","https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1600&q=80"],
    amenities: ["Garden","Parking","Fireplace","Pet Friendly","Dishwasher"], status: "approved", owner_name: "Rowan Keller", owner_phone: "+1 (555) 330-7712", created_at: now()
  },
  {
    id: "property-5", owner_id: null, title: "Riverside Two-Bed Apartment",
    description: "Quiet second-floor apartment facing the river, with a long balcony, in-unit laundry and secure bike storage.",
    price: 1980, location: "Quay Walk 77", city: "Chicago", type: "apartment",
    bedrooms: 2, bathrooms: 1, area_sqft: 960,
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=80","https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1600&q=80","https://images.unsplash.com/photo-1556909212-d5b604d0c90d?w=1600&q=80"],
    amenities: ["Balcony","Laundry","Elevator","WiFi","Gym"], status: "approved", owner_name: "Priya Raman", owner_phone: "+1 (555) 660-4413", created_at: now()
  },
  {
    id: "property-6", owner_id: null, title: "The Ochre Courtyard House",
    description: "Restored courtyard house with terracotta tiling, a fig tree patio and shaded roof terrace. Three bedrooms across two wings.",
    price: 3100, location: "Callejon del Sol 5", city: "Seville", type: "house",
    bedrooms: 3, bathrooms: 2, area_sqft: 1740,
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600&q=80","https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1600&q=80","https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=1600&q=80"],
    amenities: ["Garden","Air Conditioning","Furnished","Rooftop"], status: "approved", owner_name: "Alvaro Ruiz", owner_phone: "+34 655 902 331", created_at: now()
  },
  {
    id: "property-7", owner_id: null, title: "Skyline Penthouse 32B",
    description: "Top-floor penthouse with 270-degree city views, private lift access, concierge and a resident-only sky lounge.",
    price: 9400, location: "Meridian Tower, Level 32", city: "New York", type: "apartment",
    bedrooms: 3, bathrooms: 3, area_sqft: 2200,
    images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1600&q=80","https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1600&q=80","https://images.unsplash.com/photo-1560448075-bb485b067938?w=1600&q=80"],
    amenities: ["Concierge","Gym","Elevator","Air Conditioning","Parking","Rooftop"], status: "approved", owner_name: "Celeste Hwang", owner_phone: "+1 (555) 118-9021", created_at: now()
  },
  {
    id: "property-8", owner_id: null, title: "Garden Studio Annexe",
    description: "Detached studio at the end of a walled garden. Underfloor heating, kitchenette and a private entrance off the lane.",
    price: 890, location: "Bramble Lane 12A", city: "Bristol", type: "studio",
    bedrooms: 1, bathrooms: 1, area_sqft: 380,
    images: ["https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=1600&q=80","https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1600&q=80"],
    amenities: ["Garden","Heating","WiFi","Furnished"], status: "approved", owner_name: "Tom Whitaker", owner_phone: "+44 7700 900 421", created_at: now()
  },
  {
    id: "property-9", owner_id: null, title: "Lakefront Villa Aurora",
    description: "Private jetty, sauna and five bedrooms across two floors of pale pine. Available on twelve-month terms.",
    price: 6300, location: "Lakeside Way 1", city: "Zurich", type: "villa",
    bedrooms: 5, bathrooms: 4, area_sqft: 3800,
    images: ["https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1600&q=80","https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=1600&q=80","https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1600&q=80"],
    amenities: ["Pool","Garden","Parking","Fireplace","Furnished","Dishwasher"], status: "approved", owner_name: "Nadia Brunner", owner_phone: "+41 78 220 4410", created_at: now()
  },
  {
    id: "property-10", owner_id: null, title: "Warehouse Conversion Unit 7",
    description: "Raw brick, steel beams and a mezzanine bedroom in a converted textile warehouse. Freight lift and 24/7 access.",
    price: 2150, location: "Mill Yard 7", city: "Manchester", type: "apartment",
    bedrooms: 1, bathrooms: 1, area_sqft: 1400,
    images: ["https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=1600&q=80","https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1600&q=80","https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1600&q=80"],
    amenities: ["WiFi","Elevator","Heating","Pet Friendly"], status: "approved", owner_name: "Owen Blake", owner_phone: "+44 7700 900 118", created_at: now()
  },
  {
    id: "property-11", owner_id: null, title: "Palm Court Family Home",
    description: "Single-storey family home with a shaded veranda, double carport and a school two streets away.",
    price: 2750, location: "Palm Court 24", city: "Miami", type: "house",
    bedrooms: 4, bathrooms: 2, area_sqft: 2100,
    images: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1600&q=80","https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1600&q=80","https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1600&q=80"],
    amenities: ["Parking","Garden","Air Conditioning","Pet Friendly","Laundry"], status: "approved", owner_name: "Grace Alvarado", owner_phone: "+1 (555) 902-3388", created_at: now()
  },
  {
    id: "property-12", owner_id: null, title: "Nordic Micro-Studio 04",
    description: "Efficient 30 m2 studio in a new co-living block, with shared roof terrace, gym and weekly cleaning included.",
    price: 1020, location: "Norrbro 40", city: "Copenhagen", type: "studio",
    bedrooms: 1, bathrooms: 1, area_sqft: 330,
    images: ["https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1600&q=80","https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=80"],
    amenities: ["Gym","Rooftop","WiFi","Furnished","Laundry"], status: "approved", owner_name: "Freja Lund", owner_phone: "+45 30 22 88 14", created_at: now()
  },
];

function initialDb(): LocalDb {
  const created = now();
  const users = [
    { id: "demo-tenant", email: "tenant@househunt.demo", password: "HouseHunt123!", user_metadata: { full_name: "Demo Tenant", role: "tenant" as AppRole } },
    { id: "demo-landlord", email: "landlord@househunt.demo", password: "HouseHunt123!", user_metadata: { full_name: "Demo Landlord", role: "landlord" as AppRole } },
    { id: "demo-admin", email: "admin@househunt.demo", password: "HouseHunt123!", user_metadata: { full_name: "Demo Admin", role: "admin" as AppRole } },
  ];
  return {
    users,
    profiles: users.map((u) => ({ id: u.id, full_name: u.user_metadata.full_name ?? "", email: u.email, phone: null, avatar_url: null, created_at: created })),
    user_roles: users.map((u) => ({ id: id(), user_id: u.id, role: u.user_metadata.role ?? "tenant" })),
    properties: seedProperties.map((p) => ({ ...p, created_at: created })),
    bookings: [],
    favorites: [],
    currentUserId: null,
  };
}

let memoryDb: LocalDb | undefined;

function getDb(): LocalDb {
  if (memoryDb) return memoryDb;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem("househunt-db-v1");
      if (raw) {
        memoryDb = JSON.parse(raw) as LocalDb;
        return memoryDb;
      }
    } catch {
      // Fall back to the in-memory store.
    }
  }
  memoryDb = initialDb();
  return memoryDb;
}

function saveDb(db: LocalDb) {
  memoryDb = db;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem("househunt-db-v1", JSON.stringify(db));
    } catch {
      // Persistence is best-effort.
    }
  }
}

const tables = () => getDb();

function matches(row: any, filters: Array<[string, unknown]>) {
  return filters.every(([key, value]) => {
    if (key === "properties.owner_id") return row.properties === undefined ? true : row.properties?.owner_id === value;
    return row[key] === value;
  });
}

class LocalQuery {
  private table: keyof LocalDb;
  private operation: "select" | "insert" | "update" | "delete" = "select";
  private payload: any;
  private filters: Array<[string, unknown]> = [];
  private orderBy?: { column: string; ascending: boolean };
  private limitCount?: number;
  private selection = "*";

  constructor(table: keyof LocalDb) {
    this.table = table;
  }

  select(selection = "*") { this.selection = selection; return this; }
  eq(column: string, value: unknown) { this.filters.push([column, value]); return this; }
  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = { column, ascending: options?.ascending ?? true }; return this;
  }
  limit(value: number) { this.limitCount = value; return this; }
  insert(payload: any) { this.operation = "insert"; this.payload = payload; return this; }
  update(payload: any) { this.operation = "update"; this.payload = payload; return this; }
  delete() { this.operation = "delete"; return this; }

  async maybeSingle() {
    const result = await this.execute();
    return { data: Array.isArray(result.data) ? result.data[0] ?? null : result.data, error: result.error };
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled as any, onrejected as any);
  }

  private async execute(): Promise<{ data: any; error: { message: string } | null }> {
    const db = tables();
    const rows = Array.isArray(db[this.table]) ? [...(db[this.table] as any[])] : [];
    try {
      if (this.operation === "insert") {
        const payloads = Array.isArray(this.payload) ? this.payload : [this.payload];
        const inserted = payloads.map((item) => this.makeRow(item));
        (db[this.table] as any[]).push(...inserted);
        saveDb(db);
        return { data: inserted, error: null };
      }

      let result = rows.filter((row) => matches(row, this.filters));

      if (this.operation === "update") {
        (db[this.table] as any[]).forEach((row) => {
          if (matches(row, this.filters)) Object.assign(row, this.payload);
        });
        saveDb(db);
        return { data: null, error: null };
      }

      if (this.operation === "delete") {
        const target = db[this.table] as any[];
        const kept = target.filter((row) => !matches(row, this.filters));
        (db as any)[this.table] = kept;
        saveDb(db);
        return { data: null, error: null };
      }

      if (this.table === "bookings" && this.selection.includes("properties")) {
        result = result.map((booking: Booking) => {
          const p = db.properties.find((x) => x.id === booking.property_id);
          return {
            ...booking,
            properties: p ? { id: p.id, title: p.title, owner_id: p.owner_id, ...p } : null,
          };
        }).filter((booking: Booking) => {
          const ownerFilter = this.filters.find(([key]) => key === "properties.owner_id");
          return !ownerFilter || booking.properties?.owner_id === ownerFilter[1];
        });
      }

      if (this.table === "favorites" && this.selection.includes("properties")) {
        result = result.map((favorite: Favorite) => ({
          ...favorite,
          properties: db.properties.find((p) => p.id === favorite.property_id) ?? null,
        }));
      }

      if (this.orderBy) {
        const { column, ascending } = this.orderBy;
        result.sort((a: any, b: any) => {
          const av = a[column] ?? "";
          const bv = b[column] ?? "";
          return (av < bv ? -1 : av > bv ? 1 : 0) * (ascending ? 1 : -1);
        });
      }
      if (this.limitCount) result = result.slice(0, this.limitCount);

      return { data: result, error: null };
    } catch (error) {
      return { data: null, error: { message: error instanceof Error ? error.message : String(error) } };
    }
  }

  private makeRow(item: any) {
    const row = { ...item, id: item.id ?? id(), created_at: item.created_at ?? now() };
    if (this.table === "properties") {
      row.status = row.status ?? "pending";
      row.owner_name = row.owner_name ?? "HouseHunt Partner";
      row.owner_phone = row.owner_phone ?? "+1 (555) 010-0100";
      row.images = row.images?.length ? row.images : [FALLBACK_IMAGE];
    }
    if (this.table === "bookings") row.status = row.status ?? "pending";
    return row;
  }
}

function notifyAuth() {
  authListeners.forEach((listener) => listener());
}
const authListeners = new Set<() => void>();

function currentUser(): User | null {
  const db = getDb();
  return db.users.find((u) => u.id === db.currentUserId) ?? null;
}

export const appData = {
  from(table: "profiles" | "user_roles" | "properties" | "bookings" | "favorites") {
    return new LocalQuery(table);
  },
  auth: {
    async getSession() {
      const user = currentUser();
      return { data: { session: user ? { access_token: `local-${user.id}`, user } as Session : null }, error: null };
    },
    async getUser() {
      const user = currentUser();
      return { data: { user }, error: user ? null : { message: "Not signed in" } };
    },
    onAuthStateChange(callback: (_event: string, session: Session | null) => void) {
      const listener = () => {
        const user = currentUser();
        callback("SIGNED_IN", user ? { access_token: `local-${user.id}`, user } : null);
      };
      authListeners.add(listener);
      return { data: { subscription: { unsubscribe: () => authListeners.delete(listener) } } };
    },
    async signInWithPassword({ email, password }: { email: string; password: string }) {
      const db = getDb();
      const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (!user) return { error: { message: "Invalid email or password." } };
      db.currentUserId = user.id;
      saveDb(db);
      notifyAuth();
      return { error: null };
    },
    async signUp({ email, password, options }: { email: string; password: string; options?: { data?: { full_name?: string; role?: AppRole } } }) {
      const db = getDb();
      if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return { error: { message: "An account with this email already exists." } };
      }
      const user: User & { password: string } = {
        id: id(), email, password,
        user_metadata: { full_name: options?.data?.full_name ?? "", role: options?.data?.role ?? "tenant" },
      };
      db.users.push(user);
      db.profiles.push({ id: user.id, full_name: user.user_metadata.full_name ?? "", email, phone: null, avatar_url: null, created_at: now() });
      db.user_roles.push({ id: id(), user_id: user.id, role: user.user_metadata.role ?? "tenant" });
      db.currentUserId = user.id;
      saveDb(db);
      notifyAuth();
      return { error: null };
    },
    async signInWithOAuth({ provider }: { provider: "google" }) {
      if (provider !== "google") return { error: { message: "Unsupported provider." } };
      const db = getDb();
      let user = db.users.find((u) => u.email === "google-demo@househunt.local");
      if (!user) {
        user = { id: id(), email: "google-demo@househunt.local", password: "", user_metadata: { full_name: "Google Demo User", role: "tenant" } };
        db.users.push(user);
        db.profiles.push({ id: user.id, full_name: "Google Demo User", email: user.email, phone: null, avatar_url: null, created_at: now() });
        db.user_roles.push({ id: id(), user_id: user.id, role: "tenant" });
      }
      db.currentUserId = user.id;
      saveDb(db);
      notifyAuth();
      return { error: null };
    },
    async signOut() {
      const db = getDb();
      db.currentUserId = null;
      saveDb(db);
      notifyAuth();
      return { error: null };
    },
  },
};

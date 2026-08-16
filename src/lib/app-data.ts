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
    id: "property-1", owner_id: null, title: "Modern 2BHK Apartment in Vijayawada",
    description: "Bright and comfortable apartment in Vijayawada with practical amenities for everyday living.",
    price: 18000, location: "Benz Circle, Vijayawada, Andhra Pradesh", city: "Vijayawada", type: "apartment",
    bedrooms: 2, bathrooms: 2, area_sqft: 1180,
    images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1600&q=80","https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1600&q=80"],
    amenities: ["WiFi","Parking","Power Backup","Security"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00001", created_at: now()
  },
  {
    id: "property-2", owner_id: null, title: "Spacious 3BHK Family Home in Guntur",
    description: "Well-planned family home in Guntur with convenient access to local amenities.",
    price: 22000, location: "Brodipet, Guntur, Andhra Pradesh", city: "Guntur", type: "house",
    bedrooms: 3, bathrooms: 2, area_sqft: 1650,
    images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80","https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1600&q=80"],
    amenities: ["Parking","Water Supply","Security"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00002", created_at: now()
  },
  {
    id: "property-3", owner_id: null, title: "Premium 3BHK Villa in Mangalagiri",
    description: "Spacious villa in Mangalagiri suited for families seeking a peaceful residential setting.",
    price: 30000, location: "Mangalagiri, Andhra Pradesh", city: "Mangalagiri", type: "villa",
    bedrooms: 3, bathrooms: 3, area_sqft: 2100,
    images: ["https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&q=80","https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80"],
    amenities: ["Parking","Garden","Security"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00003", created_at: now()
  },
  {
    id: "property-4", owner_id: null, title: "Comfortable 2BHK Home in Amaravati",
    description: "Practical rental home in Amaravati with modern essentials for comfortable living.",
    price: 16000, location: "Amaravati, Andhra Pradesh", city: "Amaravati", type: "house",
    bedrooms: 2, bathrooms: 2, area_sqft: 1300,
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600&q=80","https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1600&q=80"],
    amenities: ["Parking","Water Supply","Power Backup"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00004", created_at: now()
  },
  {
    id: "property-5", owner_id: null, title: "Modern 2BHK Apartment in Visakhapatnam",
    description: "Modern apartment option in Visakhapatnam with convenient residential amenities.",
    price: 24000, location: "MVP Colony, Visakhapatnam, Andhra Pradesh", city: "Visakhapatnam", type: "apartment",
    bedrooms: 2, bathrooms: 2, area_sqft: 1250,
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=80","https://images.unsplash.com/photo-1505873242700-f289a29e1e0f?w=1600&q=80"],
    amenities: ["Parking","Security","Elevator"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00005", created_at: now()
  },
  {
    id: "property-6", owner_id: null, title: "Family-Friendly 3BHK in Tirupati",
    description: "Spacious rental home in Tirupati with convenient access to local services.",
    price: 21000, location: "Tiruchanoor Road, Tirupati, Andhra Pradesh", city: "Tirupati", type: "house",
    bedrooms: 3, bathrooms: 2, area_sqft: 1750,
    images: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1600&q=80","https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1600&q=80"],
    amenities: ["Parking","Water Supply","Security"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00006", created_at: now()
  },
  {
    id: "property-7", owner_id: null, title: "Affordable 1BHK in Kakinada",
    description: "Compact and comfortable rental home in Kakinada for students or working professionals.",
    price: 10000, location: "Sarpavaram, Kakinada, Andhra Pradesh", city: "Kakinada", type: "apartment",
    bedrooms: 1, bathrooms: 1, area_sqft: 700,
    images: ["https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1600&q=80","https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=80"],
    amenities: ["Water Supply","Security"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00007", created_at: now()
  },
  {
    id: "property-8", owner_id: null, title: "Elegant 2BHK Apartment in Rajahmundry",
    description: "Well-maintained apartment in Rajahmundry with practical amenities for everyday living.",
    price: 15000, location: "Danavaipeta, Rajahmundry, Andhra Pradesh", city: "Rajahmundry", type: "apartment",
    bedrooms: 2, bathrooms: 2, area_sqft: 1100,
    images: ["https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1600&q=80","https://images.unsplash.com/photo-1556909212-d5b604d0c90d?w=1600&q=80"],
    amenities: ["Parking","Lift","Security"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00008", created_at: now()
  },
  {
    id: "property-9", owner_id: null, title: "Spacious 2BHK Rental in Nellore",
    description: "Comfortable city home in Nellore with convenient access to local facilities.",
    price: 14000, location: "Magunta Layout, Nellore, Andhra Pradesh", city: "Nellore", type: "house",
    bedrooms: 2, bathrooms: 2, area_sqft: 1350,
    images: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&q=80","https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1600&q=80"],
    amenities: ["Parking","Water Supply","Power Backup"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00009", created_at: now()
  },
  {
    id: "property-10", owner_id: null, title: "Modern 2BHK Home in Kurnool",
    description: "Simple modern rental home in Kurnool designed for comfortable city living.",
    price: 13000, location: "Nandyal Road, Kurnool, Andhra Pradesh", city: "Kurnool", type: "apartment",
    bedrooms: 2, bathrooms: 2, area_sqft: 1150,
    images: ["https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1600&q=80","https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=1600&q=80"],
    amenities: ["Parking","Security","Water Supply"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00010", created_at: now()
  },
  {
    id: "property-11", owner_id: null, title: "Budget 1BHK Home in Kadapa",
    description: "Affordable rental option in Kadapa with essential amenities.",
    price: 9000, location: "RIMS Road, Kadapa, Andhra Pradesh", city: "Kadapa", type: "house",
    bedrooms: 1, bathrooms: 1, area_sqft: 750,
    images: ["https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=1600&q=80","https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1600&q=80"],
    amenities: ["Water Supply","Parking"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00011", created_at: now()
  },
  {
    id: "property-12", owner_id: null, title: "Family 3BHK House in Anantapur",
    description: "Spacious family rental in Anantapur with practical living space and amenities.",
    price: 17000, location: "Ramachandra Nagar, Anantapur, Andhra Pradesh", city: "Anantapur", type: "house",
    bedrooms: 3, bathrooms: 2, area_sqft: 1600,
    images: ["https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=1600&q=80","https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=1600&q=80"],
    amenities: ["Parking","Garden","Water Supply"], status: "approved", owner_name: "HouseHunt Owner", owner_phone: "+91 90000 00012", created_at: now()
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

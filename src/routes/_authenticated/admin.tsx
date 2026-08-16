import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { appData } from "@/lib/app-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FALLBACK_IMAGE, formatPrice } from "@/lib/properties";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin console — HouseHunt" },
      {
        name: "description",
        content: "Approve or reject property listings and manage HouseHunt members.",
      },
      { property: "og:title", content: "Admin console — HouseHunt" },
      {
        property: "og:description",
        content: "Approve listings and manage HouseHunt members.",
      },
    ],
  }),
  component: AdminDashboard,
});

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-warning text-warning-foreground hover:bg-warning",
  approved: "bg-success text-success-foreground hover:bg-success",
  rejected: "bg-destructive text-destructive-foreground hover:bg-destructive",
};

function AdminDashboard() {
  const queryClient = useQueryClient();

  const { data: properties, isLoading } = useQuery({
    queryKey: ["admin-properties"],
    queryFn: async () => {
      const { data, error } = await appData
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: members } = useQuery({
    queryKey: ["admin-members"],
    queryFn: async () => {
      const [{ data: profiles, error }, { data: roles }] = await Promise.all([
        appData.from("profiles").select("*").order("created_at", { ascending: false }),
        appData.from("user_roles").select("user_id, role"),
      ]);
      if (error) throw error;
      return (profiles ?? []).map((p) => ({
        ...p,
        role: roles?.find((r) => r.user_id === p.id)?.role ?? "tenant",
      }));
    },
  });

  async function setStatus(id: string, status: "approved" | "rejected") {
    const { error } = await appData.from("properties").update({ status }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Listing ${status}`);
    void queryClient.invalidateQueries({ queryKey: ["admin-properties"] });
  }

  const pending = properties?.filter((p) => p.status === "pending") ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Admin console</h1>
      <p className="mt-2 text-muted-foreground">
        {pending.length} listing{pending.length === 1 ? "" : "s"} awaiting review.
      </p>

      <Tabs defaultValue="listings" className="mt-8">
        <TabsList>
          <TabsTrigger value="listings">
            <ShieldCheck className="mr-2 size-4" /> Listings
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users className="mr-2 size-4" /> Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="mt-6">
          {isLoading ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : (
            <div className="space-y-4">
              {properties?.map((p) => (
                <div
                  key={p.id}
                  className="surface-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={p.images?.[0] ?? FALLBACK_IMAGE}
                    alt={p.title}
                    loading="lazy"
                    className="h-24 w-full rounded-xl object-cover sm:w-36"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{p.title}</h3>
                      <Badge className={STATUS_STYLES[p.status]}>{p.status}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {p.location}, {p.city} · {formatPrice(Number(p.price))}/mo
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/properties/$id" params={{ id: p.id }}>
                        View
                      </Link>
                    </Button>
                    {p.status !== "approved" ? (
                      <Button size="sm" onClick={() => setStatus(p.id, "approved")}>
                        Approve
                      </Button>
                    ) : null}
                    {p.status !== "rejected" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setStatus(p.id, "rejected")}
                      >
                        Reject
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <div className="surface-panel divide-y divide-border overflow-hidden">
            {members?.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-medium">{m.full_name}</p>
                  <p className="text-sm text-muted-foreground">{m.email}</p>
                </div>
                <Badge variant="secondary" className="capitalize">
                  {m.role}
                </Badge>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

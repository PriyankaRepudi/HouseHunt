import { Link } from "@tanstack/react-router";
import { Home } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Home className="size-4.5" />
            </span>
            <span className="font-display text-lg font-bold">HouseHunt</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            A calmer way to rent. Verified listings, direct contact with owners, and
            tour requests handled in one place.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/properties" className="hover:text-foreground">
                Browse rentals
              </Link>
            </li>
            <li>
              <Link to="/properties" search={{ type: "villa" }} className="hover:text-foreground">
                Villas
              </Link>
            </li>
            <li>
              <Link to="/properties" search={{ type: "studio" }} className="hover:text-foreground">
                Studios
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Account</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/auth" className="hover:text-foreground">
                Sign in
              </Link>
            </li>
            <li>
              <Link to="/auth" search={{ mode: "register" }} className="hover:text-foreground">
                Create account
              </Link>
            </li>
            <li>
              <Link to="/landlord" className="hover:text-foreground">
                List your property
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-4 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} HouseHunt. All rights reserved.
      </div>
    </footer>
  );
}

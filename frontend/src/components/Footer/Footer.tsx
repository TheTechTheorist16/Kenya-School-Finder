import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
        <div className="max-w-sm">
          <p className="font-display text-base font-bold">Kenya School Finder</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Explore senior school pathways, tracks and subject combinations, then find the Kenyan
            schools that actually offer them.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            Find schools
          </Link>
          <Link to="/favorites" className="text-muted-foreground hover:text-foreground">
            Favorites
          </Link>
          <Link to="/compare" className="text-muted-foreground hover:text-foreground">
            Compare
          </Link>
          <Link to="/about" className="text-muted-foreground hover:text-foreground">
            About
          </Link>
          <Link to="/contact" className="text-muted-foreground hover:text-foreground">
            Contact
          </Link>
        </nav>
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        Data is provided for guidance only. Always confirm details with the school or the Ministry of
        Education.
      </div>
    </footer>
  );
}

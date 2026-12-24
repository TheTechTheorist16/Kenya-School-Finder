import { Link, useNavigate } from "@tanstack/react-router";
import {
  Briefcase,
  ChevronDown,
  GraduationCap,
  Heart,
  ListChecks,
  LogOut,
  Menu,
  Scale,
  Search,
  Trophy,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useSearchContext } from "@/context/SearchContext";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PRIMARY_NAV = [
  { to: "/", label: "Find schools" },
  { to: "/search", label: "Search" },
  { to: "/careers", label: "Careers" },
  { to: "/my-schools", label: "My schools" },
  { to: "/journey", label: "Journey" },
] as const;

const MORE_NAV = [
  { to: "/assistant", label: "AI school guide" },
  { to: "/favorites", label: "Favorites" },
  { to: "/compare", label: "Compare" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

const MOBILE_NAV = [
  { to: "/", label: "Find schools" },
  { to: "/assistant", label: "AI school guide" },
  { to: "/search", label: "Search" },
  { to: "/careers", label: "Careers" },
  { to: "/my-schools", label: "My schools" },
  { to: "/journey", label: "Journey" },
  { to: "/favorites", label: "Favorites" },
  { to: "/compare", label: "Compare" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const { favorites, compare, selectedSchools } = useSearchContext();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
    void navigate({ to: "/", replace: true });
  };

  const counts: Record<string, number> = {
    "/favorites": favorites.length,
    "/compare": compare.length,
    "/my-schools": selectedSchools.length,
  };

  const NavIcon = ({ to }: { to: string }) => {
    switch (to) {
      case "/search":
        return <Search className="size-4" aria-hidden="true" />;
      case "/careers":
        return <Briefcase className="size-4" aria-hidden="true" />;
      case "/my-schools":
        return <ListChecks className="size-4" aria-hidden="true" />;
      case "/journey":
        return <Trophy className="size-4" aria-hidden="true" />;
      default:
        return null;
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg" aria-label="Kenya School Finder home">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-glow)]">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-bold tracking-tight">Kenya School Finder</span>
            <span className="text-[11px] text-muted-foreground">Senior school pathways</span>
          </span>
        </Link>

        {/* Desktop primary pill nav */}
        <nav aria-label="Main" className="hidden items-center gap-1.5 lg:flex">
          {PRIMARY_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full border border-transparent px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{ className: "bg-primary text-primary-foreground border-primary hover:bg-primary" }}
            >
              <span className="flex items-center gap-1.5">
                <NavIcon to={item.to} />
                {item.label}
              </span>
            </Link>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-full border border-transparent px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=open]:bg-accent">
              More
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {MORE_NAV.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  <Link to={item.to} className="flex cursor-pointer items-center justify-between">
                    {item.label}
                    {counts[item.to] ? (
                      <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                        {counts[item.to]}
                      </span>
                    ) : null}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Desktop utility + account */}
        <div className="hidden items-center gap-1.5 lg:flex">
          <Link
            to="/favorites"
            className="relative inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Favorites"
          >
            <Heart className="size-[18px]" aria-hidden="true" />
            {(counts["/favorites"] ?? 0) > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {counts["/favorites"]}
              </span>
            )}
          </Link>

          <Link
            to="/compare"
            className="relative inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Compare"
          >
            <Scale className="size-[18px]" aria-hidden="true" />
            {(counts["/compare"] ?? 0) > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {counts["/compare"]}
              </span>
            )}
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="ml-1 inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium transition-colors hover:bg-accent">
                <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="size-4" aria-hidden="true" />
                </span>
                <span className="max-w-[10rem] truncate">{user.email}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/account">My account</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void handleSignOut()}>
                  <LogOut className="size-4" aria-hidden="true" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to="/login"
              className="ml-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Log in
            </Link>
          )}
        </div>

        {/* Tablet nav: show compact pills + account, hide on full desktop and mobile */}
        <nav aria-label="Tablet" className="hidden items-center gap-1 md:flex lg:hidden">
          {PRIMARY_NAV.slice(0, 4).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full border border-transparent px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{ className: "bg-primary text-primary-foreground border-primary hover:bg-primary" }}
            >
              {item.label}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-full border border-transparent px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=open]:bg-accent">
              More
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {MORE_NAV.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  <Link to={item.to} className="flex cursor-pointer items-center justify-between">
                    {item.label}
                    {counts[item.to] ? (
                      <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                        {counts[item.to]}
                      </span>
                    ) : null}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="ml-1 inline-flex size-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent">
                <UserRound className="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/account">My account</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void handleSignOut()}>
                  <LogOut className="size-4" aria-hidden="true" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to="/login"
              className="ml-1 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Log in
            </Link>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="inline-flex size-11 items-center justify-center rounded-xl border border-border text-foreground md:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
          <span className="sr-only">Toggle navigation</span>
        </button>
      </div>

      <div
        id="mobile-nav"
        className={cn("border-t border-border bg-background md:hidden", open ? "block" : "hidden")}
      >
        <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
          {MOBILE_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              activeProps={{ className: "bg-primary-soft text-primary" }}
            >
              {item.label}
              {counts[item.to] ? ` (${counts[item.to]})` : ""}
            </Link>
          ))}
          {user ? (
            <>
              <Link
                to="/account"
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                My account ({user.email})
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="rounded-xl px-4 py-3 text-left text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

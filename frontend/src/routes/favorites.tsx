import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { SchoolCard } from "@/components/SchoolCard/SchoolCard";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: "Saved schools — Kenya School Finder" },
      {
        name: "description",
        content: "Your shortlisted Kenyan secondary schools, saved on this device for quick access.",
      },
      { property: "og:title", content: "Saved schools — Kenya School Finder" },
      { property: "og:description", content: "Your shortlist of Kenyan secondary schools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favorites } = useSearchContext();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Shortlist</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Favorite schools</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        {favorites.length > 0
          ? `${favorites.length} school${favorites.length === 1 ? "" : "s"} saved on this device.`
          : "Schools you save appear here, stored on this device."}
      </p>

      <div className="mt-8">
        {favorites.length === 0 ? (
          <EmptyState
            title="No favorites yet"
            description="Tap the heart on any school card to build your shortlist. It stays on this device."
            icon={<Heart className="size-6" aria-hidden="true" />}
            action={
              <Button asChild className="h-11 rounded-xl">
                <Link to="/">Find schools</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {favorites.map((school) => (
              <SchoolCard key={school.school_id} school={school} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

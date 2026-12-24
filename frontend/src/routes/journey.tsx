import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, ListChecks, Search as SearchIcon } from "lucide-react";
import { useJourney } from "@/hooks/use-journey";
import { FunFacts, LevelProgress, QuestCard } from "@/components/Journey/Journey";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/journey")({
  head: () => ({
    meta: [
      { title: "School Journey quests & progress — Kenya School Finder" },
      {
        name: "description",
        content:
          "Track your senior school selection progress with quests, XP and levels — from choosing a pathway to completing your final list of 8 schools.",
      },
      { property: "og:title", content: "School Journey — Kenya School Finder" },
      {
        property: "og:description",
        content: "Quests, XP and levels that track your real school-selection progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JourneyPage,
});

function JourneyPage() {
  const { main, bonus } = useJourney();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Your progress</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">School Journey</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Every quest below is completed by your real actions on this site — choosing a pathway,
        exploring schools and building your list of 8. Nothing here changes your selections.
      </p>

      <LevelProgress className="mt-8" />

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold">Main quests</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {main.map((quest) => (
            <QuestCard key={quest.id} quest={quest} />
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold">Bonus quests</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Optional extras for exploring school information and learning fun facts.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {bonus.map((quest) => (
            <QuestCard key={quest.id} quest={quest} />
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold">School fun facts</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Reveal a fact to learn something new about Kenyan senior schools.
        </p>
        <div className="mt-4">
          <FunFacts />
        </div>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Button asChild className="h-11 rounded-xl px-5">
          <Link to="/">
            <Compass className="size-4" aria-hidden="true" />
            Continue your pathway
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-xl px-5">
          <Link to="/search">
            <SearchIcon className="size-4" aria-hidden="true" />
            Search schools
          </Link>
        </Button>
        <Button asChild variant="ghost" className="h-11 rounded-xl px-5">
          <Link to="/my-schools">
            <ListChecks className="size-4" aria-hidden="true" />
            My schools
          </Link>
        </Button>
      </div>
    </div>
  );
}

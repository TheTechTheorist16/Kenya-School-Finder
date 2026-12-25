import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, GraduationCap, Layers, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Kenya School Finder — How pathway matching works" },
      {
        name: "description",
        content:
          "Learn how Kenya School Finder maps senior school pathways, tracks and subject combinations to real schools, and how students can use it.",
      },
      { property: "og:title", content: "About Kenya School Finder" },
      {
        property: "og:description",
        content: "How pathway, track and subject combination selection works for Kenyan senior schools.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const FLOW = [
  {
    icon: Compass,
    title: "Pathway",
    body: "Senior school splits into STEM, Social Sciences and Arts & Sports Science. This is the broadest career direction.",
  },
  {
    icon: Layers,
    title: "Track",
    body: "Each pathway contains tracks — for example Pure Sciences, Applied Sciences or Technical Studies within STEM.",
  },
  {
    icon: GraduationCap,
    title: "Subject combination",
    body: "Tracks contain fixed subject combinations with a code such as ST1004. Learners choose a bundle, not individual subjects.",
  },
  {
    icon: Search,
    title: "Schools",
    body: "We then list schools with verified records for that combination. Compare the available location, accommodation, gender and subject-combination details side by side.",
  },
];

function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">About</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
        A clearer route into senior school
      </h1>
      <p className="mt-4 text-base text-muted-foreground">
        Kenya School Finder helps students and parents work out which secondary schools actually offer
        the subject combination a learner wants — without digging through spreadsheets or PDF lists.
      </p>

      <section aria-labelledby="why" className="mt-12">
        <h2 id="why" className="font-display text-2xl font-bold">
          Why it exists
        </h2>
        <p className="mt-3 text-muted-foreground">
          Under the senior school system, placement depends on pathways, tracks and pre-set subject
          combinations. Families are often asked to choose schools before they can see which
          combinations each school offers. This tool flips that around: choose the learning direction
          first, then see the schools that support it.
        </p>
      </section>

      <section aria-labelledby="how" className="mt-12">
        <h2 id="how" className="font-display text-2xl font-bold">
          How selection works
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {FLOW.map((item, i) => (
            <li key={item.title} className="surface-card p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Step {i + 1}
              </p>
              <h3 className="font-display text-lg font-bold">{item.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="use" className="mt-12">
        <h2 id="use" className="font-display text-2xl font-bold">
          How students can use it
        </h2>
        <ul className="mt-4 grid gap-3 text-sm text-muted-foreground">
          <li>Shortlist schools by saving favourites — they stay on your device.</li>
          <li>Compare up to four schools side by side on cluster, gender, accommodation and offerings.</li>
          <li>Filter by county and sub-county to find options close to home.</li>
          <li>Use the recommendation score as a guide to breadth of offerings, not a ranking of quality.</li>
        </ul>
      </section>

      <div className="surface-card mt-12 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-3 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
          Always confirm school details with the school or the Ministry of Education before applying.
        </p>
        <Button asChild className="h-11 rounded-xl">
          <Link to="/">Start searching</Link>
        </Button>
      </div>
    </div>
  );
}

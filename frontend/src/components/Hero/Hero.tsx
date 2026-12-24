import { Compass, GraduationCap, Layers, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: Compass, title: "Choose a pathway", body: "STEM, Social Sciences or Arts & Sports Science." },
  { icon: Layers, title: "Choose a track", body: "Narrow to the specialisation you care about." },
  { icon: GraduationCap, title: "Pick a combination", body: "Pre-set subject bundles, no guesswork." },
  { icon: Search, title: "Find matching schools", body: "Ranked, filterable and comparable." },
];

export function Hero({ onStart }: { onStart: () => void }) {
  const stats = useQuery({
    queryKey: ["statistics"],
    queryFn: api.getStatistics,
    staleTime: 60 * 60 * 1000,
  });

  const figures = [
    { label: "Schools", value: stats.data?.["schools"] },
    { label: "Subject combinations", value: stats.data?.["subject_combinations"] },
    { label: "Counties", value: stats.data?.["counties"] },
  ];

  return (
    <section className="hero-gradient relative overflow-hidden rounded-b-[2.5rem] text-ink-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]">
            Senior school placement, simplified
          </p>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Find the right secondary school in Kenya.
          </h1>
          <p className="mt-5 max-w-2xl text-base opacity-85 sm:text-lg">
            Find schools based on pathways, tracks and subject combinations — a guided four-step
            journey instead of a giant form.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={onStart} className="h-12 rounded-xl px-6 text-base">
              Start with a pathway
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-white/25 bg-white/10 px-6 text-base text-ink-foreground hover:bg-white/20 hover:text-ink-foreground"
            >
              <a href="/about">How it works</a>
            </Button>
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {figures.map((f) => (
              <div key={f.label}>
                <dt className="text-xs uppercase tracking-widest opacity-70">{f.label}</dt>
                <dd className="font-display text-2xl font-bold">
                  {f.value === undefined ? "—" : f.value.toLocaleString()}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="rounded-2xl border border-white/15 bg-white/8 p-5 backdrop-blur-sm transition-colors hover:bg-white/14"
            >
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest opacity-70">
                Step {i + 1}
              </span>
              <step.icon className="mt-3 size-5" aria-hidden="true" />
              <p className="mt-3 font-display text-base font-bold">{step.title}</p>
              <p className="mt-1 text-sm opacity-80">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

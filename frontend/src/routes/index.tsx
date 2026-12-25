import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { Hero } from "@/components/Hero/Hero";
import { StepProgress } from "@/components/StepProgress/StepProgress";
import { PathwaySelector } from "@/components/PathwaySelector/PathwaySelector";
import { TrackSelector } from "@/components/TrackSelector/TrackSelector";
import { CombinationSelector } from "@/components/CombinationSelector/CombinationSelector";
import { Results } from "@/components/Results/Results";
import { useSearchContext } from "@/context/SearchContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kenya School Finder — Senior school pathways & subject combinations" },
      {
        name: "description",
        content:
          "Find Kenyan secondary schools by senior school pathway, track and subject combination. Filter by county, gender, cluster and accommodation.",
      },
      { property: "og:title", content: "Kenya School Finder" },
      {
        property: "og:description",
        content: "Find schools based on pathways, tracks and subject combinations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { step } = useSearchContext();
  const wizardRef = useRef<HTMLDivElement>(null);

  const scrollToWizard = () => wizardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <Hero onStart={scrollToWizard} />
      <div
        ref={wizardRef}
        className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <StepProgress />
        <div className="mt-10">
          {step === 1 && <PathwaySelector />}
          {step === 2 && <TrackSelector />}
          {step === 3 && <CombinationSelector />}
          {step === 4 && <Results />}
        </div>
      </div>
    </>
  );
}

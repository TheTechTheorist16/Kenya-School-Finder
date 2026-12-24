import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  ArrowLeft,
  Briefcase,
  BookOpen,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  MapPin,
  Sparkles,
  Wrench,
} from "lucide-react";
import { api, apiErrorMessage } from "@/services/api";
import { recommendCareers, resolveCareer } from "@/lib/careers";
import { pathwayLabel } from "@/lib/pathways";
import { titleCase } from "@/lib/format";
import { useSearchContext } from "@/context/SearchContext";
import { ErrorState } from "@/components/common/States";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/careers/$careerId")({
  head: () => ({
    meta: [
      { title: "Career details — Kenya School Finder" },
      {
        name: "description",
        content:
          "Career overview, skills, education route, work environment and verified source for careers linked to Kenya's senior school pathways.",
      },
      { property: "og:title", content: "Career details — Kenya School Finder" },
      {
        property: "og:description",
        content:
          "See what a career involves, the subjects behind it and the qualification route, all linked to senior school pathways.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CareerDetailPage,
});

function CareerDetailPage() {
  const { careerId } = Route.useParams();
  const { pathway, track, combination } = useSearchContext();

  const careerQuery = useQuery({
    queryKey: ["career", careerId],
    queryFn: () => api.getCareer(careerId),
    retry: false,
    staleTime: 30 * 60 * 1000,
  });

  const career = useMemo(
    () => resolveCareer(careerId, careerQuery.data),
    [careerId, careerQuery.data],
  );

  const fitReasons = useMemo(() => {
    if (!career) return [];
    const [match] = recommendCareers([career], {
      pathway,
      track,
      combinationName: combination?.name ?? null,
      interests: [],
      skills: [],
    });
    return match?.reasons ?? [];
  }, [career, pathway, track, combination]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        to="/careers"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Career Explorer
      </Link>

      {careerQuery.isError && !career ? (
        <ErrorState
          message={apiErrorMessage(careerQuery.error)}
          onRetry={() => careerQuery.refetch()}
        />
      ) : !career ? (
        <div className="mt-6 space-y-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : (
        <>
          <header className="surface-card mt-6 p-6">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                <Briefcase className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h1 className="font-display text-3xl font-bold">{career.name}</h1>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium">
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">
                    {titleCase(career.category)}
                  </span>
                  {career.pathway && (
                    <span className="rounded-full bg-primary-soft px-2.5 py-1 text-primary">
                      {pathwayLabel(career.pathway)} pathway
                    </span>
                  )}
                  {career.track && (
                    <span className="rounded-full bg-success-soft px-2.5 py-1 text-success">
                      {titleCase(career.track)}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {career.description && (
              <p className="mt-4 text-muted-foreground">{career.description}</p>
            )}
          </header>

          {fitReasons.length > 0 && (
            <Section
              title="Why it may fit your subjects"
              icon={<Sparkles className="size-4" aria-hidden="true" />}
            >
              <ul className="space-y-2 text-sm text-muted-foreground">
                {fitReasons.map((reason) => (
                  <li key={reason}>• {reason}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                Guidance only — a subject combination does not guarantee eligibility for any course
                or job.
              </p>
            </Section>
          )}

          {career.subjects.length > 0 && (
            <Section
              title="Subjects that commonly lead here"
              icon={<BookOpen className="size-4" aria-hidden="true" />}
            >
              <div className="flex flex-wrap gap-2">
                {career.subjects.map((subject) => (
                  <span
                    key={subject}
                    className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground"
                  >
                    {subject}
                  </span>
                ))}
              </div>
            </Section>
          )}

          {career.skills.length > 0 && (
            <Section title="Important skills" icon={<Wrench className="size-4" aria-hidden="true" />}>
              <div className="flex flex-wrap gap-2">
                {career.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Section>
          )}

          {career.education_level && (
            <Section
              title="Education & qualifications"
              icon={<GraduationCap className="size-4" aria-hidden="true" />}
            >
              <p className="text-sm text-muted-foreground">{career.education_level}</p>
            </Section>
          )}

          {career.work_environment && (
            <Section title="Work environment" icon={<MapPin className="size-4" aria-hidden="true" />}>
              <p className="text-sm text-muted-foreground">{career.work_environment}</p>
            </Section>
          )}

          {career.fun_fact && (
            <Section title="Fun fact" icon={<Lightbulb className="size-4" aria-hidden="true" />}>
              <p className="text-sm text-muted-foreground">{career.fun_fact}</p>
            </Section>
          )}

          <footer className="mt-6 rounded-2xl border border-border/70 bg-secondary/40 p-5 text-xs text-muted-foreground">
            <p>
              Source:{" "}
              {career.source_url ? (
                <a
                  href={career.source_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  {career.source_url}
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              ) : (
                "Not recorded"
              )}
            </p>
            <p className="mt-1">Last verified: {career.last_verified ?? "Not recorded"}</p>
          </footer>
        </>
      )}
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-card mt-5 p-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold">
        <span className="grid size-8 place-items-center rounded-lg bg-secondary text-secondary-foreground">
          {icon}
        </span>
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

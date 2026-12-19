import { Mail, MessageSquare, Star, Users } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { HeroCampusPreview } from "@/components/hero-campus-preview";
import { HeroCampusPreviewLive } from "@/components/hero-campus-preview-live";
import { HeroSearchBox } from "@/components/hero-search-box";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const pillars = [
  {
    title: "Authentic university reviews",
    description:
      "Read ratings on coursework, campus life, and lab facilities written by current students.",
  },
  {
    title: "Threaded campus discussions",
    description:
      "Ask admissions or housing questions and get direct, candid answers from peers already there.",
  },
  {
    title: "Community-ranked suggestions",
    description:
      "Propose features or campus data updates and upvote the changes students want most.",
  },
];

const stats = [
  {
    icon: Users,
    value: "50K+",
    label: "Students",
  },
  {
    icon: Star,
    value: "10K+",
    label: "Reviews",
  },
  {
    icon: MessageSquare,
    value: "2.5K+",
    label: "Universities",
  },
] as const;

const Hero = () => {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Background Elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklch,var(--primary)_10%,transparent),transparent_55%),radial-gradient(ellipse_at_bottom_left,color-mix(in_oklch,var(--chart-2)_8%,transparent),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-[6%] -z-10 size-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-[4%] -z-10 size-80 rounded-full bg-accent/70 blur-3xl"
      />

      {/* Floating Shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-[3%] -z-10 hidden size-11 rotate-12 rounded-2xl border border-primary/20 bg-card/70 shadow-sm backdrop-blur-md xl:block animate-hero-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 right-[4%] -z-10 hidden size-8 -rotate-12 rounded-xl border border-border/80 bg-accent/80 shadow-xs backdrop-blur-md xl:block animate-hero-float-delayed"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] bottom-24 -z-10 hidden size-9 rounded-full border border-primary/20 bg-primary/12 shadow-xs xl:block animate-hero-float"
      />

      <div className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col justify-center gap-14 px-4 py-12 sm:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Editorial Lead */}
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <Badge variant="secondary" className="gap-2 px-3 py-1">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-primary"
              />
              Discover your ideal campus
            </Badge>

            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Bring your own laptop.
            </h1>

            <p className="max-w-[58ch] text-pretty text-lg leading-relaxed text-muted-foreground">
              Loop is a student-powered directory for university reviews, candid
              campus discussions, and shared academic notes. Built to help you
              choose where to study with real context, not brochures.
            </p>

            {/* Search Bar */}
            <HeroSearchBox />

            <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
              <Button
                size="sm"
                variant="outline"
                render={<Link href="/account/suggest" />}
                nativeButton={false}
                className="w-full sm:w-auto"
              >
                Community Suggestions
              </Button>
              <Button
                size="sm"
                variant="ghost"
                render={
                  <a href="mailto:thesushilsharma@proton.me">
                    <Mail data-icon="inline-start" aria-hidden="true" />
                    Contact
                  </a>
                }
                nativeButton={false}
                className="w-full sm:w-auto"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="flex items-center gap-2.5">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-base font-bold text-foreground tabular-nums">
                        {stat.value}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {stat.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Interactive Campus Preview */}
          <div className="lg:col-span-5">
            <Suspense fallback={<HeroCampusPreview />}>
              <HeroCampusPreviewLive />
            </Suspense>
          </div>
        </div>

        {/* Quiet Hairline Feature Strip */}
        <Separator />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="flex flex-col gap-1.5">
              <h2 className="text-balance text-base font-semibold text-foreground">
                {pillar.title}
              </h2>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;

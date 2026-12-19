import { ArrowRight, Mail, MessageSquare, Star, Users } from "lucide-react";
import Link from "next/link";
import { HeroCampusPreview } from "@/components/hero-campus-preview";
import { Button } from "@/components/ui/button";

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
    <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col justify-center gap-14 px-4 py-12 sm:py-20">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Editorial Lead */}
        <div className="flex flex-col items-start gap-6 lg:col-span-7">
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Bring your own laptop.
          </h1>

          <p className="max-w-[58ch] text-pretty text-lg leading-relaxed text-muted-foreground">
            Loop is a student-powered directory for university reviews, candid
            campus discussions, and shared academic notes. Built to help you
            choose where to study with real context, not brochures.
          </p>

          <div className="flex w-full flex-wrap items-center gap-3 pt-1 sm:w-auto">
            <Button
              size="lg"
              render={<Link href="/account/uni" />}
              nativeButton={false}
              className="w-full sm:w-auto"
            >
              Explore Universities
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/account/suggest" />}
              nativeButton={false}
              className="w-full sm:w-auto"
            >
              Community Suggestions
            </Button>
            <Button
              size="lg"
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

          <div className="flex flex-wrap items-center gap-6 pt-2">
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
          <HeroCampusPreview />
        </div>
      </div>

      {/* Quiet Hairline Feature Strip */}
      <div className="grid grid-cols-1 gap-8 border-t pt-10 md:grid-cols-3">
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
    </section>
  );
};

export default Hero;

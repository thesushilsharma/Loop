import {
  ArrowRight,
  GraduationCap,
  MapPin,
  MessageSquare,
  Search,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/ui/star-rating";
import { getPublicLandingUniversities } from "@/drizzle/queries/uni";
import { formatCountLabel, formatRating } from "@/lib/utils";

const FEATURES = [
  {
    icon: Search,
    title: "Smart Discovery",
    description:
      "Search universities by region, country, and student ratings to compare campuses side by side.",
  },
  {
    icon: Star,
    title: "Authentic Reviews",
    description:
      "Read honest ratings and candid coursework reviews written directly by enrolled students.",
  },
  {
    icon: MessageSquare,
    title: "Community Suggestions",
    description:
      "Propose platform improvements, ask questions, and upvote the discussions that matter most.",
  },
  {
    icon: Trophy,
    title: "Contributor Leaderboard",
    description:
      "Earn reputation tiers from Newcomer to Legend as your reviews and discussions help peers.",
  },
  {
    icon: Users,
    title: "Student-First Context",
    description:
      "Skip marketing brochures and learn how housing, studios, and advising work day to day.",
  },
  {
    icon: Shield,
    title: "Protected Accounts",
    description:
      "Secured with Neon Managed Auth and Postgres Row-Level Security across every member workspace.",
  },
] as const;

const LANDING_UNIVERSITY_LIMIT = 14;
const LANDING_SKELETON_KEYS = Array.from(
  { length: LANDING_UNIVERSITY_LIMIT },
  (_, index) => `u-${index + 1}`,
);

export function FeaturedUniversitiesSkeleton() {
  return (
    <section
      id="universities"
      className="border-t bg-background py-16 sm:py-20"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-5 w-80 max-w-full" />
          </div>
          <Skeleton className="h-9 w-44" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_SKELETON_KEYS.map((key) => (
            <Card key={key} className="h-full overflow-hidden">
              <Skeleton className="h-48 w-full rounded-none" />
              <CardHeader className="gap-1.5">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="border-t pt-4">
                <Skeleton className="h-6 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function FeaturedUniversitiesSection() {
  const universities = await getPublicLandingUniversities(
    LANDING_UNIVERSITY_LIMIT,
  );

  return (
    <section
      id="universities"
      className="border-t bg-background py-16 sm:py-20"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-2">
            <h2 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Top Universities
            </h2>
            <p className="max-w-[54ch] text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore campuses recognized for strong student satisfaction, lab
              access, and active peer communities.
            </p>
          </div>
          <Button
            variant="outline"
            render={<Link href="/account/uni" />}
            nativeButton={false}
            className="self-start sm:self-auto"
          >
            View All Universities
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {universities.map((uni) => (
            <Link
              key={uni.universityId}
              href={`/account/uni/${uni.universityId}`}
              className="group block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full overflow-hidden transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-md">
                <div className="relative h-48 w-full overflow-hidden bg-muted">
                  {uni.imageUrl ? (
                    <Image
                      src={uni.imageUrl}
                      alt={`${uni.title} campus`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <GraduationCap className="size-10" aria-hidden="true" />
                    </div>
                  )}
                  {uni.featured && (
                    <Badge className="absolute top-3 left-3">Featured</Badge>
                  )}
                </div>

                <CardHeader className="gap-1.5">
                  <CardTitle
                    dir="auto"
                    className="text-balance text-lg leading-snug transition-colors group-hover:text-primary"
                  >
                    {uni.title}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    <span dir="auto">
                      {uni.region}, {uni.country}
                    </span>
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex items-center justify-between gap-4 border-t pt-4">
                  <div className="flex items-center gap-2">
                    <StarRating rating={uni.averageRating} />
                    <span className="text-sm font-medium text-foreground tabular-nums">
                      {formatRating(uni.averageRating)}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      ({formatCountLabel(uni.reviewCount, "review")})
                    </span>
                  </div>
                  {uni.studentCount && (
                    <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                      {uni.studentCount}
                    </span>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="border-t bg-muted/35 py-16 sm:py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 sm:px-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Everything you need to make the right choice
          </h2>
          <p className="max-w-[56ch] text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
            Loop brings together verified student context, interactive rating
            meters, and collaborative campus discussions in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-md"
              >
                <CardHeader className="gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CTASection({ isAuthenticated }: { isAuthenticated: boolean }) {
  return (
    <section className="border-t bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Card className="overflow-hidden border-primary/20 bg-accent/40 shadow-sm">
          <CardContent className="flex flex-col items-center gap-6 px-6 py-12 text-center sm:px-12 sm:py-16">
            <Badge variant="secondary" className="gap-1.5">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Built with real student voices
            </Badge>

            <div className="flex flex-col gap-3">
              <h2 className="max-w-2xl text-balance text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Ready to explore campuses with real student context?
              </h2>
              <p className="mx-auto max-w-[52ch] text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                Create your account to browse private university reviews, vote
                on suggestions, and climb the contributor leaderboard.
              </p>
            </div>

            <CardFooter className="flex w-full flex-col justify-center gap-3 p-0 sm:w-auto sm:flex-row">
              {isAuthenticated ? (
                <>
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
                    render={<Link href="/account/leaderboard" />}
                    nativeButton={false}
                    className="w-full sm:w-auto"
                  >
                    <TrendingUp data-icon="inline-start" aria-hidden="true" />
                    View Leaderboard
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="lg"
                    variant="outline"
                    render={<Link href="/auth/sign-in">Sign In</Link>}
                    nativeButton={false}
                    className="w-full sm:w-auto"
                  />
                  <Button
                    size="lg"
                    render={<Link href="/auth/sign-up" />}
                    nativeButton={false}
                    className="w-full sm:w-auto"
                  >
                    Create Free Account
                    <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                </>
              )}
            </CardFooter>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

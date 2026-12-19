import {
  ArrowRight,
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
import { RatingGauge } from "@/components/ui/rating-gauge";
import { formatCountLabel } from "@/lib/utils";

const FEATURED_UNIVERSITIES = [
  {
    name: "Khalifa University",
    location: "Abu Dhabi",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop",
    rating: 4.9,
    reviewCount: 642,
    studentCount: "4,000+ students",
    featured: true,
  },
  {
    name: "United Arab Emirates University",
    location: "Al Ain",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?w=800&auto=format&fit=crop",
    rating: 4.7,
    reviewCount: 890,
    studentCount: "14,000+ students",
    featured: true,
  },
  {
    name: "American University of Sharjah",
    location: "Sharjah",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1546412414-e1885259563a?w=800&auto=format&fit=crop",
    rating: 4.8,
    reviewCount: 754,
    studentCount: "6,000+ students",
    featured: true,
  },
  {
    name: "University of Wollongong in Dubai",
    location: "Dubai Knowledge Park",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=800&auto=format&fit=crop",
    rating: 4.7,
    reviewCount: 684,
    studentCount: "5,100+ students",
    featured: true,
  },
  {
    name: "Middlesex University Dubai",
    location: "Dubai Knowledge Park",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=800&auto=format&fit=crop",
    rating: 4.7,
    reviewCount: 712,
    studentCount: "7,100+ students",
    featured: true,
  },
  {
    name: "Canadian University Dubai",
    location: "City Walk, Dubai",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop",
    rating: 4.6,
    reviewCount: 495,
    studentCount: "1,700+ students",
    featured: false,
  },
  {
    name: "Heriot-Watt University Dubai",
    location: "Dubai Knowledge Park",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop",
    rating: 4.8,
    reviewCount: 628,
    studentCount: "5,000+ students",
    featured: true,
  },
  {
    name: "University of Birmingham Dubai",
    location: "Dubai International Academic City",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=800&auto=format&fit=crop",
    rating: 4.7,
    reviewCount: 380,
    studentCount: "2,000+ students",
    featured: false,
  },
  {
    name: "American University in Dubai",
    location: "Dubai Media City",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=800&auto=format&fit=crop",
    rating: 4.6,
    reviewCount: 540,
    studentCount: "2,500+ students",
    featured: false,
  },
  {
    name: "Manipal Academy of Higher Education",
    location: "Dubai International Academic City",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&auto=format&fit=crop",
    rating: 4.5,
    reviewCount: 460,
    studentCount: "2,500+ students",
    featured: false,
  },
  {
    name: "University of Sharjah",
    location: "Sharjah",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&auto=format&fit=crop",
    rating: 4.6,
    reviewCount: 512,
    studentCount: "18,000+ students",
    featured: false,
  },
  {
    name: "New York University Abu Dhabi",
    location: "Abu Dhabi",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1551041777-ed277b8dd348?w=800&auto=format&fit=crop",
    rating: 4.9,
    reviewCount: 430,
    studentCount: "2,200+ students",
    featured: false,
  },
  {
    name: "Abu Dhabi University",
    location: "Abu Dhabi / Al Ain",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop",
    rating: 4.6,
    reviewCount: 485,
    studentCount: "8,000+ students",
    featured: false,
  },
  {
    name: "Zayed University",
    location: "Dubai / Abu Dhabi",
    country: "UAE",
    image:
      "https://images.unsplash.com/photo-1526495124232-a04e1849168c?w=800&auto=format&fit=crop",
    rating: 4.6,
    reviewCount: 589,
    studentCount: "10,000+ students",
    featured: false,
  },
] as const;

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

export function FeaturedUniversitiesSection() {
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
          {FEATURED_UNIVERSITIES.map((uni) => (
            <Link
              key={uni.name}
              href="/account/uni"
              className="group block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full overflow-hidden transition-[border-color,box-shadow] duration-150 [content-visibility:auto] [contain-intrinsic-size:auto_360px] hover:border-primary/40 hover:shadow-md">
                <div className="relative h-48 w-full overflow-hidden bg-muted">
                  <Image
                    src={uni.image}
                    alt={`${uni.name} campus`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                  />
                  {uni.featured && (
                    <Badge className="absolute top-3 left-3">Featured</Badge>
                  )}
                </div>

                <CardHeader className="gap-1.5">
                  <CardTitle className="text-balance text-lg leading-snug group-hover:text-primary transition-colors">
                    {uni.name}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {uni.location}, {uni.country}
                    </span>
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex items-center justify-between gap-4 border-t pt-4">
                  <div className="flex items-center gap-2.5">
                    <RatingGauge
                      value={uni.rating}
                      size="sm"
                      showLabel={false}
                      showEmoji={true}
                    />
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatCountLabel(uni.reviewCount, "review")}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    {uni.studentCount}
                  </span>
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

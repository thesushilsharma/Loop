import {
  ArrowRight,
  GraduationCap,
  Mail,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    title: "University Reviews",
    description:
      "Share and discover authentic reviews, ratings, and campus insights from real students.",
    icon: GraduationCap,
  },
  {
    title: "Student Discussions",
    description:
      "Engage in thoughtful discussions, ask questions, and trade advice with peers.",
    icon: MessageSquare,
  },
  {
    title: "Community Driven",
    description:
      "Upvote helpful answers, suggest improvements, and shape a thriving student network.",
    icon: Sparkles,
  },
];

const stats = [
  { value: "10k+", label: "Active Students" },
  { value: "50+", label: "Universities" },
  { value: "100k+", label: "Discussions" },
];

const Hero = () => {
  return (
    <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col items-center justify-center gap-16 px-4 py-16 sm:py-24">
      {/* Hero Content */}
      <div className="flex max-w-3xl flex-col items-center gap-6 text-center">
        <Badge variant="secondary">Student-Powered University Network</Badge>
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Bring your own <span className="text-primary">Laptop</span>
        </h1>

        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-lg text-muted-foreground">
            Loop is your student-powered platform for authentic university
            reviews, discussions, and knowledge sharing. Join the community
            where your voice matters.
          </p>
          <p className="text-sm font-medium text-foreground">
            A platform of the student, by the student, and for the student.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex w-full flex-col items-center justify-center gap-3 pt-2 sm:w-auto sm:flex-row">
          <Button
            size="lg"
            render={<Link href="/account/uni" />}
            nativeButton={false}
            className="w-full sm:w-auto"
          >
            Explore Platform
            <ArrowRight data-icon="inline-end" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            render={
              <a href="mailto:thesushilsharma@proton.me">
                <Mail data-icon="inline-start" />
                Contact Me
              </a>
            }
            nativeButton={false}
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid w-full gap-6 md:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card
              key={feature.title}
              className="transition-all duration-200 hover:border-primary/40 hover:shadow-md"
            >
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Stats Section */}
      <div className="flex w-full flex-col items-center gap-8">
        <Separator />
        <p className="text-center text-sm text-muted-foreground">
          Join thousands of students already on Loop
        </p>
        <div className="flex flex-wrap justify-center gap-10 md:gap-20">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 text-center"
            >
              <span className="text-3xl font-bold tracking-tight text-primary">
                {stat.value}
              </span>
              <span className="text-sm text-muted-foreground">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;

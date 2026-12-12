import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
        <h1 className="text-7xl font-extrabold tracking-tight text-destructive lg:text-8xl">
          404
        </h1>
        <p className="text-2xl font-bold text-foreground lg:text-3xl">
          Something&apos;s missing.
        </p>
        <p className="text-base text-muted-foreground">
          Sorry, we can&apos;t find that page. You&apos;ll find lots to explore
          on the home page.
        </p>
        <Button
          render={<Link href="/" />}
          nativeButton={false}
          className="mt-2"
        >
          Go to Home Page
        </Button>
      </div>
    </section>
  );
}

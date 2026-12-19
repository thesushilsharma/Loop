import { Suspense } from "react";
import { Footer } from "@/components/footer";
import Header from "@/components/header";
import Hero from "@/components/hero";
import {
  CTASection,
  FeaturedUniversitiesSection,
  FeaturedUniversitiesSkeleton,
  FeaturesSection,
} from "@/components/landing-sections";
import { getCurrentUser } from "@/lib/auth/session";

async function AuthHeader() {
  const user = await getCurrentUser();
  return <Header isAuthenticated={Boolean(user)} user={user} />;
}

async function AuthCTA() {
  const user = await getCurrentUser();
  return <CTASection isAuthenticated={Boolean(user)} />;
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<Header isAuthenticated={false} user={null} />}>
        <AuthHeader />
      </Suspense>
      <main className="flex flex-1 flex-col">
        <Hero />
        <Suspense fallback={<FeaturedUniversitiesSkeleton />}>
          <FeaturedUniversitiesSection />
        </Suspense>
        <FeaturesSection />
        <Suspense fallback={<CTASection isAuthenticated={false} />}>
          <AuthCTA />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

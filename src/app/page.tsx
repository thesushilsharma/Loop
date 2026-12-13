import { Suspense } from "react";
import { Footer } from "@/components/footer";
import Header from "@/components/header";
import Hero from "@/components/hero";
import { getCurrentUser } from "@/lib/auth/session";

async function AuthHeader() {
  const user = await getCurrentUser();
  return <Header isAuthenticated={Boolean(user)} user={user} />;
}

export default function Home() {
  return (
    <div>
      <Suspense fallback={<Header isAuthenticated={false} user={null} />}>
        <AuthHeader />
      </Suspense>
      <main className="flex min-h-screen flex-col">
        {/* Navigation Bar */}
        <Hero />
      </main>
      <Footer />
    </div>
  );
}

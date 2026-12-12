import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { Suspense } from "react";
import { Footer } from "@/components/footer";
import Header from "@/components/header";
import Hero from "@/components/hero";

async function AuthHeader() {
  const { isAuthenticated, getUser } = getKindeServerSession();
  const [user, isAuth] = await Promise.all([getUser(), isAuthenticated()]);
  return <Header isAuthenticated={!!isAuth} user={user} />;
}

export default function Home() {
  return (
    <div>
      <Suspense fallback={<Header isAuthenticated={false} user={null} />}>
        <AuthHeader />
      </Suspense>
      <main className="min-h-screen flex flex-col">
        {/* Navigation Bar */}
        <Hero />
      </main>
      <Footer />
    </div>
  );
}

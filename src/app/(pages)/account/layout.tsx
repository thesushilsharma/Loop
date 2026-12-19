import { type ReactNode, Suspense } from "react";
import Header from "@/components/header";
import { getCurrentUser } from "@/lib/auth/session";

async function AccountHeader() {
  const user = await getCurrentUser();
  return <Header isAuthenticated={Boolean(user)} user={user} />;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Suspense fallback={<Header isAuthenticated user={null} />}>
        <AccountHeader />
      </Suspense>
      <div className="flex-1">{children}</div>
    </div>
  );
}

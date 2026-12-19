import { type ReactNode, Suspense } from "react";
import { AccountShell } from "@/components/account-shell";
import { getCurrentUser } from "@/lib/auth/session";

async function AuthenticatedAccountShell({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  return <AccountShell user={user}>{children}</AccountShell>;
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AccountShell user={null}>{children}</AccountShell>}>
      <AuthenticatedAccountShell>{children}</AuthenticatedAccountShell>
    </Suspense>
  );
}

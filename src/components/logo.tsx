import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      translate="no"
      className="text-xl font-bold tracking-tight text-foreground transition-colors hover:text-primary"
    >
      Loop
    </Link>
  );
}

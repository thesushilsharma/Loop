import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      translate="no"
      className="-ml-2 inline-flex items-center rounded-lg px-2 py-1 text-xl font-bold tracking-tight text-foreground transition-[color,transform] duration-150 ease-out outline-none select-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]"
    >
      Loop
    </Link>
  );
}

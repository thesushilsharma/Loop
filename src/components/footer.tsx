import { cacheLife } from "next/cache";
import Link from "next/link";
import { SiGithub, SiLinkedin } from "react-icons/si";

export async function Footer() {
  "use cache";
  cacheLife("days");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t">
      <div className="container mx-auto flex flex-col items-center justify-between px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] md:flex-row">
        <p className="text-sm text-muted-foreground">
          © {currentYear} Loop. All rights reserved.
        </p>
        <div className="mt-4 flex items-center gap-4 md:mt-0">
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary"
          >
            <SiGithub className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">GitHub</span>
          </Link>
          <Link
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary"
          >
            <SiLinkedin className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">LinkedIn</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

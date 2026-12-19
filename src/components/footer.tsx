import { cacheLife } from "next/cache";
import { SiGithub, SiLinkedin } from "react-icons/si";

const SOCIAL_LINKS = [
  {
    href: "https://github.com/thesushilsharma/Loop",
    label: "GitHub",
    Icon: SiGithub,
  },
  {
    href: "https://www.linkedin.com/in/thesushilsharma",
    label: "LinkedIn",
    Icon: SiLinkedin,
  },
] as const;

export async function Footer() {
  "use cache";
  cacheLife("days");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] text-center md:flex-row md:text-left">
        <p className="text-sm text-muted-foreground">
          © {currentYear} Loop. All rights reserved.
        </p>

        <p className="text-sm text-muted-foreground">
          Made with <span aria-hidden="true">❤️</span>
          <span className="sr-only">love</span> for students worldwide
        </p>

        <div className="flex items-center gap-1.5">
          {SOCIAL_LINKS.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-[color,background-color,transform] duration-150 ease-out outline-none hover:bg-accent hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]"
            >
              <Icon className="size-4.5" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

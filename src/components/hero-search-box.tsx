"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export function HeroSearchBox() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const hasQuery = query.length > 0;

  const handleClear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    const target = trimmed
      ? `/account/uni?query=${encodeURIComponent(trimmed)}`
      : "/account/uni";

    startTransition(() => {
      router.push(target);
    });
  };

  return (
    <form
      action="/account/uni"
      method="GET"
      onSubmit={handleSubmit}
      className="w-full max-w-xl"
    >
      <FieldGroup className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Field className="flex-1">
          <FieldLabel htmlFor="hero-uni-search" className="sr-only">
            Search universities, locations, or countries
          </FieldLabel>
          <InputGroup className="h-10 bg-card transition-[border-color,box-shadow] duration-150 ease-out">
            <InputGroupAddon>
              <Search
                aria-hidden="true"
                className="transition-colors duration-150 ease-out group-focus-within/input-group:text-primary"
              />
            </InputGroupAddon>
            <InputGroupInput
              id="hero-uni-search"
              ref={inputRef}
              type="search"
              name="query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search universities, locations, or countries…"
              autoComplete="off"
              className="[&::-webkit-search-cancel-button]:hidden"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="button"
                size="icon-xs"
                aria-label="Clear search"
                aria-hidden={!hasQuery}
                tabIndex={hasQuery ? 0 : -1}
                onClick={handleClear}
                className={cn(
                  "transition-[opacity,transform,background-color] duration-150 ease-out",
                  hasQuery
                    ? "scale-100 opacity-100"
                    : "pointer-events-none scale-95 opacity-0",
                )}
              >
                <X aria-hidden="true" />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>

        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="group/explore w-full shrink-0 sm:w-auto"
        >
          <span className="grid items-center">
            <span
              className={cn(
                "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-out",
                isPending ? "invisible opacity-0" : "visible opacity-100",
              )}
            >
              <span>Explore Now</span>
              <ArrowRight
                data-icon="inline-end"
                aria-hidden="true"
                className="transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover/explore:translate-x-0.5"
              />
            </span>
            <span
              aria-hidden={!isPending}
              className={cn(
                "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-out",
                isPending ? "visible opacity-100" : "invisible opacity-0",
              )}
            >
              <Spinner aria-hidden="true" />
              <span>Searching…</span>
            </span>
          </span>
        </Button>
      </FieldGroup>
    </form>
  );
}

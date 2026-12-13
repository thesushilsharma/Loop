import { ArrowLeft, ExternalLink, Globe, MapPin } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/ui/star-rating";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Discussions } from "@/components/uni-discussions";
import { UniReviews } from "@/components/uni-reviews";
import { getUniversityById } from "@/drizzle/queries/uni";
import { verifySession } from "@/lib/auth/session";
import { formatRating } from "@/lib/utils";

function UniversityDetailSkeleton() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-9 w-36" />
      <Skeleton className="h-10 w-72" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
        </div>
        <div className="flex flex-col gap-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

async function UniversityContent({
  params,
}: {
  params: Promise<{ uniId: string }>;
}) {
  await verifySession();
  const { uniId } = await params;
  const parsedUniId = Number(uniId);
  const university =
    Number.isInteger(parsedUniId) && parsedUniId > 0
      ? await getUniversityById(parsedUniId)
      : null;

  if (!university) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>University not found</EmptyTitle>
            <EmptyDescription>
              The university you are looking for could not be found or may have
              been removed.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/account/uni" />} nativeButton={false}>
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Back to Universities
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const numericRating = Number(university.rating) || 0;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/account/uni" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          All Universities
        </Button>
      </div>

      {/* Title & Location */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {university.country && (
            <Badge variant="secondary">{university.country}</Badge>
          )}
          {university.region && (
            <Badge variant="outline">{university.region}</Badge>
          )}
        </div>
        <h1
          dir="auto"
          className="text-3xl font-bold tracking-tight text-balance text-foreground wrap-anywhere md:text-4xl"
        >
          {university.title}
        </h1>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Hero Image */}
          <div
            className="relative h-64 w-full overflow-hidden rounded-xl border bg-muted bg-cover bg-center shadow-xs md:h-80"
            style={
              university.imageUrl
                ? { backgroundImage: `url(${university.imageUrl})` }
                : undefined
            }
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          </div>

          {/* Overview Card */}
          <Card>
            <CardHeader>
              <CardTitle dir="auto" className="wrap-anywhere">
                About {university.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              {university.description && (
                <p
                  dir="auto"
                  className="leading-relaxed text-pretty text-muted-foreground wrap-anywhere"
                >
                  {university.description}
                </p>
              )}

              {/* External Links */}
              <div className="flex flex-col gap-3 sm:flex-row">
                {university.websiteLink && (
                  <Button
                    render={
                      <a
                        href={university.websiteLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Globe data-icon="inline-start" aria-hidden="true" />
                        Visit Website
                        <ExternalLink
                          data-icon="inline-end"
                          aria-hidden="true"
                        />
                      </a>
                    }
                    nativeButton={false}
                    className="w-full sm:w-auto"
                  />
                )}
                {university.linkedinLink && (
                  <Button
                    variant="outline"
                    render={
                      <a
                        href={university.linkedinLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        LinkedIn
                        <ExternalLink
                          data-icon="inline-end"
                          aria-hidden="true"
                        />
                      </a>
                    }
                    nativeButton={false}
                    className="w-full sm:w-auto"
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Info</CardTitle>
              <CardDescription>Campus overview and rating</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {university.address && (
                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  <span dir="auto" className="min-w-0 wrap-anywhere">
                    {university.address}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 p-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Average Rating
                  </span>
                  <StarRating rating={numericRating} />
                </div>
                <Badge
                  variant="secondary"
                  className="shrink-0 text-sm font-semibold tabular-nums"
                >
                  {formatRating(numericRating)} / 5
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Map */}
          {university.maps && (
            <Card>
              <CardHeader>
                <CardTitle>Campus Location</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative h-64 w-full overflow-hidden rounded-lg border">
                  <iframe
                    src={university.maps}
                    title={`${university.title} Location`}
                    aria-label="University Location Map"
                    className="absolute inset-0 size-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="reviews" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:w-96">
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="discussions">Discussions</TabsTrigger>
        </TabsList>
        <TabsContent value="reviews" className="mt-4">
          <UniReviews universityId={String(university.universityId)} />
        </TabsContent>
        <TabsContent value="discussions" className="mt-4">
          <Discussions universityId={String(university.universityId)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function UniversityDetail({
  params,
}: {
  params: Promise<{ uniId: string }>;
}) {
  return (
    <Suspense fallback={<UniversityDetailSkeleton />}>
      <UniversityContent params={params} />
    </Suspense>
  );
}

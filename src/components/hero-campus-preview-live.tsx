import {
  HeroCampusPreview,
  type HeroCampusSample,
} from "@/components/hero-campus-preview";
import { getPublicLandingUniversities } from "@/drizzle/queries/uni";

function toShortCampusLabel(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("united arab emirates")) return "UAEU";
  if (lower.includes("american university of sharjah")) return "AUS";
  if (lower.includes("american university in dubai")) return "AUD";
  if (lower.includes("massachusetts institute of technology")) return "MIT";
  if (lower.includes("indian institute of technology bombay")) {
    return "IIT Bombay";
  }
  if (lower.includes("indian institute of science")) return "IISc";
  if (lower.includes("australian national university")) return "ANU";
  if (lower.includes("khalifa")) return "Khalifa";
  if (lower.includes("heriot-watt")) return "Heriot-Watt";
  if (lower.includes("wollongong")) return "UOWD";
  if (lower.includes("middlesex")) return "MDX Dubai";
  if (lower.includes("zayed")) return "Zayed";
  const cleaned = title.replace(/^University of\s+/i, "").trim();
  const firstWord = cleaned.split(/\s+/)[0] ?? title;
  return firstWord.slice(0, 14);
}

export async function HeroCampusPreviewLive() {
  const universities = await getPublicLandingUniversities(3);

  const samples: HeroCampusSample[] = universities.map((uni) => ({
    id: String(uni.universityId),
    shortName: toShortCampusLabel(uni.title),
    name: uni.title,
    location: `${uni.region}, ${uni.country}`,
    tuitionTier: uni.tuitionTier,
    tuitionRange: uni.tuitionRange,
    verdict: uni.verdict,
    reviewCount: uni.reviewCount,
    studentCount: uni.studentCount,
    highlight: uni.address
      ? `Located at ${uni.address}. Compare Campus Meter verdicts, student reviews, and discussions.`
      : "Compare Campus Meter verdicts, student reviews, and live discussions.",
    href: `/account/uni/${uni.universityId}`,
  }));

  return <HeroCampusPreview samples={samples} />;
}

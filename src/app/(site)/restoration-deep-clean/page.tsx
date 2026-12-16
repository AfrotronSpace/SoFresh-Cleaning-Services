import { AdLanding } from "@/components/site/ad-landing";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { buildMetadata } from "@/lib/seo";

// Ad landing page — see src/lib/landing-pages.ts. Kept out of organic search
// (noindex) so it never competes with /services/restoration-deep-clean.
export const dynamic = "force-dynamic";

const page = LANDING_PAGES.restoration;

export const metadata = buildMetadata({
  title: page.seoTitle,
  description: page.seoDescription,
  path: page.path,
  noIndex: true,
});

export default function RestorationLandingPage() {
  return <AdLanding page={page} />;
}

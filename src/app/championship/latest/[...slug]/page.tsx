import { redirect } from 'next/navigation';
import { LATEST_YEAR } from '@/lib/constants';
import { getChampionshipSections } from '@/lib/championship-data';

export const dynamic = "force-static";

// Redirects any `/championship/latest/*` path to the newest available year.
// If no extra path segments are provided, we assume `information` by default.
export default async function ChampionshipLatestPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const resolvedParams = await params;
  const slugPath = resolvedParams.slug && resolvedParams.slug.length > 0 ? resolvedParams.slug.join('/') : 'information';
  redirect(`/championship/${LATEST_YEAR}/${slugPath}`);
}

export async function generateStaticParams() {
  const sections = await getChampionshipSections(LATEST_YEAR);
  return sections.map((section) => ({ slug: [section] as string[] }));
}

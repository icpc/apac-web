import { notFound } from 'next/navigation';
import { AVAILABLE_YEARS } from "@/lib/constants";
import ChampionshipClient from './championship-client';
import {
  getAvailableSectionsByYear,
  getChampionshipNavItems,
  getSectionSubfolderContents,
} from "@/lib/championship-data";

const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '');
};

export const dynamic = "force-static";

// Main page component
export default async function ChampionshipPage({ params }: { params: Promise<{ year: string, section: string }> }) {
  const { year, section } = await params;

  if (!AVAILABLE_YEARS.includes(year)) {
    notFound();
  }

  const [subfolderContentsArray, navigationItems, sectionsByYear] = await Promise.all([
    getSectionSubfolderContents(year, section),
    getChampionshipNavItems(year),
    getAvailableSectionsByYear(),
  ]);

  const matchedNavItem = navigationItems.find((item) => item.path === section);

  if (!matchedNavItem || subfolderContentsArray.length === 0) {
    notFound();
  }

  const pageTopTitle = matchedNavItem.label;
  const pageTopSlug = slugify(section);
  const showSubfolderTitles = subfolderContentsArray.length > 1;

  return (
    <ChampionshipClient 
      subfolderContentsArray={subfolderContentsArray}
      year={year}
      navigationItems={navigationItems}
      sectionsByYear={sectionsByYear}
      pageTopTitle={pageTopTitle}
      pageTopSlug={pageTopSlug}
      showSubfolderTitles={showSubfolderTitles}
    />
  );
}

export async function generateStaticParams() {
  const params: { year: string; section: string }[] = [];
  for (const year of AVAILABLE_YEARS) {
    const navItems = await getChampionshipNavItems(year);
    params.push(...navItems.map((item) => ({ year, section: item.path })));
  }
  return params;
}

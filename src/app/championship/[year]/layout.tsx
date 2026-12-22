import ChampionshipLayout from '@/app/_components/championship-layout';
import { getAvailableSectionsByYear, getChampionshipNavItems } from '@/lib/championship-data';

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ year: string }>; 
}) {
  const { year } = await params;
  const [navigationItems, sectionsByYear] = await Promise.all([
    getChampionshipNavItems(year),
    getAvailableSectionsByYear(),
  ]);

  return (
    <ChampionshipLayout year={year} navigationItems={navigationItems} sectionsByYear={sectionsByYear}>
      {children}
    </ChampionshipLayout>
  );
}
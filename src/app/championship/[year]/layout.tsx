import ChampionshipLayout from '@/app/_components/championship-layout';
import { getChampionshipNavItems } from '@/lib/championship-data';

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ year: string }>; 
}) {
  const { year } = await params;
  const navigationItems = await getChampionshipNavItems(year);

  return (
    <ChampionshipLayout year={year} navigationItems={navigationItems}>
      {children}
    </ChampionshipLayout>
  );
}
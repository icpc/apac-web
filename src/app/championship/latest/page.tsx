import { redirect } from "next/navigation";
import { LATEST_YEAR } from "@/lib/constants";

export const dynamic = "force-static";

export default function ChampionshipLatestRoot() {
  redirect(`/championship/${LATEST_YEAR}/information`);
}

import { CHAMPIONSHIPS } from "@/lib/constants";
import type { ChampionshipNavItem } from "@/lib/championship-data";

export type MenuItem = {
    label: string;
    url?: string;
    enabled?: boolean;
    children?: MenuItem[];
};

const pastChampionships = CHAMPIONSHIPS.slice(1);

const archiveMenuItem: MenuItem | null =
    pastChampionships.length > 0
        ? {
            label: "Archive",
            children: pastChampionships.map((edition) => ({
                label: `${edition.year} - ${edition.location}`,
                url: `/championship/${edition.year}/information`,
            })),
        }
        : null;

export function buildNavItems(championshipPages: ChampionshipNavItem[]): MenuItem[] {
    const firstPath = championshipPages[0]?.path ?? "information";

    return [
        {
            label: "About", url: "/about",
            children: [
                { label: "🔗 ICPC Global", url: "https://icpc.global/" },
                { label: "🔗 ICPC Foundation", url: "https://icpc.foundation/" },
                { label: "🔗 ICPC Asia Council Chair CJ Hwang's Blog", url: "https://icpcasia.wp.txstate.edu/" },
                { label: "🔗 ICPC APAC Rules and News", url: "https://icpc.jp/apac/" },
                { label: "🔗 ICPC APAC Photos Gallery", url: "https://news.icpc.global/galleryAP/" },
            ]
        },
        {
            label: "Championship",
            url: `/championship/latest/${firstPath}`,
            children: championshipPages.map((page) => ({
                label: page.label,
                url: `/championship/latest/${page.path}`,
            })),
        },
        ...(archiveMenuItem ? [archiveMenuItem] : []),
        {
            label: "Participate in the Regionals", url: "/regionals"
        },
        // {
        //     label: "Contact Us",
        //     url: "/contact-us",
        // },
    ];
}


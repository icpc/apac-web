import { promises as fs } from "fs";
import path from "path";
import { AVAILABLE_YEARS } from "@/lib/constants";

export interface SubSectionContent {
  title: string;
  content: string;
  lastUpdated?: string;
  directoryName?: string;
  previousVersions?: Array<{
    date: string;
    content: string;
  }>;
}

export interface ChampionshipNavItem {
  path: string;
  label: string;
}

interface OrderEntry {
  display_name?: string;
  order?: number;
}

const YYYYMMDD_REGEX = /^\d{8}_.*\.md$/i;

const formatDisplayName = (dirName: string): string => {
  return dirName
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const readOrderConfig = async (dirPath: string): Promise<Record<string, OrderEntry>> => {
  try {
    const orderJsonPath = path.join(dirPath, "order.json");
    const orderJson = await fs.readFile(orderJsonPath, "utf8");
    return JSON.parse(orderJson);
  } catch {
    return {};
  }
};

const sectionHasMarkdown = async (year: string, section: string): Promise<boolean> => {
  const sectionPath = path.join(process.cwd(), "public", "pages", "championship", year, section);
  try {
    const subfolders = await fs.readdir(sectionPath, { withFileTypes: true });
    for (const dirent of subfolders) {
      if (!dirent.isDirectory()) continue;
      const files = await fs.readdir(path.join(sectionPath, dirent.name));
      if (files.some((fileName) => YYYYMMDD_REGEX.test(fileName))) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
};

export const getChampionshipNavItems = async (year: string): Promise<ChampionshipNavItem[]> => {
  const yearPath = path.join(process.cwd(), "public", "pages", "championship", year);
  const orderConfig = await readOrderConfig(yearPath);
  const sections = await getChampionshipSections(year);

  const validSections: ChampionshipNavItem[] = [];
  for (const section of sections) {
    if (!(await sectionHasMarkdown(year, section))) continue;

    validSections.push({
      path: section,
      label: orderConfig[section]?.display_name || formatDisplayName(section),
    });
  }

  return validSections.sort((a, b) => {
    const orderA = orderConfig[a.path]?.order ?? 999;
    const orderB = orderConfig[b.path]?.order ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    return a.path.localeCompare(b.path);
  });
};

export const getAvailableSectionsByYear = async (): Promise<Record<string, string[]>> => {
  const entries = await Promise.all(
    AVAILABLE_YEARS.map(async (year) => {
      const navItems = await getChampionshipNavItems(year);
      return [year, navItems.map((item) => item.path)] as const;
    })
  );
  return Object.fromEntries(entries);
};

const formatDate = (dateStr: string): string => {
  return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
};

export const getChampionshipSections = async (year: string): Promise<string[]> => {
  const yearPath = path.join(process.cwd(), "public", "pages", "championship", year);
  try {
    const entries = await fs.readdir(yearPath, { withFileTypes: true });
    return entries
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name)
      .sort();
  } catch (error) {
    console.error(`Error reading directory: ${yearPath}`, error);
    return [];
  }
};

export const getSectionSubfolderContents = async (
  year: string,
  section: string
): Promise<SubSectionContent[]> => {
  const sectionPath = path.resolve(process.cwd(), "public", path.join("pages", "championship", year, section));
  const subfolderContents: SubSectionContent[] = [];
  const orderConfig = await readOrderConfig(sectionPath);

  try {
    const subfolders = await fs.readdir(sectionPath, { withFileTypes: true });
    for (const dirent of subfolders) {
      if (!dirent.isDirectory()) continue;
      const subfolderName = dirent.name;
      const subfolderPath = path.join(sectionPath, subfolderName);
      try {
        const filesInSubfolder = await fs.readdir(subfolderPath);
        const markdownFiles = filesInSubfolder
          .map((fileName) => {
            const match = fileName.match(YYYYMMDD_REGEX);
            return match ? { name: fileName, date: match[0].slice(0, 8) } : null;
          })
          .filter((file): file is { name: string; date: string } => file !== null);
        if (markdownFiles.length > 0) {
          markdownFiles.sort((a, b) => b.date.localeCompare(a.date));
          const newestFile = markdownFiles[0];
          const filePath = path.join(subfolderPath, newestFile.name);
          const content = await fs.readFile(filePath, "utf8");

          const previousVersions = await Promise.all(
            markdownFiles.slice(1).map(async (prevFile) => ({
              date: formatDate(prevFile.date),
              content: await fs.readFile(path.join(subfolderPath, prevFile.name), "utf8"),
            }))
          );

          const title = orderConfig[subfolderName]?.display_name || formatDisplayName(subfolderName);
          const dateStr = newestFile.date;
          const isValidDate = dateStr !== "00000000";

          subfolderContents.push({
            title,
            content,
            lastUpdated: isValidDate ? formatDate(dateStr) : undefined,
            directoryName: subfolderName,
            previousVersions: previousVersions.length > 0 && isValidDate ? previousVersions : undefined,
          });
        }
      } catch (err) {
        console.warn(`Error processing subfolder ${year}/${section}/${subfolderName}:`, err);
      }
    }
    return subfolderContents.sort((a, b) => {
      const orderA = orderConfig[a.directoryName!]?.order ?? 999;
      const orderB = orderConfig[b.directoryName!]?.order ?? 999;
      return orderA - orderB;
    });
  } catch (error) {
    console.error(`Error reading section directory: ${sectionPath}`, error);
    return [];
  }
};

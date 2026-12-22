import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const CHAMPIONSHIP_ROOT = path.join(ROOT, "public", "pages", "championship");
const CONSTANTS_PATH = path.join(ROOT, "src", "lib", "constants.ts");
const GLOBAL_SPONSORS_PATH = path.join(CHAMPIONSHIP_ROOT, "current-global-sponsors.json");

const PLACEHOLDER_MD = "To be announced.\n";

function printUsage() {
  console.error('Usage: npm run new-year -- <YYYY> "<Location>" [--date YYYYMMDD]');
  console.error('Example: npm run new-year -- 2027 "Tokyo, Japan"');
}

function getTodayYYYYMMDD() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function parseArgs(argv) {
  const positional = [];
  let dateOverride = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      printUsage();
      process.exit(0);
    }
    if (arg === "--date") {
      const value = argv[++i];
      if (!value || !/^\d{8}$/.test(value)) {
        console.error("Error: --date must be in YYYYMMDD format.");
        process.exit(1);
      }
      dateOverride = value;
      continue;
    }
    if (arg.startsWith("--date=")) {
      const value = arg.slice("--date=".length);
      if (!/^\d{8}$/.test(value)) {
        console.error("Error: --date must be in YYYYMMDD format.");
        process.exit(1);
      }
      dateOverride = value;
      continue;
    }
    if (arg.startsWith("-")) {
      console.error(`Error: Unknown option "${arg}".`);
      printUsage();
      process.exit(1);
    }
    positional.push(arg);
  }

  if (positional.length !== 2) {
    printUsage();
    process.exit(1);
  }

  const [year, location] = positional;
  if (!/^\d{4}$/.test(year)) {
    console.error(`Error: Year "${year}" must be a 4-digit year (e.g. 2027).`);
    process.exit(1);
  }
  if (!location.trim()) {
    console.error("Error: Location cannot be empty.");
    process.exit(1);
  }

  return {
    year,
    location: location.trim(),
    dateStr: dateOverride ?? getTodayYYYYMMDD(),
  };
}

function readExistingChampionships(constantsSrc) {
  const arrayMatch = constantsSrc.match(
    /export const CHAMPIONSHIPS:\s*ChampionshipEdition\[\]\s*=\s*\[([\s\S]*?)\];/
  );
  if (!arrayMatch) {
    throw new Error("Could not find CHAMPIONSHIPS array in src/lib/constants.ts.");
  }

  const entries = [];
  const entryRegex = /\{\s*year:\s*["'](\d{4})["']\s*,\s*location:\s*(["'])((?:\\.|(?!\2).)*)\2\s*,?\s*\}/g;
  let match;
  while ((match = entryRegex.exec(arrayMatch[1])) !== null) {
    entries.push({
      year: match[1],
      location: JSON.parse(`"${match[3].replace(/"/g, '\\"')}"`),
    });
  }

  if (entries.length === 0) {
    throw new Error("CHAMPIONSHIPS array in src/lib/constants.ts appears empty.");
  }

  return { arrayMatch, entries };
}

function updateConstantsFile(constantsSrc, year, location) {
  const { arrayMatch, entries } = readExistingChampionships(constantsSrc);

  if (entries.some((entry) => entry.year === year)) {
    throw new Error(`Year ${year} already exists in src/lib/constants.ts.`);
  }

  const previousLatestYear = Number(entries[0].year);
  const newYearNum = Number(year);
  const updatedEntries = [...entries, { year, location }].sort(
    (a, b) => Number(b.year) - Number(a.year)
  );

  const formattedEntries = updatedEntries
    .map((entry) => `  { year: ${JSON.stringify(entry.year)}, location: ${JSON.stringify(entry.location)} },`)
    .join("\n");

  const replacementArray = `export const CHAMPIONSHIPS: ChampionshipEdition[] = [\n${formattedEntries}\n];`;
  let nextSrc = constantsSrc.replace(arrayMatch[0], replacementArray);

  let updatedAcademicYear = null;
  if (newYearNum > previousLatestYear) {
    const academicYear = `${newYearNum - 1}–${newYearNum}`;
    const academicRegex = /export const CURRENT_ACADEMIC_YEAR\s*=\s*["'][^"']*["'];/;
    if (academicRegex.test(nextSrc)) {
      nextSrc = nextSrc.replace(
        academicRegex,
        `export const CURRENT_ACADEMIC_YEAR = ${JSON.stringify(academicYear)};`
      );
      updatedAcademicYear = academicYear;
    }
  }

  return {
    sourceYear: entries[0].year,
    nextSrc,
    updatedAcademicYear,
  };
}

function getEntryDisplayName(location) {
  const parts = location.split(",").map((part) => part.trim()).filter(Boolean);
  const countryOrPlace = parts[parts.length - 1] ?? location;
  return `Entering ${countryOrPlace}`;
}

function normalizeSectionName(pageName, sectionName) {
  if (pageName === "travel" && /^entering-/i.test(sectionName)) {
    return "entry";
  }
  return sectionName;
}

function writeNormalizedPageOrder(srcOrderPath, dstOrderPath, pageName, location) {
  if (!fs.existsSync(srcOrderPath)) return;

  if (pageName !== "travel") {
    fs.copyFileSync(srcOrderPath, dstOrderPath);
    return;
  }

  const rawOrder = JSON.parse(fs.readFileSync(srcOrderPath, "utf8"));
  const normalizedOrder = {};
  for (const [key, value] of Object.entries(rawOrder)) {
    const normalizedKey = normalizeSectionName(pageName, key);
    if (normalizedKey === "entry") {
      normalizedOrder[normalizedKey] = {
        ...value,
        display_name: getEntryDisplayName(location),
      };
    } else {
      normalizedOrder[normalizedKey] = value;
    }
  }

  fs.writeFileSync(dstOrderPath, `${JSON.stringify(normalizedOrder, null, 2)}\n`, "utf8");
}

function scaffoldChampionshipYear(sourceYear, targetYear, location, dateStr) {
  const sourceDir = path.join(CHAMPIONSHIP_ROOT, sourceYear);
  const targetDir = path.join(CHAMPIONSHIP_ROOT, targetYear);

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Source year directory not found: ${sourceDir}`);
  }

  if (fs.existsSync(targetDir)) {
    const existing = fs.readdirSync(targetDir);
    if (existing.length > 0) {
      throw new Error(
        `Target directory ${path.relative(ROOT, targetDir)} already exists and is not empty.`
      );
    }
  } else {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  let createdPages = 0;
  let createdSections = 0;

  // Copy top-level order.json
  const topOrderSrc = path.join(sourceDir, "order.json");
  if (fs.existsSync(topOrderSrc)) {
    fs.copyFileSync(topOrderSrc, path.join(targetDir, "order.json"));
  }

  // Clone page and section structure from sourceYear (excluding sponsors)
  const pageEntries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const pageDirent of pageEntries) {
    if (!pageDirent.isDirectory() || pageDirent.name === "sponsors") continue;

    const srcPageDir = path.join(sourceDir, pageDirent.name);
    const dstPageDir = path.join(targetDir, pageDirent.name);
    fs.mkdirSync(dstPageDir, { recursive: true });
    createdPages++;

    const pageOrderSrc = path.join(srcPageDir, "order.json");
    writeNormalizedPageOrder(
      pageOrderSrc,
      path.join(dstPageDir, "order.json"),
      pageDirent.name,
      location
    );

    const sectionEntries = fs.readdirSync(srcPageDir, { withFileTypes: true });
    for (const sectionDirent of sectionEntries) {
      if (!sectionDirent.isDirectory()) continue;

      const targetSectionName = normalizeSectionName(pageDirent.name, sectionDirent.name);
      const dstSectionDir = path.join(dstPageDir, targetSectionName);
      fs.mkdirSync(dstSectionDir, { recursive: true });

      const mdFilename = `${dateStr}_${targetSectionName}.md`;
      fs.writeFileSync(path.join(dstSectionDir, mdFilename), PLACEHOLDER_MD, "utf8");
      createdSections++;
    }
  }

  // Initialize sponsors/sponsors.json with current global sponsors only
  const sponsorsDir = path.join(targetDir, "sponsors");
  fs.mkdirSync(sponsorsDir, { recursive: true });
  const globalSponsors = fs.existsSync(GLOBAL_SPONSORS_PATH)
    ? JSON.parse(fs.readFileSync(GLOBAL_SPONSORS_PATH, "utf8"))
    : [];
  const sponsorsPayload = [{ "ICPC Global Sponsors": globalSponsors }];
  fs.writeFileSync(
    path.join(sponsorsDir, "sponsors.json"),
    `${JSON.stringify(sponsorsPayload, null, 2)}\n`,
    "utf8"
  );

  return { targetDir, createdPages, createdSections };
}

function main() {
  const { year, location, dateStr } = parseArgs(process.argv.slice(2));
  const constantsSrc = fs.readFileSync(CONSTANTS_PATH, "utf8");

  const { sourceYear, nextSrc, updatedAcademicYear } = updateConstantsFile(
    constantsSrc,
    year,
    location
  );

  const { targetDir, createdPages, createdSections } = scaffoldChampionshipYear(
    sourceYear,
    year,
    location,
    dateStr
  );

  fs.writeFileSync(CONSTANTS_PATH, nextSrc, "utf8");

  console.log(`Created championship ${year} (${location}) from ${sourceYear} layout:`);
  console.log(`  - Folder: ${path.relative(ROOT, targetDir)}`);
  console.log(`  - Pages: ${createdPages}, Sections: ${createdSections} (dated ${dateStr})`);
  console.log(`  - Sponsors: initialized with ICPC Global Sponsors`);
  console.log(`  - Updated: src/lib/constants.ts`);
  if (updatedAcademicYear) {
    console.log(`  - Updated CURRENT_ACADEMIC_YEAR -> "${updatedAcademicYear}"`);
  }
  console.log("");
  console.log(
    `Reminder: Review cloned section names from ${sourceYear} (e.g. country-specific folders under travel/) and rename them if needed.`
  );
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}

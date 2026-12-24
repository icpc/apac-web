import fs from "fs";
import path from "path";
import { LATEST_YEAR } from "../src/lib/constants.ts";

const ROOT = process.cwd();
const YYYYMMDD_MD_REGEX = /^(\d{8})_.*\.md$/i;

function stripFrontmatter(content) {
  return content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

function main() {
  if (!LATEST_YEAR) {
    throw new Error("LATEST_YEAR is not defined in src/lib/constants.ts.");
  }

  const relativeContactDir = path.join(
    "public",
    "pages",
    "championship",
    LATEST_YEAR,
    "information",
    "contact"
  );
  const contactDir = path.join(ROOT, relativeContactDir);

  if (!fs.existsSync(contactDir) || !fs.statSync(contactDir).isDirectory()) {
    throw new Error(
      `Missing contact page folder for latest championship year (${LATEST_YEAR}).\n` +
        `Expected directory: ${relativeContactDir}`
    );
  }

  const entries = fs.readdirSync(contactDir, { withFileTypes: true });
  const datedMarkdownFiles = entries
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const match = entry.name.match(YYYYMMDD_MD_REGEX);
      return match ? { name: entry.name, date: match[1] } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (datedMarkdownFiles.length === 0) {
    throw new Error(
      `No dated contact markdown file found for latest championship year (${LATEST_YEAR}).\n` +
        `Add a YYYYMMDD_contact.md file inside ${relativeContactDir}.`
    );
  }

  const latestFile = datedMarkdownFiles[0];
  const latestFilePath = path.join(contactDir, latestFile.name);
  const rawContent = fs.readFileSync(latestFilePath, "utf8");
  const body = stripFrontmatter(rawContent).trim();

  if (!body) {
    throw new Error(
      `Latest contact page file is empty for championship year (${LATEST_YEAR}):\n` +
        `${path.join(relativeContactDir, latestFile.name)}`
    );
  }
}

try {
  main();
} catch (error) {
  console.error(`\n[contact-us check failed] ${error.message}\n`);
  process.exit(1);
}

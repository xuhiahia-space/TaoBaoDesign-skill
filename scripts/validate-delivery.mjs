import fs from "node:fs/promises";
import path from "node:path";

const outputDir = path.resolve(process.argv[2] ?? "");
if (!process.argv[2]) fail("Usage: node validate-delivery.mjs <output-directory>");

const manifestPath = path.join(outputDir, "delivery-manifest.json");
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
const errors = [];

if (manifest.templateVersion !== "V2") {
  errors.push("templateVersion must be V2");
}

const detailPages = manifest.detailPages ?? [];
const modelPages = manifest.modelPages ?? [];

if (detailPages.length < 2 || detailPages.length > 3) {
  errors.push(`Detail page count must be 2–3; got ${detailPages.length}`);
}

const sellingPoints = detailPages.map(page => page.sellingPoint?.trim()).filter(Boolean);
if (new Set(sellingPoints).size !== sellingPoints.length) {
  errors.push("Detail selling points must not repeat");
}

for (let index = 0; index < modelPages.length; index += 1) {
  const page = modelPages[index];
  if (!Array.isArray(page.sourceImages) || page.sourceImages.length !== 2) {
    errors.push(`${page.file}: every Model page must have exactly 2 source images`);
  }
  const expectedTitle = index === 0;
  if (page.hasModelTitle !== expectedTitle) {
    errors.push(`${page.file}: hasModelTitle must be ${expectedTitle}`);
  }
}

const allPages = [...detailPages, ...modelPages];
const files = allPages.map(page => page.file);
if (new Set(files).size !== files.length) {
  errors.push("Output filenames must be unique");
}

const sourceImages = allPages.flatMap(page => page.sourceImages ?? []);
if (new Set(sourceImages).size !== sourceImages.length) {
  errors.push("A source image was assigned more than once");
}

for (const page of allPages) {
  if (!/^detail_\d+\.png$/i.test(page.file) && !/^model_\d+\.png$/i.test(page.file)) {
    errors.push(`${page.file}: invalid output filename`);
    continue;
  }

  const filePath = path.join(outputDir, page.file);
  let header;
  try {
    const handle = await fs.open(filePath, "r");
    header = Buffer.alloc(24);
    await handle.read(header, 0, 24, 0);
    await handle.close();
  } catch {
    errors.push(`${page.file}: file does not exist`);
    continue;
  }

  const pngSignature = "89504e470d0a1a0a";
  if (header.subarray(0, 8).toString("hex") !== pngSignature) {
    errors.push(`${page.file}: file is not PNG`);
    continue;
  }

  const width = header.readUInt32BE(16);
  if (width !== 1440) {
    errors.push(`${page.file}: width must be 1440px; got ${width}px`);
  }
}

if (errors.length) fail(errors.join("\n"));
console.log(`PASS: ${detailPages.length} Detail page(s), ${modelPages.length} Model page(s)`);

function fail(message) {
  console.error(message);
  process.exit(1);
}

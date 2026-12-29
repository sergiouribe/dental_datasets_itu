const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const parser = require("../atlas/js/parse.js");

const markdown = fs.readFileSync(path.join(__dirname, "..", "AI_Dental_Datasets_List.md"), "utf8");
const catalogue = parser.parseCatalogue(markdown);

test("parses TABLE and LIST sections", () => {
  assert.equal(catalogue.tableRowCount, 53);
  assert.equal(catalogue.listEntryCount, 51);
});

test("reconciles to a deduplicated catalogue and keeps table-only rows", () => {
  assert.equal(catalogue.datasetCount, 52);
  const names = catalogue.datasets.map((d) => d.name.toLowerCase());
  assert.equal(names.filter((n) => n.startsWith("collect:")).length, 1);
  assert.ok(catalogue.datasets.some((d) => /casangels|cOde: casangels/i.test(d.name) || d.slug.includes("casangels")));
  assert.ok(catalogue.datasets.some((d) => d.slug.includes("multi-physician")));
  const dual = catalogue.datasets.filter((d) => /dual-labell?ed/i.test(d.name + d.tableName + d.listName));
  assert.equal(dual.length, 1);
  assert.equal(dual[0].inTable, true);
  assert.equal(dual[0].inList, true);
});

test("CODE and COde stay separate", () => {
  const code = catalogue.datasets.filter((d) => /\bcode\b/i.test(d.name));
  assert.equal(code.length, 2);
});

test("normalizes OPG and panoramic radiographs to one modality", () => {
  const mods = parser.normalizeModalities("Orthopantomogram (OPG)");
  const mods2 = parser.normalizeModalities("Panoramic radiographs");
  assert.deepEqual(mods, ["Panoramic radiograph"]);
  assert.deepEqual(mods2, ["Panoramic radiograph"]);
  const opg = catalogue.datasets.find((d) => /orthopantomogram teeth segmentation/i.test(d.name));
  assert.ok(opg.modalities.includes("Panoramic radiograph"));
});

test("prefers original image counts over augmented counts", () => {
  const opg = catalogue.datasets.find((d) => /six classes/i.test(d.name));
  assert.equal(opg.imageCount, 232);
  const ap = catalogue.datasets.find((d) => /apical periodontitis/i.test(d.name));
  assert.equal(ap.imageCount, 3926);
});

test("does not invent counts when only resolution is recorded", () => {
  const dentex = catalogue.datasets.find((d) => /dentex/i.test(d.name));
  assert.equal(dentex.imageCount, null);
});

test("reads list-only numeric fields such as uploaded counts and patches", () => {
  const dual = catalogue.datasets.find((d) => /dual-labell?ed/i.test(d.name + d.listName));
  assert.equal(dual.imageCount, 500);
  const orchid = catalogue.datasets.find((d) => /orchid/i.test(d.name));
  assert.equal(orchid.imageCount, 300000);
  assert.equal(orchid.imageUnit, "patches");
});

test("treats an article licence as distinct from the dataset licence", () => {
  const film = catalogue.datasets.find((d) => /dentfilm/i.test(d.name));
  assert.equal(film.licenseFamily, "Unspecified");
  const mdopg = catalogue.datasets.find((d) => /md-opg/i.test(d.name + d.tableName));
  assert.equal(mdopg.licenseFamily, "Unspecified");
  const code = catalogue.datasets.find((d) => /comprehensive oral mucosa/i.test(d.name));
  assert.equal(code.licenseFamily, "CC BY");
});

test("extra restrictions override a permissive label", () => {
  const ro = catalogue.datasets.find((d) => /automating dental condition/i.test(d.name));
  assert.equal(ro.licenseFamily, "Restricted / custom");
});

test("maps countries, including multi-country records, and leaves unknown unknown", () => {
  const pulp = catalogue.datasets.find((d) => /pulp exposure/i.test(d.name));
  assert.deepEqual(
    pulp.countries.map((c) => c.iso).sort(),
    ["ESP", "KOR", "SAU"]
  );
  const teeth = catalogue.datasets.find((d) => /3dteethseg/i.test(d.name));
  assert.deepEqual(
    teeth.countries.map((c) => c.iso).sort(),
    ["BEL", "FRA"]
  );
  const tk = catalogue.datasets.find((d) => /tk_tooth/i.test(d.name));
  assert.equal(tk.countryUnknown, true);
  assert.equal(catalogue.countryCount, 28);
});

test("badges the 16 datasets from the 2024 study", () => {
  assert.equal(catalogue.datasets.filter((d) => d.study2024).length, 16);
});

test("a newly added Markdown entry appears automatically", () => {
  const extra = `

| Example New Dataset | Zenodo | [Example New Dataset](https://zenodo.org/records/99999999) | 2026 | Chile | 10.5281/zenodo.99999999 | Dental clinics | Caries detection | Panoramic radiographs | N/A | CC BY 4.0 | 2 | Label | PNG | 120 panoramic images | a.png |
`;
  const lines = markdown.split(/\n/);
  let lastTable = -1;
  let inTable = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("| Dataset Name")) inTable = true;
    else if (inTable && lines[i].startsWith("|")) lastTable = i;
    else if (inTable && lastTable >= 0) break;
  }
  lines.splice(lastTable + 1, 0, extra.trim());
  const withTable = lines.join("\n");
  const next = parser.parseCatalogue(withTable);
  assert.equal(next.datasetCount, 53);
  assert.ok(next.datasets.some((d) => d.name === "Example New Dataset" && d.imageCount === 120));
});

test("Romania training count is not replaced by the validation subset", () => {
  const ro = catalogue.datasets.find((d) => /automating dental condition/i.test(d.name));
  assert.equal(ro.imageCount, 1628);
  assert.match(ro.imageCountNote, /180/);
});

test("paired radiograph counts are not labelled as cases", () => {
  const multi = catalogue.datasets.find((d) => /multi-physician/i.test(d.name));
  assert.equal(multi.imageCount, 443);
  assert.equal(multi.imageUnit, "images");
});

test("COde keeps periapical radiographs as a modality", () => {
  const code = catalogue.datasets.find((d) => /casangels/i.test(d.name));
  assert.ok(code.modalities.includes("Periapical / intraoral radiograph"));
});

test("denture and artificial-tooth photographs are not classified as intraoral photographs", () => {
  const film = catalogue.datasets.find((d) => /dentfilm/i.test(d.name));
  const prep = catalogue.datasets.find((d) => /preclinical/i.test(d.name));
  assert.deepEqual(film.modalities, ["Photograph of teeth or prostheses"]);
  assert.deepEqual(prep.modalities, ["Photograph of teeth or prostheses"]);
});

test("Dual-Labeled is not treated as a data-use agreement", () => {
  const dual = catalogue.datasets.find((d) => /dual-labell?ed/i.test(d.name));
  assert.equal(dual.access, "Unknown");
});

test("paper licences are not copied onto GingivitisSeg or DOLCHID", () => {
  const ging = catalogue.datasets.find((d) => /gingivitisseg/i.test(d.name));
  const dol = catalogue.datasets.find((d) => /dolchid/i.test(d.name));
  assert.equal(ging.licenseFamily, "Open / public (license unspecified)");
  assert.equal(dol.licenseFamily, "Creative Commons (version unspecified)");
});

test("dataset links prefer the recorded repository over a publication DOI", () => {
  const pulp = catalogue.datasets.find((d) => /pulp exposure/i.test(d.name));
  const film = catalogue.datasets.find((d) => /dentfilm/i.test(d.name));
  const prep = catalogue.datasets.find((d) => /preclinical/i.test(d.name));
  assert.match(pulp.url, /figshare\.23930368/);
  assert.match(film.url, /zenodo\.22813487/);
  assert.match(prep.url, /27kp5jg4c3/);
});

test("placeholder dataset URLs are not published as source links", () => {
  const vid = catalogue.datasets.find((d) => /vident/i.test(d.name));
  assert.equal(vid.url, "");
});

test("incidental anatomy words do not create a surgery area", () => {
  const views = catalogue.datasets.find((d) => /varying views/i.test(d.name));
  const ging = catalogue.datasets.find((d) => /gingivitis image captioning/i.test(d.name));
  assert.equal(views.clinicalAreas.includes("Oral and maxillofacial surgery"), false);
  assert.equal(ging.clinicalAreas.includes("Oral and maxillofacial surgery"), false);
});

test("CSV export includes one row per dataset", () => {
  const csv = parser.toCsv(catalogue.datasets);
  const lines = csv.trim().split("\n");
  assert.equal(lines.length, catalogue.datasetCount + 1);
});

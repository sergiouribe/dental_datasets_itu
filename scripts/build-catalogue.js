#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const parser = require("../atlas/js/parse.js");

const root = path.join(__dirname, "..");
const markdown = fs.readFileSync(path.join(root, "AI_Dental_Datasets_List.md"), "utf8");
const catalogue = parser.parseCatalogue(markdown);
const outDir = path.join(root, "atlas", "data");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "catalogue.json"), JSON.stringify(catalogue, null, 2));
fs.writeFileSync(path.join(outDir, "catalogue.csv"), parser.toCsv(catalogue.datasets));
console.log(
  `Wrote ${catalogue.datasetCount} datasets, ${catalogue.countryCount} countries, ${catalogue.reviews.length} review notes`
);

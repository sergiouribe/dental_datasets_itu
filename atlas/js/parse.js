/* Parse AI_Dental_Datasets_List.md TABLE + LIST into a reconciled catalogue.
   Works in the browser and in Node. Never invents values that the Markdown does not record. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./countries.js"));
  } else {
    root.DentalAtlasParser = factory(root.DentalAtlasCountries);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (Countries) {
  const UNKNOWN_TOKENS = new Set([
    "",
    "n/a",
    "na",
    "unknown",
    "not described",
    "not specified",
    "none",
    "-",
    "—",
  ]);

  const FIELD_ALIASES = {
    database: "database",
    "dataset url": "url",
    "dataset urls": "url",
    year: "year",
    country: "country",
    doi: "doi",
    "dataset doi": "datasetDoi",
    "dataset dois": "datasetDoi",
    "publication doi": "publicationDoi",
    "associated publication doi": "publicationDoi",
    "source of data acquisition": "source",
    source: "source",
    "reason for image acquisition": "purpose",
    reason: "purpose",
    "imaging modality": "modality",
    "equipment detail": "equipment",
    equipment: "equipment",
    "license type": "license",
    license: "license",
    annotators: "annotators",
    "annotation type": "annotation",
    "annotation software": "annotationSoftware",
    "files formats": "formats",
    "file formats": "formats",
    "images and resolutions": "images",
    "number of images": "imageCountText",
    "example of file names": "examples",
    example: "examples",
    "additional notes": "notes",
    notes: "notes",
    "dataset highlights": "notes",
    "image manipulation": "manipulation",
    "image quality": "quality",
    "contains additional information": "extraInfo",
    "image labeling information": "labelingInfo",
    version: "version",
    authors: "authors",
    "ethical approval": "ethics",
    ethics: "ethics",
    "associated publication": "publication",
    "publication url": "publicationUrl",
    code: "code",
    "code and documentation": "code",
    sources: "sources",
    "verification status": "verification",
  };

  const STUDY_2024 = [
    { keys: ["dentex panoramic"], urls: ["zenodo.org/records/7812323"] },
    { keys: ["ctooth"], urls: ["kaggle.com/datasets/weiweicui/ctooth-dataset"] },
    { keys: ["segmented mandibles"], urls: ["mendeley.com/datasets/hxt48yk462"] },
    { keys: ["dental radiography"], urls: ["kaggle.com/datasets/imtkaggleteam/dental-radiography"] },
    { keys: ["panoramic-caries-segmentation", "panoramic caries segmentation"], urls: ["github.com/zzz512/mlua"] },
    { keys: ["tk_tooth_number_code", "tk tooth number"], urls: ["github.com/tanjidakabir/tk_tooth_number_code"] },
    { keys: ["cl detection"], urls: ["cl-detection2023.grand-challenge.org"] },
    { keys: ["tufts panoramic"], urls: ["tdd.ece.tufts.edu"] },
    { keys: ["3dteethseg", "teeth3ds", "toothfairy"], urls: ["osf.io/xctdy"] },
    { keys: ["v7labs panoramic"], urls: ["v7labs.com/open-datasets/panoramic-dental"] },
    { keys: ["tooth-marked-tongue", "tooth marked tongue"], urls: ["kaggle.com/datasets/clearhanhui/biyesheji"] },
    { keys: ["oral cancer (lips and tongue)", "oral cancer lips"], urls: ["kaggle.com/datasets/shivam17299/oral-cancer-lips-and-tongue-images"] },
    { keys: ["pulp exposure"], urls: ["figshare.com/23930368", "10.6084/m9.figshare.23930368"] },
    { keys: ["panoramic-paraguay", "panoramic paraguay"], urls: ["zenodo.org/records/4457648"] },
    { keys: ["panoramic dental xray dataset"], urls: ["mendeley.com/datasets/73n3kz2k4k"] },
    { keys: ["physionet multimodal"], urls: ["physionet.org/content/multimodal-dental-dataset", "10.13026/s5z3-2766"] },
  ];

  // Paper Table 1 areas, applied only when the catalogue name/URL clearly matches.
  const PAPER_AREAS = {
    "dentex panoramic": ["Oral surgery"],
    ctooth: ["Tooth identification and segmentation"],
    "segmented mandibles": ["Tooth identification and segmentation"],
    "dental radiography": ["Tooth identification and segmentation"],
    "panoramic-caries-segmentation": ["Cariology"],
    tk_tooth_number_code: ["Tooth identification and segmentation"],
    "cl detection": ["Orthodontics"],
    "tufts panoramic": ["Cariology", "Oral pathology", "Endodontics", "Tooth identification and segmentation"],
    "3dteethseg": ["Tooth identification and segmentation"],
    "v7labs panoramic": ["Tooth identification and segmentation"],
    "tooth-marked-tongue": ["Oral pathology"],
    "oral cancer (lips and tongue)": ["Oral pathology"],
    "pulp exposure": ["Cariology", "Endodontics"],
    "panoramic-paraguay": ["Tooth identification and segmentation"],
    "panoramic dental xray dataset": ["Tooth identification and segmentation"],
    "physionet multimodal": ["Tooth identification and segmentation"],
  };

  function isUnknown(value) {
    if (value == null) return true;
    const s = String(value).replace(/\s+/g, " ").trim().toLowerCase();
    return UNKNOWN_TOKENS.has(s);
  }

  function cleanText(value) {
    if (value == null) return "";
    return String(value)
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function stripMd(value) {
    return cleanText(value)
      .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
      .replace(/[*`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function cleanField(value) {
    return stripMd(value).replace(/^[:：]\s*/, "").trim();
  }

  function slugify(name) {
    return stripMd(name)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "dataset";
  }

  function extractUrls(text) {
    if (!text) return [];
    const found = [];
    const md = /\[([^\]]*)\]\(([^)]+)\)/g;
    let m;
    while ((m = md.exec(text))) {
      const href = m[2].trim();
      if (/^https?:\/\//i.test(href) || /^10\.\d{4,}\//.test(href)) found.push(href);
    }
    const bare = /https?:\/\/[^\s)>\]]+/gi;
    while ((m = bare.exec(text))) found.push(m[0].replace(/[.,;]+$/, ""));
    const dois = extractDois(text);
    for (const d of dois) found.push("https://doi.org/" + d);
    return unique(found.map(normalizeUrl).filter(Boolean));
  }

  function extractDois(text) {
    if (!text) return [];
    const out = [];
    const re = /10\.\d{4,9}\/[^\s,;)"'\]]+/gi;
    let m;
    while ((m = re.exec(String(text)))) {
      let doi = m[0].replace(/[.)]+$/, "").replace(/\/$/, "");
      doi = doi.replace(/\(dataset\)|\(paper\)|\(article\)$/i, "");
      out.push(doi.toLowerCase());
    }
    return unique(out);
  }

  function normalizeUrl(url) {
    if (!url) return "";
    let u = String(url).trim();
    if (/^10\.\d{4,}/.test(u)) u = "https://doi.org/" + u;
    u = u.replace(/^http:\/\//i, "https://");
    try {
      const parsed = new URL(u);
      parsed.hash = "";
      let path = parsed.pathname.replace(/\/+$/, "");
      // Drop Zenodo access tokens and similar query strings.
      return (parsed.origin + path).toLowerCase();
    } catch {
      return u.toLowerCase().replace(/\/+$/, "");
    }
  }

  function unique(arr) {
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const key = typeof item === "string" ? item : JSON.stringify(item);
      if (!item || seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  }

  function splitTableRow(line) {
    const raw = line.trim().replace(/^\|/, "").replace(/\|$/, "");
    const cols = [];
    let cur = "";
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === "|" && raw[i - 1] !== "\\") {
        cols.push(cur.trim());
        cur = "";
      } else cur += raw[i];
    }
    cols.push(cur.trim());
    return cols;
  }

  function parseTable(markdown) {
    const lines = markdown.split(/\r?\n/);
    let start = lines.findIndex((l) => /^\|\s*Dataset Name\s*\|/i.test(l));
    if (start < 0) return [];
    const headers = splitTableRow(lines[start]).map((h) => h.toLowerCase());
    const rows = [];
    for (let i = start + 1; i < lines.length; i++) {
      const line = lines[i];
      if (/^\|\s*-+/.test(line)) continue;
      if (!line.startsWith("|")) {
        if (rows.length) break;
        continue;
      }
      const cols = splitTableRow(line);
      const rec = { _section: "table", _rawName: cols[0] || "" };
      headers.forEach((h, idx) => {
        rec[h] = cols[idx] || "";
      });
      rec.name = stripMd(rec["dataset name"] || rec._rawName);
      rec.database = cleanField(rec["database"] || "");
      rec.url = rec["dataset url"] || "";
      rec.year = cleanField(rec["year"] || "");
      rec.country = cleanField(rec["country"] || "");
      rec.doi = rec["doi"] || "";
      rec.source = cleanField(rec["source of data acquisition"] || "");
      rec.purpose = cleanField(rec["reason for image acquisition"] || "");
      rec.modality = cleanField(rec["imaging modality"] || "");
      rec.equipment = cleanField(rec["equipment detail"] || "");
      rec.license = cleanField(rec["license type"] || "");
      rec.annotators = cleanField(rec["annotators"] || "");
      rec.annotation = cleanField(rec["annotation type"] || "");
      rec.formats = cleanField(rec["files formats"] || "");
      rec.images = cleanField(rec["images and resolutions"] || "");
      rec.examples = cleanField(rec["example of file names"] || "");
      rec.notes = "";
      rec.urls = unique([...extractUrls(rec.url), ...extractUrls(rec.doi), ...extractUrls(line)]);
      rec.dois = unique([...extractDois(rec.doi), ...extractDois(rec.url), ...extractDois(line)]);
      rows.push(rec);
    }
    return rows;
  }

  function normalizeFieldName(name) {
    return stripMd(name)
      .toLowerCase()
      .replace(/[:：]\s*$/, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseList(markdown) {
    const listIdx = markdown.search(/^##\s+LIST\s*$/im);
    if (listIdx < 0) return [];
    const body = markdown.slice(listIdx);
    const chunks = body.split(/^ ?###\s+/m).slice(1);
    return chunks.map((chunk) => {
      const lines = chunk.split(/\r?\n/);
      const name = stripMd(lines[0] || "");
      const rec = {
        _section: "list",
        name,
        extra: {},
        notes: "",
        urls: [],
        dois: [],
      };
      let current = null;
      let buf = [];
      const flush = () => {
        if (!current) return;
        const value = cleanField(buf.join("\n"));
        const key = FIELD_ALIASES[current] || null;
        if (key) {
          rec[key] = rec[key] ? rec[key] + "\n" + value : value;
        } else {
          rec.extra[current] = value;
        }
        buf = [];
      };
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        const field = line.match(/^\s*[-*]\s+\**([^:*]+)\**\s*[:：]\s*(.*)$/) || line.match(/^\s*\*\*([^*]+)\*\*\s*[:：]\s*(.*)$/);
        if (field) {
          flush();
          current = normalizeFieldName(field[1]);
          buf = [field[2] || ""];
        } else if (current) {
          buf.push(line.replace(/^\s{0,4}/, ""));
        }
      }
      flush();
      const blob = [rec.url, rec.doi, rec.datasetDoi, rec.publicationDoi, rec.publicationUrl, rec.sources, rec.code, chunk].join("\n");
      rec.urls = extractUrls(blob);
      rec.dois = unique([
        ...extractDois(rec.doi),
        ...extractDois(rec.datasetDoi),
        ...extractDois(rec.publicationDoi),
        ...extractDois(rec.url),
      ]);
      rec.database = rec.database || "";
      rec.year = rec.year || "";
      rec.country = rec.country || "";
      rec.license = rec.license || "";
      rec.modality = rec.modality || "";
      rec.annotation = rec.annotation || "";
      rec.formats = rec.formats || "";
      rec.images = rec.images || rec.imageCountText || "";
      rec.purpose = rec.purpose || "";
      rec.source = rec.source || "";
      rec.notes = [rec.notes, rec.extra && Object.keys(rec.extra).length ? "" : ""].filter(Boolean).join("\n");
      return rec;
    });
  }

  function nameKey(name) {
    return stripMd(name)
      .toLowerCase()
      .replace(/dataset|database|challenge/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function namesClose(a, b) {
    const na = nameKey(a);
    const nb = nameKey(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    if (na.includes(nb) || nb.includes(na)) return true;
    const ta = new Set(na.split(" ").filter((t) => t.length > 2));
    const tb = new Set(nb.split(" ").filter((t) => t.length > 2));
    if (!ta.size || !tb.size) return false;
    let inter = 0;
    for (const t of ta) if (tb.has(t)) inter++;
    return inter / Math.min(ta.size, tb.size) >= 0.7;
  }

  function overlap(a, b) {
    const sb = new Set(b);
    return a.filter((x) => sb.has(x));
  }

  function matchScore(tableRec, listRec) {
    const urlHits = overlap(tableRec.urls, listRec.urls).filter((u) => /^https:\/\//.test(u) && !/doi\.org\/10\.1117\/1\.jmi\.2\.4\.044003/.test(u));
    const doiHits = overlap(tableRec.dois, listRec.dois);
    let score = 0;
    if (urlHits.length) score += 5 + urlHits.length;
    if (doiHits.length) score += 4 + doiHits.length;
    if (namesClose(tableRec.name, listRec.name)) score += 4;
    const dualA = /dual[- ]labell?ed/.test(tableRec.name.toLowerCase());
    const dualB = /dual[- ]labell?ed/.test(listRec.name.toLowerCase());
    if (dualA && dualB) score += 5;
    // Guard: CODE vs COde are different datasets.
    const a = tableRec.name.toLowerCase();
    const b = listRec.name.toLowerCase();
    if ((/\bcode\b/.test(a) && /\bcode\b/.test(b)) && a.includes("casangels") !== b.includes("casangels")) {
      if (!urlHits.length && !doiHits.length) return 0;
    }
    if (a.includes("casangels") !== b.includes("casangels") && (a.includes("code") || b.includes("code"))) {
      if (!urlHits.length && !doiHits.length) return 0;
    }
    return score;
  }

  function pickRicher(a, b) {
    const aa = cleanText(a);
    const bb = cleanText(b);
    if (isUnknown(aa) && !isUnknown(bb)) return bb;
    if (isUnknown(bb) && !isUnknown(aa)) return aa;
    if (bb.length > aa.length) return bb;
    return aa || bb;
  }

  function mergeNotes(tableRec, listRec) {
    const parts = [];
    if (listRec && listRec.notes) parts.push(listRec.notes);
    if (listRec && listRec.extra) {
      for (const [k, v] of Object.entries(listRec.extra)) {
        if (v) parts.push(k + ": " + v);
      }
    }
    if (listRec && listRec.verification) parts.push("Verification: " + listRec.verification);
    if (tableRec && tableRec.notes) parts.push(tableRec.notes);
    return unique(parts.map(cleanText).filter(Boolean)).join("\n\n");
  }

  function firstYear(text) {
    const m = String(text || "").match(/\b(19|20)\d{2}\b/);
    return m ? Number(m[0]) : null;
  }

  function normalizeModalities(text) {
    const s = (text || "").toLowerCase();
    const out = [];
    const add = (x) => {
      if (!out.includes(x)) out.push(x);
    };
    if (/panoramic|orthopantomogram|\bopg\b/.test(s)) add("Panoramic radiograph");
    if (/bitewing/.test(s)) add("Bitewing radiograph");
    if (/periapical|intraoral radiograph|intra-oral radiograph/.test(s)) add("Periapical / intraoral radiograph");
    if (/cephalometric/.test(s)) add("Cephalometric radiograph");
    if (/cbct|cone[- ]beam/.test(s)) add("CBCT");
    if (/micro-?ct/.test(s)) add("Micro-CT");
    if (/histopath|h&e|microscop/.test(s)) add("Histopathology");
    if (/3d scan|intra-oral 3d|intraoral 3d/.test(s)) add("Intraoral 3D scan");
    if (/video/.test(s)) add("Intraoral video");
    if (/complete denture|artificial teeth|typodont|prepared artificial/.test(s)) add("Photograph of teeth or prostheses");
    else if (/photograph|photo|dslr|smartphone|clinical photography|clinical image/.test(s)) add("Intraoral photograph");
    if (/conventional radiograph/.test(s) && !out.includes("Panoramic radiograph") && !out.includes("Bitewing radiograph")) {
      add("Conventional radiograph");
    }
    if (!out.length && !isUnknown(text)) add("Other / unspecified imaging");
    return out;
  }

  function normalizeAnnotations(text) {
    const s = (text || "").toLowerCase();
    const out = [];
    const add = (x) => {
      if (!out.includes(x)) out.push(x);
    };
    if (/pixel|mask|polygon|segmentation|contour/.test(s)) add("Pixel-level / segmentation");
    if (/instance/.test(s)) add("Instance segmentation");
    if (/box|bounding|yolo|object detection/.test(s)) add("Bounding box");
    if (/label|classif|caption|score|grade/.test(s)) add("Image- or region-level label");
    if (/patch/.test(s)) add("Patch-level label");
    if (/landmark|cephalometric/.test(s)) add("Landmarks");
    if (/pseudo/.test(s)) add("Pseudo-labels");
    if (/caption/.test(s)) add("Captions / text");
    const noneRecorded = /^no$/.test(s.trim()) || /unannotated|no annotation/.test(s);
    if (!out.length && !isUnknown(text) && !/^no$/.test(s) && !noneRecorded) add("Other / unspecified annotation");
    if (noneRecorded) add("None recorded");
    return out;
  }

  function deriveClinicalAreas(rec) {
    const blob = [rec.name, rec.purpose, rec.annotation, rec.notes, rec.modality].join(" ").toLowerCase();
    const areas = [];
    const add = (x) => {
      if (!areas.includes(x)) areas.push(x);
    };
    const paperKey = Object.keys(PAPER_AREAS).find((k) => rec.name.toLowerCase().includes(k) || nameKey(rec.name).includes(k));
    if (paperKey) PAPER_AREAS[paperKey].forEach(add);

    if (/caries|cariolog|carious/.test(blob)) add("Cariology");
    if (/oral cancer|oscc|oral lesion|oral patholog|opmd|osmf|mucosa|odontogenic|cyst|ameloblastoma/.test(blob)) add("Oral pathology");
    if (/periodont|gingiv|plaque|brar|bone resorption|bone loss/.test(blob)) add("Periodontology");
    if (/pulp|endodont|periapical lesion|apical periodontitis|root canal|periapical disease/.test(blob)) add("Endodontics");
    if (/third molar|impacted tooth|impacted teeth|oral surgery|mandibular third|tooth extraction/.test(blob)) add("Oral and maxillofacial surgery");
    if (/cephalometr|orthodont/.test(blob)) add("Orthodontics");
    if (/forensic|age estimation/.test(blob)) add("Forensic odontology");
    if (/denture|prosthe|tooth preparation|crown preparation/.test(blob)) add("Prosthodontics");
    if (/biofilm|hygiene/.test(blob)) add("Preventive dentistry");
    if (/pediatric|mixed dentition|children/.test(blob)) add("Pediatric dentistry");
    if (/(tooth|teeth|dentition).{0,40}(segment|numbering|identification|labeling)|(segment|numbering|identification|labeling).{0,40}(tooth|teeth|dentition)/.test(blob)) {
      add("Tooth identification and segmentation");
    }
    if (!areas.length) add("General dental imaging");
    return areas;
  }

  function normalizeLicense(text) {
    const original = cleanText(text);
    const s = original.toLowerCase();
    const restrictions = [];
    const datasetLicenseText = s
      .replace(/article itself is published under[^.]*\.?/g, " ")
      .replace(/article is published under[^.]*\.?/g, " ")
      .replace(/article is cc by[^.]*\.?/g, " ")
      .replace(/associated preprint under[^.]*\.?/g, " ")
      .replace(/paper cc by[^.]*\.?/g, " ")
      .replace(/article.?s separate[^.]*\.?/g, " ");
    if (/non-commercial|noncommercial|by-nc|academic research|research and education|research use|research purposes/.test(datasetLicenseText)) {
      restrictions.push("Non-commercial or research-only restriction");
    }
    if (/no deriv|by-nd|noderiv/.test(datasetLicenseText)) restrictions.push("No derivatives");
    if (/sharealike|by-sa/.test(datasetLicenseText)) restrictions.push("Share-alike");
    if (/data use agreement|\bdua\b|signed data use/.test(datasetLicenseText)) restrictions.push("Data use agreement required");
    if (/upon request|on request|application|restricted access|partially available|not re-hosted|images are not/.test(datasetLicenseText)) {
      restrictions.push("Access restricted or application required");
    }
    if (/prohibit.*redistribut|not.*redistribut/.test(datasetLicenseText)) restrictions.push("Redistribution restricted");

    const articleOnly = /article is published|article itself is published|associated preprint under|paper is distributed|publication license|accompanying .{0,40} paper is|article.?s separate/.test(s);
    const datasetUnverified = /license requires|requires verification|requires repository|exact licence version not verified|exact license version not verified/.test(s);
    const datasetSaysBy = /cc by 4\.0, explicitly|cc by according to figshare|cc by, as displayed|cc by 4\.0 verified/.test(s);

    let family = "Unspecified";
    if (!original || isUnknown(original) || /no license specified|not specified as a standard|no dataset-specific/.test(s)) {
      family = "Unspecified";
    } else if (datasetUnverified && !datasetSaysBy) {
      family = "Unspecified";
    } else if (/physionet restricted/.test(s)) family = "Restricted / custom";
    else if (/copyright the authors|all rights reserved/.test(s)) family = "All rights reserved";
    else if (datasetSaysBy && /version (?:was )?not verified|licence version (?:was )?not verified|license version (?:was )?not verified/.test(s)) family = "Creative Commons (version unspecified)";
    else if (datasetSaysBy) family = "CC BY";
    else if (/cc by-nc-nd|attribution-noncommercial-noderivatives/.test(s) && !/should not be substituted/.test(s)) family = "CC BY-NC-ND";
    else if (/cc by-nc-sa/.test(s) && !articleOnly && !/preprint under cc by-nc-sa|paper cc by-nc-sa/.test(s)) family = "CC BY-NC-SA";
    else if (/cc by-nc(?!-)|attribution-noncommercial 4|by-nc 4|by-nc 3/.test(s) && !articleOnly && !/paper cc by-nc|preprint under cc by-nc/.test(s)) family = "CC BY-NC";
    else if (/cc by-sa|sharealike/.test(s)) family = "CC BY-SA";
    else if (/cc by-nd/.test(s)) family = "CC BY-ND";
    else if (/\bcc by 4\.0\b/.test(s) && !articleOnly) family = "CC BY";
    else if (/creative commons license|cc \(creative commons\)|cc \(standard mendeley\)/.test(s)) family = "Creative Commons (version unspecified)";
    else if (/open access|open license|open - freely|publicly available|open \(mendeley\)|publicly released|publicly available;/.test(s)) family = "Open / public (license unspecified)";
    else if (/apache(?:\s+license)?\s*2\.0/.test(s)) family = "Apache 2.0";
    else family = "Other / see notes";
    if (restrictions.length && (family === "CC BY" || family === "Open / public (license unspecified)")) {
      family = "Restricted / custom";
    }
    // An article's CC BY-NC label is not a dataset restriction.
    if (family === "Restricted / custom" && /article itself is published under cc by-nc|article is published under cc by-nc/.test(s) && /cc by 4\.0, explicitly/.test(s)) {
      family = "CC BY";
    }
    if (/restricted/.test(s) && family === "Unspecified") family = "Restricted / custom";

    return { original, family, restrictions };
  }

  function normalizeAccess(licenseInfo, urlText) {
    const s = ((licenseInfo.original || "") + " " + (urlText || "")).toLowerCase();
    if (/physionet restricted/.test(s)) return "Restricted / credentialed";
    if (/upon request|on request|application process|restricted access|data use agreement|partially available|not re-hosted|images are not distributed/.test(s)) {
      return "Restricted / on request";
    }
    if ((licenseInfo.restrictions || []).length) return "Public download with extra conditions";
    if (licenseInfo.family === "Unspecified" && /unknown/.test(s)) return "Unknown";
    if (/open|public|cc by|creative commons|freely|apache/.test(s)) return "Public download (check terms)";
    return "Unknown";
  }

  function normalizeRepository(text) {
    const s = (text || "").toLowerCase();
    const out = [];
    const add = (x) => {
      if (!out.includes(x)) out.push(x);
    };
    if (/zenodo/.test(s)) add("Zenodo");
    if (/mendeley/.test(s)) add("Mendeley Data");
    if (/figshare/.test(s)) add("Figshare");
    if (/kaggle/.test(s)) add("Kaggle");
    if (/github/.test(s)) add("GitHub");
    if (/physionet/.test(s)) add("PhysioNet");
    if (/hugging ?face/.test(s)) add("Hugging Face");
    if (/grand-?challenge/.test(s)) add("Grand Challenge");
    if (/\bosf\b/.test(s)) add("OSF");
    if (/borealis|dataverse/.test(s)) add("Borealis / Dataverse");
    if (/arxiv/.test(s)) add("arXiv");
    if (/pubmed/.test(s)) add("PubMed");
    if (/medrxiv/.test(s)) add("medRxiv");
    if (/google/.test(s)) add("Google Dataset Search");
    if (/yoda|acta-direct/.test(s)) add("Yoda / institutional");
    if (/gdańsk|gdansk|university of technology/.test(s)) add("Institutional site");
    if (!out.length && !isUnknown(text)) add(stripMd(text) || "Other");
    return out;
  }

  function normalizeFormats(text) {
    const s = (text || "").toLowerCase();
    const out = [];
    const add = (x) => {
      if (!out.includes(x)) out.push(x);
    };
    if (/\bpng\b/.test(s)) add("PNG");
    if (/jpe?g|jfif/.test(s)) add("JPEG");
    if (/dicom|\.dcm/.test(s)) add("DICOM");
    if (/nifti|\.nii/.test(s)) add("NIfTI");
    if (/\bbmp\b/.test(s)) add("BMP");
    if (/\btif/.test(s)) add("TIFF");
    if (/\bjson\b|coco|labelme/.test(s)) add("JSON");
    if (/\bcsv\b/.test(s)) add("CSV");
    if (/\btxt\b|yolo/.test(s)) add("TXT");
    if (/\bxml\b|pascal/.test(s)) add( "XML");
    if (/\bxlsx\b|\bexcel\b/.test(s)) add("XLSX");
    if (!out.length && !isUnknown(text)) add("Other / unspecified");
    return out;
  }

  function parseNumber(token) {
    if (!token) return null;
    const n = Number(String(token).replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  }

  function extractImageCount(rec) {
    const text = [rec.images, rec.imageCountText, rec.notes].filter(Boolean).join("\n");
    const original = cleanText(rec.images || rec.imageCountText || "");
    const result = {
      count: null,
      unit: "images",
      originalPreferred: true,
      augmented: null,
      uncertain: false,
      note: "",
      raw: original,
    };
    if (!text || isUnknown(original) && !/\d/.test(text)) {
      result.note = "No numeric image count recorded.";
      return result;
    }

    const lower = text.toLowerCase();

    const imagesOnly = [rec.images, rec.imageCountText].filter(Boolean).join("\n");
    const imagesLower = imagesOnly.toLowerCase();
    const train = imagesLower.match(/training dataset:\s*(\d[\d,]*)/) || imagesLower.match(/(\d[\d,]*)\s+panoramic images\s*\(training set\)/);
    const valid = imagesLower.match(/external validation set(?: of)?:?\s*(\d[\d,]*)/);
    if (train) {
      result.count = parseNumber(train[1]);
      result.uncertain = Boolean(valid);
      result.note = valid
        ? "Used the recorded training-set count. The external validation set of " + valid[1] + " was not added."
        : "Used the recorded training-set count.";
      return result;
    }
    const pairedRadio = imagesOnly.match(/(\d[\d,]*)\s+paired panoramic radiographs/i);
    if (pairedRadio) {
      result.count = parseNumber(pairedRadio[1]);
      result.note = "Used the recorded paired panoramic radiograph count.";
      return result;
    }

    // Prefer an explicitly labelled original count.
    const orig = lower.match(/(\d[\d,]*)\s+original/);
    const aug = lower.match(/(\d[\d,]*)\s+augmented/);
    if (orig) {
      result.count = parseNumber(orig[1]);
      result.augmented = aug ? parseNumber(aug[1]) : null;
      result.note = "Used the recorded original-image count; augmented images were not added.";
      return result;
    }

    // Alternate representations of the same items.
    if (/alternate representations|must not be counted as separate|should not be counted as independent|annotated and unannotated/.test(lower)) {
      const retained = lower.match(/(\d[\d,]*)\s+images retained/);
      const distinct = lower.match(/(\d[\d,]*)\s+distinct images/);
      const radiographs = lower.match(/(\d[\d,]*)\s+(?:de-identified )?panoramic radiographs/);
      const photos = lower.match(/(\d[\d,]*)\s+(?:clinical )?photographs/);
      if (retained) result.count = parseNumber(retained[1]);
      else if (distinct) result.count = parseNumber(distinct[1]);
      else if (radiographs) result.count = parseNumber(radiographs[1]);
      else if (photos) result.count = parseNumber(photos[1]);
      result.note = "Counted unique source images; alternate file versions were not added.";
      if (result.count != null) return result;
    }

    const photos = text.match(/(\d[\d,]*)\s+(?:clinical )?photographs/i);
    if (photos && /denture|biofilm|reports/.test(lower)) {
      result.count = parseNumber(photos[1]);
      result.uncertain = /conflicting|verification/.test(lower);
      result.note = "Used the recorded photograph count; masks were not added.";
      return result;
    }

    const retained = text.match(/(\d[\d,]*)\s+images retained/i);
    if (retained) {
      result.count = parseNumber(retained[1]);
      result.note = "Used the recorded retained-image count.";
      return result;
    }

    const views = text.match(/(\d[\d,]*)\s+separate-view/i);
    if (views) {
      result.count = parseNumber(views[1]);
      result.note = "Counted separate-view photographs; composite images were treated as alternate representations.";
      result.uncertain = true;
      return result;
    }

    if (/counterfactual/.test(lower)) {
      const baseline = lower.match(/(\d[\d,]*)\s+(?:high-quality )?baseline/);
      const total = lower.match(/(\d[\d,]*)\s+images total/);
      if (baseline) {
        result.count = parseNumber(baseline[1]);
        result.unit = "baseline images";
        result.note = "Counted baseline clinical images; counterfactual variants were not treated as independent originals.";
        result.uncertain = true;
        return result;
      }
      if (total) {
        result.count = parseNumber(total[1]);
        result.uncertain = true;
      }
    }

    // Distinct modality counts that can be summed.
    const modalityCounts = [];
    const modalityRe = /(\d[\d,]*)\s+(cbct|panoramic|periapical|photographs?|radiographs?|frames|patches|cases)/gi;
    let m;
    const modalityText = [rec.images, rec.imageCountText, rec.notes].filter(Boolean).join("\n");
    while ((m = modalityRe.exec(modalityText))) {
      modalityCounts.push({ n: parseNumber(m[1]), kind: m[2].toLowerCase() });
    }
    const photo = modalityText.match(/(\d[\d,]*)\s+photographs/i);
    const radio = modalityText.match(/(\d[\d,]*)\s+radiographic images/i);
    if (photo && radio) {
      result.count = parseNumber(photo[1]) + parseNumber(radio[1]);
      result.note = "Summed recorded photograph and radiographic image counts; they describe different images.";
      return result;
    }

    const cbct = modalityText.match(/(\d[\d,]*)\s+cbct/i);
    const pano = modalityText.match(/(\d[\d,]*)\s+panoramic/i);
    const peri = modalityText.match(/(\d[\d,]*)\s+periapical/i);
    if (cbct && (pano || peri)) {
      result.count = parseNumber(cbct[1]) + (pano ? parseNumber(pano[1]) : 0) + (peri ? parseNumber(peri[1]) : 0);
      result.note = "Summed recorded counts for distinct modalities in the same dataset.";
      result.uncertain = true;
      return result;
    }

    const total = modalityText.match(/total[:\s]+(\d[\d,]*)/i) || modalityText.match(/(\d[\d,]*)\s+total images/i);
    if (total) {
      result.count = parseNumber(total[1]);
      result.note = "Used the recorded total.";
      return result;
    }

    const patterns = [
      [/(\d[\d,]*)\s+distinct images/i, "images"],
      [/(\d[\d,]*)\s+(?:clinical )?periapical radiograph/i, "images"],
      [/(\d[\d,]*)\s+(?:expertly annotated )?panoramic radiographs?/i, "images"],
      [/(\d[\d,]*)\s+panoramic images/i, "images"],
      [/(\d[\d,]*)\s+(?:full-mouth )?panoramic radiographs?/i, "images"],
      [/(\d[\d,]*)\s+high-quality periapical/i, "images"],
      [/(\d[\d,]*)\s+high-resolution intraoral images/i, "images"],
      [/(\d[\d,]*)\s+(?:high-resolution )?images/i, "images"],
      [/(\d[\d,]*)\s+images of/i, "images"],
      [/(\d[\d,]*)\s+(?:high-quality )?anonymized/i, "images"],
      [/approximately\s+(\d[\d,]*)\s+image patches/i, "patches"],
      [/(\d[\d,]*)\s+image patches/i, "patches"],
      [/total frames:\s*(\d[\d,]*)/i, "frames"],
      [/(\d[\d,]*)\s+frames/i, "frames"],
      [/(\d[\d,]*)\s+paired/i, "cases"],
      [/(\d[\d,]*)\s+adult cases/i, "cases"],
      [/(\d[\d,]*)\s+extracted molar/i, "teeth"],
      [/(\d[\d,]*)\s+opgs?/i, "images"],
      [/(\d[\d,]*)\s+uploaded/i, "images"],
      [/training dataset:\s*(\d[\d,]*)/i, "images"],
    ];
    for (const [re, unit] of patterns) {
      const hit = modalityText.match(re);
      if (hit) {
        result.count = parseNumber(hit[1]);
        result.unit = unit;
        break;
      }
    }

    if (result.count == null) {
      // Last resort: a leading integer in the images field, but not a resolution like 2048x989.
      const lead = modalityText.match(/(?:^|\n)\s*~?(\d[\d,]*)\s+(?:uploaded|images|radiographs|photographs)/i);
      if (lead) result.count = parseNumber(lead[1]);
    }

    if (/augmentation described|original-image count requires verification|requires verification/.test(lower)) {
      result.uncertain = true;
      result.note = (result.note ? result.note + " " : "") + "The catalogue notes that the original-image count needs verification.";
    }
    if (/training set/.test(lower) && /external validation/.test(lower) && result.count) {
      const ext = lower.match(/external validation set of (\d[\d,]*)/);
      if (ext) {
        result.note = (result.note ? result.note + " " : "") + "An external validation set is recorded separately and was not added automatically.";
        result.uncertain = true;
      }
    }
    if (result.count == null) result.note = result.note || "No reliable numeric image count could be read from the recorded text.";
    return result;
  }

  function sizeBucket(count) {
    if (count == null) return "Unknown size";
    if (count < 100) return "Under 100";
    if (count < 500) return "100–499";
    if (count < 1000) return "500–999";
    if (count < 5000) return "1,000–4,999";
    if (count < 10000) return "5,000–9,999";
    return "10,000 or more";
  }

  function isStudy2024(rec) {
    const blob = (rec.name + " " + (rec.urls || []).join(" ") + " " + (rec.dois || []).join(" ")).toLowerCase();
    return STUDY_2024.some((item) => item.keys.some((k) => blob.includes(k)) || item.urls.some((u) => blob.includes(u)));
  }

  function isPlausibleUrl(url) {
    try {
      const parsed = new URL(url);
      if (!/^https?:$/.test(parsed.protocol)) return false;
      if (!parsed.hostname.includes(".")) return false;
      if (/\.zip$/i.test(parsed.hostname)) return false;
      if (!/[a-z]/i.test(parsed.hostname)) return false;
      return true;
    } catch {
      return false;
    }
  }

  function usefulUrl(rec) {
    const fieldUrls = extractUrls(rec.urlText || rec.url || "").filter(isPlausibleUrl);
    const datasetField = fieldUrls.find((u) => !/doi\.org/.test(u)) || fieldUrls[0];
    if (datasetField) return datasetField;
    const datasetDoi = extractDois(rec.datasetDoi || "")[0] || extractDois(rec.urlText || "").find((d) => /zenodo|mendeley|figshare|physionet|hf\//.test(d));
    if (datasetDoi) return "https://doi.org/" + datasetDoi;
    const doiUrls = (rec.urls || []).filter((u) => isPlausibleUrl(u) && /doi\.org\/10\.(5281\/zenodo|17632|6084\/m9\.figshare|13026|57967\/hf)/.test(u));
    if (doiUrls.length) return doiUrls[0];
    const urls = (rec.urls || []).filter((u) => isPlausibleUrl(u) && !/doi\.org/.test(u) && !/github\.com/.test(u) && !/creativecommons\.org/.test(u) && !/pmc\.ncbi/.test(u));
    if (urls.length) return urls[0];
    const github = (rec.urls || []).find((u) => isPlausibleUrl(u) && /github\.com/.test(u));
    if (github && /github/i.test(rec.database || "")) return github;
    const doi = (rec.dois || []).find((d) => /zenodo|mendeley|figshare|physionet|hf\//.test(d));
    if (doi) return "https://doi.org/" + doi;
    return "";
  }

  function publicationUrl(rec) {
    if (rec.publicationUrl && /^https?:/i.test(rec.publicationUrl)) return rec.publicationUrl.trim();
    const extraDoi = rec.extra && (rec.extra["associated article doi"] || rec.extra["associated publication"]);
    const pubDoi = extractDois(rec.publicationDoi || "")[0] || extractDois(extraDoi || "")[0];
    if (pubDoi) return "https://doi.org/" + pubDoi;
    const dois = rec.dois || [];
    const paper = dois.find((d) => !/zenodo|mendeley|figshare|physionet|hf\//.test(d));
    return paper ? "https://doi.org/" + paper : "";
  }

  function completeness(dataset) {
    const fields = [
      dataset.name,
      dataset.urls && dataset.urls.length,
      dataset.year,
      dataset.countries && dataset.countries.length,
      dataset.modalities && dataset.modalities.length,
      dataset.licenseOriginal,
      dataset.annotationOriginal,
      dataset.imageCount != null,
      dataset.formats && dataset.formats.length,
      dataset.purpose,
      dataset.source,
      dataset.repository && dataset.repository.length,
    ];
    const filled = fields.filter(Boolean).length;
    return { filled, total: fields.length, ratio: filled / fields.length };
  }

  function reconcile(tableRows, listRows) {
    const usedList = new Set();
    const usedTable = new Set();
    const pairs = [];
    const reviews = [];

    // Deduplicate exact duplicate table/list rows first (COLLECT).
    function dedupe(rows, section) {
      const kept = [];
      rows.forEach((row, idx) => {
        const dup = kept.find((k) => {
          const urlHit = overlap(k.urls, row.urls).length;
          const doiHit = overlap(k.dois, row.dois).length;
          return (urlHit || doiHit) && namesClose(k.name, row.name);
        });
        if (dup) {
          reviews.push({
            type: "duplicate-row",
            section,
            names: [dup.name, row.name],
            detail: "The same dataset appears more than once in the " + section + " section. Rows were merged.",
          });
          dup.urls = unique([...(dup.urls || []), ...(row.urls || [])]);
          dup.dois = unique([...(dup.dois || []), ...(row.dois || [])]);
          dup.notes = pickRicher(dup.notes, row.notes);
          dup.images = pickRicher(dup.images, row.images);
          dup.license = pickRicher(dup.license, row.license);
        } else kept.push(row);
      });
      return kept;
    }

    const tables = dedupe(tableRows, "TABLE");
    const lists = dedupe(listRows, "LIST");

    tables.forEach((t, ti) => {
      let best = -1;
      let bestScore = 0;
      lists.forEach((l, li) => {
        if (usedList.has(li)) return;
        const score = matchScore(t, l);
        if (score > bestScore) {
          bestScore = score;
          best = li;
        }
      });
      if (best >= 0 && bestScore >= 4) {
        usedList.add(best);
        usedTable.add(ti);
        pairs.push({ table: t, list: lists[best], score: bestScore });
      }
    });

    tables.forEach((t, ti) => {
      if (!usedTable.has(ti)) pairs.push({ table: t, list: null, score: 0 });
    });
    lists.forEach((l, li) => {
      if (!usedList.has(li)) pairs.push({ table: null, list: l, score: 0 });
    });

    const datasets = pairs.map((pair, index) => {
      const t = pair.table;
      const l = pair.list;
      const src = l || t;
      const name = (l && l.name) || (t && t.name) || "Untitled dataset";
      const merged = {
        name,
        tableName: t ? t.name : "",
        listName: l ? l.name : "",
        database: pickRicher(t && t.database, l && l.database),
        urlText: [t && t.url, l && l.url].filter(Boolean).join("\n"),
        yearText: pickRicher(t && t.year, l && l.year),
        countryText: (() => {
          const a = t && t.country;
          const b = l && l.country;
          const ca = Countries.parseCountries(a);
          const cb = Countries.parseCountries(b);
          if (!ca.unknown && cb.unknown) return a;
          if (ca.unknown && !cb.unknown) return b;
          return pickRicher(a, b);
        })(),
        doiText: pickRicher(t && t.doi, l && [l.doi, l.datasetDoi, l.publicationDoi].filter(Boolean).join("; ")),
        source: pickRicher(t && t.source, l && l.source),
        purpose: pickRicher(t && t.purpose, l && l.purpose),
        modalityOriginal: pickRicher(t && t.modality, l && l.modality),
        equipment: pickRicher(t && t.equipment, l && l.equipment),
        licenseOriginal: (() => {
          const a = cleanField(t && t.license);
          const b = cleanField(l && l.license);
          const la = normalizeLicense(a);
          const lb = normalizeLicense(b);
          // Prefer a dataset-specific licence over a longer note that mainly discusses the article.
          if (la.family !== "Unspecified" && lb.family === "Unspecified") return a;
          if (lb.family !== "Unspecified" && la.family === "Unspecified") return b;
          if (la.restrictions.length > lb.restrictions.length) return a;
          if (lb.restrictions.length > la.restrictions.length) return b;
          return pickRicher(a, b);
        })(),
        annotators: pickRicher(t && t.annotators, l && l.annotators),
        annotationOriginal: pickRicher(t && t.annotation, l && l.annotation),
        formatsOriginal: pickRicher(t && t.formats, l && l.formats),
        imagesOriginal: pickRicher(t && t.images, l && [l.images, l.imageCountText].filter(Boolean).join("\n")),
        examples: pickRicher(t && t.examples, l && l.examples),
        notes: mergeNotes(t, l),
        urls: unique([...(t ? t.urls : []), ...(l ? l.urls : [])]),
        dois: unique([...(t ? t.dois : []), ...(l ? l.dois : [])]),
        publication: l && l.publication,
        publicationUrl: l && l.publicationUrl,
        publicationDoi: (l && l.publicationDoi) || (l && l.extra && l.extra["associated article doi"]) || "",
        datasetDoi: (l && l.datasetDoi) || "",
        extra: (l && l.extra) || {},
        inTable: Boolean(t),
        inList: Boolean(l),
      };

      if (t && l) {
        const conflicts = [];
        const check = (label, a, b) => {
          const aa = stripMd(a || "");
          const bb = stripMd(b || "");
          if (!aa || !bb || isUnknown(aa) || isUnknown(bb)) return;
          if (aa.toLowerCase() !== bb.toLowerCase() && !aa.toLowerCase().includes(bb.toLowerCase()) && !bb.toLowerCase().includes(aa.toLowerCase())) {
            conflicts.push(label + ': TABLE "' + aa.slice(0, 140) + '" vs LIST "' + bb.slice(0, 140) + '"');
          }
        };
        check("Country", t.country, l.country);
        check("Year", t.year, l.year);
        check("License", t.license, l.license);
        check("Imaging modality", t.modality, l.modality);
        check("DOI", t.doi, l.doi);
        check("Images", t.images, l.images);
        if (conflicts.length) {
          reviews.push({
            type: "table-list-conflict",
            names: [t.name, l.name],
            detail: conflicts.join(" | "),
          });
        }
      } else if (t && !l) {
        reviews.push({
          type: "table-only",
          names: [t.name],
          detail: "This dataset is in the TABLE section only. LIST notes are missing.",
        });
      } else if (l && !t) {
        reviews.push({
          type: "list-only",
          names: [l.name],
          detail: "This dataset is in the LIST section only.",
        });
      }

      const countryInfo = Countries.parseCountries(merged.countryText);
      if (countryInfo.unresolved && countryInfo.unresolved.length) {
        reviews.push({
          type: "country-unresolved",
          names: [name],
          detail: "Could not map country text: " + merged.countryText,
        });
      }
      if (/authors|upstream/i.test(merged.countryText || "")) {
        reviews.push({
          type: "country-ambiguous",
          names: [name],
          detail: "Country field mixes author location and undocumented upstream sources: " + merged.countryText,
        });
      }

      const license = normalizeLicense(merged.licenseOriginal);
      if (/article is|requires verification|version unspecified|license unspecified|not independently/i.test(merged.licenseOriginal || "")) {
        reviews.push({
          type: "license-ambiguous",
          names: [name],
          detail: merged.licenseOriginal,
        });
      }

      const countInfo = extractImageCount({
        images: merged.imagesOriginal,
        imageCountText: l && l.imageCountText,
        notes: merged.notes,
      });
      if (countInfo.uncertain || (countInfo.count == null && /\d/.test(merged.imagesOriginal || ""))) {
        reviews.push({
          type: "image-count",
          names: [name],
          detail: (countInfo.note || "Image count is ambiguous.") + " Recorded text: " + stripMd(merged.imagesOriginal).slice(0, 220),
        });
      }

      if (t && l && t.images && l.images && stripMd(t.images) !== stripMd(l.images)) {
        const tn = (t.images.match(/\d[\d,]*/g) || []).join(",");
        const ln = (l.images.match(/\d[\d,]*/g) || []).join(",");
        if (tn && ln && tn !== ln) {
          reviews.push({
            type: "image-count-conflict",
            names: [name],
            detail: 'TABLE images "' + stripMd(t.images).slice(0, 160) + '" vs LIST "' + stripMd(l.images).slice(0, 160) + '"',
          });
        }
      }

      const year = firstYear(merged.yearText);
      const dataset = {
        id: slugify(name) + "-" + (index + 1),
        slug: slugify(name),
        name,
        tableName: merged.tableName,
        listName: merged.listName,
        databaseOriginal: merged.database,
        repository: normalizeRepository(merged.database + " " + merged.urlText),
        url: usefulUrl(merged),
        urls: merged.urls.filter((u) => isPlausibleUrl(u)),
        dois: merged.dois,
        publicationUrl: publicationUrl(merged),
        year,
        yearText: merged.yearText,
        countryOriginal: merged.countryText,
        countries: countryInfo.countries,
        countryUnknown: countryInfo.unknown,
        source: merged.source,
        purpose: merged.purpose,
        modalityOriginal: merged.modalityOriginal,
        modalities: normalizeModalities(merged.modalityOriginal),
        equipment: merged.equipment,
        licenseOriginal: merged.licenseOriginal,
        licenseFamily: license.family,
        licenseRestrictions: license.restrictions,
        access: normalizeAccess(license, merged.urlText + " " + merged.licenseOriginal),
        annotators: merged.annotators,
        annotationOriginal: merged.annotationOriginal,
        annotations: normalizeAnnotations(merged.annotationOriginal),
        formatsOriginal: merged.formatsOriginal,
        formats: normalizeFormats(merged.formatsOriginal),
        imagesOriginal: merged.imagesOriginal,
        imageCount: countInfo.count,
        imageUnit: countInfo.unit,
        imageCountNote: countInfo.note,
        imageCountUncertain: countInfo.uncertain,
        augmentedCount: countInfo.augmented,
        sizeBucket: sizeBucket(countInfo.count),
        examples: merged.examples,
        notes: merged.notes,
        clinicalAreas: [],
        study2024: false,
        inTable: merged.inTable,
        inList: merged.inList,
        extra: merged.extra,
      };
      dataset.clinicalAreas = deriveClinicalAreas({
        name: dataset.name,
        purpose: dataset.purpose,
        annotation: dataset.annotationOriginal,
        notes: dataset.notes,
        modality: dataset.modalityOriginal,
      });
      dataset.study2024 = isStudy2024(dataset);
      dataset.completeness = completeness(dataset);
      dataset.searchText = [
        dataset.name,
        dataset.tableName,
        dataset.listName,
        dataset.databaseOriginal,
        dataset.countryOriginal,
        dataset.modalityOriginal,
        dataset.purpose,
        dataset.source,
        dataset.licenseOriginal,
        dataset.annotationOriginal,
        dataset.notes,
        dataset.dois.join(" "),
        dataset.clinicalAreas.join(" "),
        dataset.modalities.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return dataset;
    });

    // Stable unique slugs
    const seenSlug = new Map();
    for (const d of datasets) {
      const base = d.slug;
      const n = (seenSlug.get(base) || 0) + 1;
      seenSlug.set(base, n);
      d.slug = n === 1 ? base : base + "-" + n;
      d.id = d.slug;
    }

    datasets.sort((a, b) => a.name.localeCompare(b.name));
    return { datasets, reviews };
  }

  function parseCatalogue(markdown) {
    const tableRows = parseTable(markdown);
    const listRows = parseList(markdown);
    const { datasets, reviews } = reconcile(tableRows, listRows);
    const countries = new Set();
    datasets.forEach((d) => d.countries.forEach((c) => countries.add(c.iso)));
    return {
      source: "AI_Dental_Datasets_List.md",
      generatedAt: new Date().toISOString(),
      tableRowCount: tableRows.length,
      listEntryCount: listRows.length,
      datasetCount: datasets.length,
      countryCount: countries.size,
      datasets,
      reviews,
    };
  }

  function toCsv(datasets) {
    const headers = [
      "id",
      "name",
      "year",
      "countries",
      "modalities",
      "clinical_areas",
      "annotations",
      "license_family",
      "license_original",
      "access",
      "repository",
      "formats",
      "image_count",
      "image_unit",
      "size_bucket",
      "study_2024",
      "url",
      "publication_url",
      "dois",
    ];
    const esc = (v) => {
      const s = v == null ? "" : String(v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [headers.join(",")];
    for (const d of datasets) {
      lines.push(
        [
          d.id,
          d.name,
          d.year || "",
          d.countries.map((c) => c.name).join("; "),
          d.modalities.join("; "),
          d.clinicalAreas.join("; "),
          d.annotations.join("; "),
          d.licenseFamily,
          d.licenseOriginal,
          d.access,
          d.repository.join("; "),
          d.formats.join("; "),
          d.imageCount == null ? "" : d.imageCount,
          d.imageUnit,
          d.sizeBucket,
          d.study2024 ? "yes" : "no",
          d.url,
          d.publicationUrl,
          d.dois.join("; "),
        ]
          .map(esc)
          .join(",")
      );
    }
    return lines.join("\n");
  }

  return {
    parseCatalogue,
    parseTable,
    parseList,
    extractImageCount,
    normalizeModalities,
    normalizeLicense,
    toCsv,
    slugify,
    STUDY_2024,
  };
});

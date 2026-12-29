(function () {
  const Parser = window.DentalAtlasParser;
  const state = {
    catalogue: null,
    filtered: [],
    mapMetric: "datasets",
    compare: [],
    openSlug: "",
    scrollTo: "",
  };

  const FILTER_KEYS = [
    "q",
    "modality",
    "area",
    "annotation",
    "license",
    "access",
    "country",
    "year",
    "size",
    "repository",
    "format",
  ];

  function detectBase() {
    const marker = "/dental_datasets_itu";
    const path = location.pathname;
    const i = path.indexOf(marker);
    if (i >= 0) return path.slice(0, i + marker.length) + "/";
    const cut = path.search(/\/(dataset|country|methods|downloads|cite|compare)(\/|$)/);
    if (cut >= 0) return path.slice(0, cut + 1);
    if (path.endsWith(".html")) return path.replace(/[^/]+$/, "");
    return path.endsWith("/") ? path : path.replace(/\/[^/]*$/, "/");
  }

  function go(path, params) {
    history.pushState({}, "", href(path, params));
    render();
  }

  const BASE = detectBase();

  function currentRoute() {
    const stored = sessionStorage.getItem("atlas-redirect");
    if (stored) {
      sessionStorage.removeItem("atlas-redirect");
      const url = new URL(stored, location.origin);
      history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
    let path = location.pathname;
    if (path.startsWith(BASE)) path = path.slice(BASE.length);
    path = path.replace(/^\/+|\/+$/g, "");
    const params = new URLSearchParams(location.search);
    if (location.hash.startsWith("#/")) {
      const hash = location.hash.slice(2);
      const [hpath, hquery] = hash.split("?");
      path = hpath.replace(/^\/+|\/+$/g, "");
      if (hquery) new URLSearchParams(hquery).forEach((v, k) => params.set(k, v));
    }
    const parts = path.split("/").filter(Boolean);
    return { parts, params };
  }

  function href(path, params) {
    const q = params && [...params].length ? "?" + params.toString() : "";
    return BASE + path.replace(/^\//, "") + q;
  }

  function readFilters(params) {
    const f = {};
    FILTER_KEYS.forEach((k) => {
      f[k] = params.get(k) || "";
    });
    return f;
  }

  function writeFilters(filters) {
    const params = new URLSearchParams();
    FILTER_KEYS.forEach((k) => {
      if (filters[k]) params.set(k, filters[k]);
    });
    if (state.openSlug) params.set("dataset", state.openSlug);
    if (state.compare.length) params.set("compare", state.compare.join(","));
    history.replaceState({}, "", href("", params));
  }

  function matches(dataset, filters) {
    if (filters.q) {
      const q = filters.q.toLowerCase();
      if (!dataset.searchText.includes(q)) return false;
    }
    const has = (arr, value) => !value || (arr || []).includes(value);
    if (!has(dataset.modalities, filters.modality)) return false;
    if (!has(dataset.clinicalAreas, filters.area)) return false;
    if (!has(dataset.annotations, filters.annotation)) return false;
    if (filters.license && dataset.licenseFamily !== filters.license) return false;
    if (filters.access && dataset.access !== filters.access) return false;
    if (filters.country === "unknown") {
      if (!dataset.countryUnknown) return false;
    } else if (filters.country) {
      if (!dataset.countries.some((c) => c.iso === filters.country || c.name === filters.country)) return false;
    }
    if (filters.year && String(dataset.year || "") !== filters.year) return false;
    if (filters.size && dataset.sizeBucket !== filters.size) return false;
    if (!has(dataset.repository, filters.repository)) return false;
    if (!has(dataset.formats, filters.format)) return false;
    return true;
  }

  function applyFilters(filters) {
    state.filtered = state.catalogue.datasets.filter((d) => matches(d, filters));
    return state.filtered;
  }

  function uniqueSorted(values) {
    return [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)));
  }

  function countryStats(datasets, metric) {
    const map = new Map();
    datasets.forEach((d) => {
      d.countries.forEach((c) => {
        const cur = map.get(c.id) || { country: c, datasets: 0, images: 0, unknownImages: 0 };
        cur.datasets += 1;
        if (d.imageCount == null) cur.unknownImages += 1;
        else if (d.imageUnit === "images" || d.imageUnit === "baseline images") cur.images += d.imageCount;
        map.set(c.id, cur);
      });
    });
    return map;
  }

  function globalTotals(datasets) {
    const countries = new Set();
    let images = 0;
    let known = 0;
    datasets.forEach((d) => {
      d.countries.forEach((c) => countries.add(c.iso));
      if (d.imageCount != null && (d.imageUnit === "images" || d.imageUnit === "baseline images")) {
        images += d.imageCount;
        known += 1;
      } else if (d.imageCount != null) {
        known += 1;
      }
    });
    return {
      datasets: datasets.length,
      countries: countries.size,
      images,
      knownCounts: known,
      unknownCountry: datasets.filter((d) => d.countryUnknown).length,
    };
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function optionList(values, selected, blank) {
    return (
      `<option value="">${blank}</option>` +
      values.map((v) => `<option value="${escapeHtml(v)}" ${v === selected ? "selected" : ""}>${escapeHtml(v)}</option>`).join("")
    );
  }

  function setNav(page) {
    document.querySelectorAll("nav a").forEach((a) => {
      a.setAttribute("aria-current", a.dataset.link === page ? "page" : "false");
    });
  }

  function renderFilters(filters) {
    const ds = state.catalogue.datasets;
    const countries = uniqueSorted(ds.flatMap((d) => d.countries.map((c) => c.iso + " — " + c.name)));
    const mobile = window.matchMedia("(max-width: 900px)").matches;
    const filtersOpen = !mobile || FILTER_KEYS.some((k) => filters[k]);
    return `
      <aside class="panel filters" aria-label="Filters">
        <h2>Filters</h2>
        <details class="filter-box" ${filtersOpen ? "open" : ""}>
        <summary>Filters</summary>
        <label for="q">Search</label>
        <input id="q" type="search" value="${escapeHtml(filters.q)}" placeholder="Name, DOI, notes…">
        <label for="modality">Imaging modality</label>
        <select id="modality">${optionList(uniqueSorted(ds.flatMap((d) => d.modalities)), filters.modality, "All modalities")}</select>
        <label for="area">Clinical area</label>
        <select id="area">${optionList(uniqueSorted(ds.flatMap((d) => d.clinicalAreas)), filters.area, "All areas")}</select>
        <label for="annotation">Annotation type</label>
        <select id="annotation">${optionList(uniqueSorted(ds.flatMap((d) => d.annotations)), filters.annotation, "All annotations")}</select>
        <label for="license">Licence</label>
        <select id="license">${optionList(uniqueSorted(ds.map((d) => d.licenseFamily)), filters.license, "All licences")}</select>
        <label for="access">Access</label>
        <select id="access">${optionList(uniqueSorted(ds.map((d) => d.access)), filters.access, "All access types")}</select>
        <label for="country">Country</label>
        <select id="country">
          <option value="">All countries</option>
          <option value="unknown" ${filters.country === "unknown" ? "selected" : ""}>Unknown country</option>
          ${countries
            .map((c) => {
              const iso = c.split(" — ")[0];
              return `<option value="${iso}" ${filters.country === iso ? "selected" : ""}>${escapeHtml(c)}</option>`;
            })
            .join("")}
        </select>
        <label for="year">Year</label>
        <select id="year">${optionList(uniqueSorted(ds.map((d) => d.year && String(d.year))).sort(), filters.year, "All years")}</select>
        <label for="size">Dataset size</label>
        <select id="size">${optionList(["Under 100", "100–499", "500–999", "1,000–4,999", "5,000–9,999", "10,000 or more", "Unknown size"], filters.size, "All sizes")}</select>
        <label for="repository">Repository</label>
        <select id="repository">${optionList(uniqueSorted(ds.flatMap((d) => d.repository)), filters.repository, "All repositories")}</select>
        <label for="format">File format</label>
        <select id="format">${optionList(uniqueSorted(ds.flatMap((d) => d.formats)), filters.format, "All formats")}</select>
        <p><button class="btn" type="button" id="clear-filters">Clear filters</button></p>
        </details>
      </aside>`;
  }

  function bindFilters() {
    const filters = readFilters(currentRoute().params);
    FILTER_KEYS.forEach((k) => {
      const el = document.getElementById(k);
      if (!el) return;
      el.addEventListener("input", () => {
        filters[k] = el.value;
        writeFilters(filters);
        render();
      });
      el.addEventListener("change", () => {
        filters[k] = el.value;
        writeFilters(filters);
        render();
      });
    });
    const clear = document.getElementById("clear-filters");
    if (clear) {
      clear.addEventListener("click", () => {
        history.replaceState({}, "", href(""));
        render();
      });
    }
  }

  function viridis(t) {
    const stops = [
      [253, 231, 37],
      [94, 201, 98],
      [33, 145, 140],
      [59, 82, 139],
      [68, 1, 84],
    ];
    const x = Math.max(0, Math.min(1, t)) * (stops.length - 1);
    const i = Math.floor(x);
    const f = x - i;
    const a = stops[i];
    const b = stops[Math.min(stops.length - 1, i + 1)];
    const rgb = a.map((v, idx) => Math.round(v + (b[idx] - v) * f));
    return `rgb(${rgb.join(",")})`;
  }

  async function drawMap(datasets) {
    const svg = d3.select("#map");
    if (svg.empty()) return;
    const width = 900;
    const height = 460;
    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();
    const world = await d3.json(BASE + "atlas/data/countries-50m.json");
    const countries = topojson.feature(world, world.objects.countries);
    const projection = d3.geoNaturalEarth1().fitSize([width, height], countries);
    const path = d3.geoPath(projection);
    const stats = countryStats(datasets, state.mapMetric);
    const values = [...stats.values()].map((s) => (state.mapMetric === "images" ? s.images : s.datasets));
    const max = Math.max(1, ...values);
    svg
      .append("g")
      .selectAll("path")
      .data(countries.features)
      .join("path")
      .attr("d", path)
      .attr("fill", (d) => {
        const id = String(d.id).padStart(3, "0");
        const s = stats.get(id) || stats.get(String(d.id));
        if (!s) return "#eef2f4";
        const v = state.mapMetric === "images" ? s.images : s.datasets;
        return viridis(v / max);
      })
      .attr("stroke", "#3b528b")
      .attr("stroke-width", 0.4)
      .style("cursor", "pointer")
      .on("click", (_, d) => {
        const id = String(d.id).padStart(3, "0");
        const s = stats.get(id) || stats.get(String(Number(d.id)));
        if (!s) return;
          const filters = readFilters(currentRoute().params);
        filters.country = s.country.iso;
        writeFilters(filters);
        render();
      })
      .append("title")
      .text((d) => {
        const id = String(d.id).padStart(3, "0");
        const s = stats.get(id) || stats.get(String(Number(d.id)));
        const name = (d.properties && d.properties.name) || "Country";
        if (!s) return name + ": no datasets in the current view";
        return `${s.country.name}: ${s.datasets} datasets, ${s.images} recorded images`;
      });

    // Dots keep small countries selectable.
    stats.forEach((s) => {
      const feature = countries.features.find((f) => String(f.id).padStart(3, "0") === s.country.id || String(f.id) === String(Number(s.country.id)));
      if (!feature) return;
      const c = path.centroid(feature);
      if (!c || Number.isNaN(c[0])) return;
      svg
        .append("circle")
        .attr("cx", c[0])
        .attr("cy", c[1])
        .attr("r", 3.2)
        .attr("fill", "#fde725")
        .attr("stroke", "#1b0c41")
        .attr("stroke-width", 0.8)
        .style("cursor", "pointer")
        .on("click", () => {
          const filters = readFilters(currentRoute().params);
        filters.country = s.country.iso;
        writeFilters(filters);
        render();
        })
        .append("title")
        .text(s.country.name);
    });
  }

  function renderBars(title, pairs) {
    const max = Math.max(1, ...pairs.map((p) => p[1]));
    return `<section class="panel"><h2>${escapeHtml(title)}</h2>${pairs
      .map(
        ([label, n]) => `<div class="bar-row"><span>${escapeHtml(label)}</span><div class="bar"><span style="width:${(n / max) * 100}%"></span></div><span>${n}</span></div>`
      )
      .join("")}</section>`;
  }

  function countBy(datasets, getter) {
    const map = new Map();
    datasets.forEach((d) => {
      const vals = getter(d);
      (Array.isArray(vals) ? vals : [vals]).forEach((v) => {
        if (!v) return;
        map.set(v, (map.get(v) || 0) + 1);
      });
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
  }

  function datasetCard(d, compact) {
    const countries = d.countryUnknown ? "Unknown country" : d.countries.map((c) => c.name).join(", ");
    const count = d.imageCount == null ? "Image count unknown" : `${d.imageCount.toLocaleString()} ${d.imageUnit}`;
    return `<article class="result-card">
      <h3><button class="linkish" type="button" data-open="${escapeHtml(d.slug)}">${escapeHtml(d.name)}</button></h3>
      <div class="meta">
        <span>${escapeHtml(countries)}</span>
        <span>${d.year || "Year unknown"}</span>
        <span>${escapeHtml(d.modalities.join(", ") || "Modality unknown")}</span>
        <span>${escapeHtml(count)}</span>
        ${d.study2024 ? '<span class="badge">2024 study</span>' : ""}
      </div>
      ${compact ? "" : `<p>${escapeHtml((d.purpose || "").slice(0, 220))}</p>`}
      <p><button class="btn" type="button" data-compare="${escapeHtml(d.slug)}">${state.compare.includes(d.slug) ? "Selected for comparison" : "Add to comparison"}</button></p>
    </article>`;
  }

  function bindCompareButtons() {
    document.querySelectorAll("[data-compare]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-compare");
        if (state.compare.includes(slug)) state.compare = state.compare.filter((s) => s !== slug);
        else if (state.compare.length < 4) state.compare.push(slug);
        writeFilters(readFilters(currentRoute().params));
        render();
      });
    });
  }

  function renderHome() {
    setNav("home");
    const filters = readFilters(currentRoute().params);
    const filtered = applyFilters(filters);
    const totals = globalTotals(filtered);
    const stats = countryStats(filtered);
    const countryRows = [...stats.values()].sort((a, b) => b.datasets - a.datasets || a.country.name.localeCompare(b.country.name));
    const unknown = filtered.filter((d) => d.countryUnknown);
    const completeness = filtered.length
      ? Math.round((filtered.reduce((s, d) => s + d.completeness.ratio, 0) / filtered.length) * 100)
      : 0;

    document.getElementById("status").textContent = "";
    document.getElementById("app").innerHTML = `
      <section class="hero">
        <h1>Dental imaging datasets for AI</h1>
        <p class="site-domain">dentaldatasets.online</p>
        <div class="citation">
          <p class="cite-kicker">Online version of</p>
          <p class="cite-title">Publicly Available Dental Image Datasets for Artificial Intelligence</p>
          <p>S E Uribe, J Issa, F Sohrabniya, F Schwendicke et al.</p>
          <p>J Dent Res. 2024 Dec;103(13):1365-1374. Epub 2024 Oct 18.</p>
          <p>PMID: <a href="https://pubmed.ncbi.nlm.nih.gov/39422586/">39422586</a> · PMCID: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11633071/">PMC11633071</a> · DOI: <a href="https://doi.org/10.1177/00220345241272052">10.1177/00220345241272052</a></p>
        </div>
        <p class="contact-line">Contact: <a href="https://www.sergiouri.be/">sergiouri.be</a> · <button class="btn" type="button" id="reveal-email">Show email</button></p>
        <div class="stats">
          <div class="stat"><b>${totals.datasets}</b><span>Datasets in this view</span></div>
          <div class="stat"><b>${totals.countries}</b><span>Countries with a mapped dataset</span></div>
          <div class="stat"><b>${totals.images.toLocaleString()}</b><span title="Sum of recorded image counts. Frames, patches, teeth, and cases are not included in this total.">images</span></div>
          <div class="stat"><b>${totals.knownCounts}</b><span title="Datasets that record a numeric count, including frames, patches, teeth, or cases.">Datasets</span></div>
        </div>
      </section>
      <div class="layout">
        ${renderFilters(filters)}
        <div>
          <section class="panel">
            <div class="toolbar">
              <h2>World map</h2>
              <div class="map-toggle" role="group" aria-label="Map metric">
                <button class="btn" type="button" id="metric-datasets" aria-pressed="${state.mapMetric === "datasets"}">Datasets</button>
                <button class="btn" type="button" id="metric-images" aria-pressed="${state.mapMetric === "images"}">Images</button>
              </div>
            </div>
            <svg id="map" role="img" aria-label="World map of dental AI datasets"></svg>
            <div class="legend"><span>Fewer</span><i class="swatch" style="background:#fde725"></i><i class="swatch" style="background:#5ec962"></i><i class="swatch" style="background:#21918c"></i><i class="swatch" style="background:#3b528b"></i><i class="swatch" style="background:#440154"></i><span>More</span></div>
            <p class="note">A multi-country dataset appears in every listed country. Global totals count that dataset once. Image totals add the dataset count in full to each listed country, so country image sums can exceed the global total. Datasets without a numeric count still colour the dataset map and add nothing to the image map.</p>
            <h3>Countries in this view</h3>
            <div class="country-list">
              ${countryRows.map((s) => `<button type="button" data-country="${s.country.iso}">${escapeHtml(s.country.name)} · ${s.datasets}</button>`).join("") || "<p>No mapped countries in this view.</p>"}
            </div>
            <h3>Unknown country</h3>
            <div class="unknown-list">
              ${unknown.map((d) => `<div><button class="linkish" type="button" data-open="${escapeHtml(d.slug)}">${escapeHtml(d.name)}</button></div>`).join("") || "<p>None in this view.</p>"}
            </div>
          </section>
          <div class="charts">
            ${renderBars("Modality coverage", countBy(filtered, (d) => d.modalities).slice(0, 8))}
            ${renderBars("Year", countBy(filtered, (d) => (d.year ? String(d.year) : "Unknown year")))}
            ${renderBars("Licence family", countBy(filtered, (d) => d.licenseFamily))}
            ${renderBars("Metadata completeness", [["Mean completeness", completeness], ["Datasets missing an image count", filtered.filter((d) => d.imageCount == null).length], ["Datasets missing a country", unknown.length]])}
          </div>
          <section class="section" id="results-anchor">
            <div class="toolbar">
              <h2>Datasets</h2>
              <button class="btn btn-primary" type="button" id="show-compare">Compare selected (${state.compare.length})</button>
            </div>
            <div class="results">${filtered.map((d) => datasetCard(d)).join("") || "<p>No datasets match these filters.</p>"}</div>
          </section>
          <section class="panel" id="compare">
            <h2>Compare</h2>
            ${compareMarkup()}
          </section>
          <section class="panel" id="methods">
            <h2>Methods</h2>
            <p>The 2024 study searched journals, preprints, repositories, and imaging challenges for publicly available dental image collections, and kept datasets with more than 50 images. It then recorded where the images came from, how large the collections were, and how completely the metadata and annotations were described. This catalogue continues to be updated as further public datasets are added. More detail is in the <a href="https://doi.org/10.1177/00220345241272052">original publication</a>.</p>
            <p class="download-row">
              <button class="btn" type="button" id="dl-csv">Download CSV</button>
              <button class="btn" type="button" id="dl-json">Download JSON</button>
              <a href="${BASE}AI_Dental_Datasets_List.md">Source Markdown</a>
            </p>
          </section>
          <section class="panel" id="cite">
            <h2>Cite</h2>
            <p>Uribe, S.E., Issa, J., Sohrabniya, F. &amp; Schwendicke, F., 2026. Publicly Available Dental Image Datasets for Artificial Intelligence. https://github.com/sergiouribe/dental_datasets_itu</p>
            <p>Uribe SE, Issa J, Sohrabniya F, et al. Publicly Available Dental Image Datasets for Artificial Intelligence. Journal of Dental Research. 2024;103(13):1365-1374. doi:10.1177/00220345241272052</p>
            <details>
              <summary>BibTeX</summary>
              <pre>@article{Uribe2026,
  title={Publicly Available Dental Image Datasets for Artificial Intelligence},
  author={Sergio E. Uribe, Julien Issa, Fatemeh Sohrabniya and Falk Schwendicke},
  year={2026},
  url={https://github.com/sergiouribe/dental_datasets_itu}
}

@article{doi:10.1177/00220345241272052,
  author = {S.E. Uribe and J. Issa and F. Sohrabniya and A. Denny and N.N. Kim and A.F. Dayo and A. Chaurasia and A. Sofi-Mahmudi and M. Büttner and F. Schwendicke},
  title = {Publicly Available Dental Image Datasets for Artificial Intelligence},
  journal = {Journal of Dental Research},
  volume = {103},
  number = {13},
  pages = {1365-1374},
  year = {2024},
  doi = {10.1177/00220345241272052},
  url = {https://doi.org/10.1177/00220345241272052}
}</pre>
            </details>
            <p>The catalogue is part of the ITU/WHO Global Initiative Oral Health review of public dental imaging datasets. Protocol: <a href="https://osf.io/mf897/">https://osf.io/mf897/</a>.</p>
          </section>
        </div>
      </div>
      ${detailDialog()}`;
    bindFilters();
    bindCompareButtons();
    bindEmail();
    document.getElementById("metric-datasets").onclick = () => {
      state.mapMetric = "datasets";
      render();
    };
    document.getElementById("metric-images").onclick = () => {
      state.mapMetric = "images";
      render();
    };
    document.querySelectorAll("[data-country]").forEach((btn) => {
      btn.onclick = () => {
        const filters = readFilters(currentRoute().params);
        filters.country = btn.getAttribute("data-country");
        writeFilters(filters);
        render();
        document.getElementById("results-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });
    bindDownloads();
    bindOpenButtons();
    const compareBtn = document.getElementById("show-compare");
    if (compareBtn) compareBtn.onclick = () => document.getElementById("compare")?.scrollIntoView({ behavior: "smooth" });
    drawMap(filtered);
    if (state.scrollTo) {
      document.getElementById(state.scrollTo)?.scrollIntoView({ behavior: "smooth", block: "start" });
      state.scrollTo = "";
    }
  }

  function field(label, value) {
    const text = Array.isArray(value) ? value.join(", ") : value;
    return `<div><dt>${escapeHtml(label)}</dt><dd>${text ? escapeHtml(text) : "Unknown"}</dd></div>`;
  }

  function renderDataset(slug) {
    setNav("home");
    const d = state.catalogue.datasets.find((x) => x.slug === slug);
    const app = document.getElementById("app");
    document.getElementById("status").textContent = "";
    if (!d) {
      app.innerHTML = `<p class="error">No dataset matches this address.</p><p><a href="${href("")}">Back to the atlas</a></p>`;
      return;
    }
    app.innerHTML = `
      <p><a href="${href("")}">← Atlas</a></p>
      <article class="panel">
        <h1>${escapeHtml(d.name)}</h1>
        ${d.study2024 ? '<p><span class="badge">Included in the 2024 Journal of Dental Research study</span></p>' : ""}
        <p class="lede">${escapeHtml(d.purpose || "Purpose not recorded.")}</p>
        <p>
          ${d.url ? `<a class="btn btn-primary" href="${escapeHtml(d.url)}" rel="noopener">Dataset source</a>` : ""}
          ${d.publicationUrl ? `<a class="btn" href="${escapeHtml(d.publicationUrl)}" rel="noopener">Publication</a>` : ""}
          <button class="btn" type="button" data-compare="${escapeHtml(d.slug)}">Add to comparison</button>
        </p>
        <dl class="card-grid">
          ${field("Also recorded as", [d.tableName, d.listName].filter((x, i, a) => x && a.indexOf(x) === i).join(" · "))}
          ${field("Year", d.yearText || d.year)}
          ${field("Country, as recorded", d.countryOriginal)}
          ${field("Mapped countries", d.countryUnknown ? "Unknown" : d.countries.map((c) => c.name).join(", "))}
          ${field("Repository", d.repository)}
          ${field("Database, as recorded", d.databaseOriginal)}
          ${field("DOI", d.dois)}
          ${field("Imaging modality, as recorded", d.modalityOriginal)}
          ${field("Modality filters", d.modalities)}
          ${field("Clinical areas", d.clinicalAreas)}
          ${field("Annotation, as recorded", d.annotationOriginal)}
          ${field("Annotation filters", d.annotations)}
          ${field("Licence, as recorded", d.licenseOriginal)}
          ${field("Licence family", d.licenseFamily)}
          ${field("Access", d.access)}
          ${field("Restrictions noted", d.licenseRestrictions)}
          ${field("Images and resolutions, as recorded", d.imagesOriginal)}
          ${field("Numeric count used", d.imageCount == null ? "Unknown" : `${d.imageCount} ${d.imageUnit}`)}
          ${field("Counting note", d.imageCountNote)}
          ${field("File formats", d.formatsOriginal)}
          ${field("Annotators", d.annotators)}
          ${field("Source of acquisition", d.source)}
          ${field("Equipment", d.equipment)}
          ${field("Example files", d.examples)}
        </dl>
        ${d.notes ? `<h2>Notes</h2><pre style="white-space:pre-wrap;font:inherit">${escapeHtml(d.notes)}</pre>` : ""}
      </article>`;
    bindCompareButtons();
  }

  function renderCountry(iso) {
    setNav("home");
    const filters = readFilters(currentRoute().params);
    const filtered = applyFilters(filters).filter((d) => d.countries.some((c) => c.iso === iso));
    const name = (filtered[0] && filtered[0].countries.find((c) => c.iso === iso).name) || iso;
    document.getElementById("status").textContent = "";
    document.getElementById("app").innerHTML = `
      <p><a href="${href("", currentRoute().params)}">← Atlas</a></p>
      <h1>${escapeHtml(name)}</h1>
      <p class="lede">${filtered.length} datasets in the current filter view. A multi-country dataset is listed here in full.</p>
      <div class="results">${filtered.map((d) => datasetCard(d)).join("") || "<p>No datasets for this country in the current view.</p>"}</div>`;
    bindCompareButtons();
  }

  function renderCompare() {
    setNav("compare");
    const params = currentRoute().params;
    const ids = (params.get("ids") || state.compare.join(",")).split(",").filter(Boolean);
    state.compare = ids.slice(0, 4);
    const rows = state.compare.map((id) => state.catalogue.datasets.find((d) => d.slug === id)).filter(Boolean);
    const fields = [
      ["Year", (d) => d.yearText || d.year],
      ["Country", (d) => d.countryOriginal],
      ["Modality", (d) => d.modalityOriginal],
      ["Clinical areas", (d) => d.clinicalAreas.join(", ")],
      ["Annotation", (d) => d.annotationOriginal],
      ["Licence", (d) => d.licenseOriginal],
      ["Access", (d) => d.access],
      ["Count used", (d) => (d.imageCount == null ? "Unknown" : d.imageCount + " " + d.imageUnit)],
      ["Repository", (d) => d.repository.join(", ")],
    ];
    document.getElementById("status").textContent = "";
    document.getElementById("app").innerHTML = `
      <h1>Compare datasets</h1>
      <p class="lede">Choose up to four datasets from the atlas, then open this page. The address is shareable.</p>
      ${
        rows.length
          ? `<table class="compare-table"><thead><tr><th>Field</th>${rows.map((d) => `<th><a href="${href("dataset/" + d.slug)}">${escapeHtml(d.name)}</a></th>`).join("")}</tr></thead><tbody>
            ${fields.map(([label, fn]) => `<tr><th>${label}</th>${rows.map((d) => `<td>${escapeHtml(fn(d) || "Unknown")}</td>`).join("")}</tr>`).join("")}
          </tbody></table>`
          : "<p>No datasets selected yet.</p>"
      }`;
  }

  function renderMethods() {
    setNav("methods");
    document.getElementById("status").textContent = "";
    document.getElementById("app").innerHTML = `
      <h1>Methods and sources</h1>
      <p class="lede">This atlas is a reading of <code>AI_Dental_Datasets_List.md</code>. Maintainers edit that file. The site parses it when a page loads, so a new Markdown entry appears without a separate data build.</p>
      <div class="panel">
        <h2>Provenance</h2>
        <p>The catalogue began with the ITU/WHO Global Initiative Oral Health review and the 2024 Journal of Dental Research study by Uribe and colleagues. Later rows were added to the same Markdown file. The published paper is cited and linked; its wording is not reproduced here.</p>
        <h2>Reconciliation</h2>
        <p>The file has a TABLE section and a LIST section. Rows are matched by URL, DOI, and name. Duplicate COLLECT rows are merged. Entries found in only one section are kept. Original wording stays on each dataset card.</p>
        <h2>Normalization</h2>
        <p>Filter labels group equivalent phrases, for example orthopantomogram and panoramic radiograph. A dataset may carry several modalities, areas, annotations, repositories, or formats. Clinical areas are derived from the recorded purpose and annotations. Where a 2024-study dataset clearly matches an area used in that paper, that area is included.</p>
        <h2>Counting</h2>
        <p>A numeric count is taken only when the Markdown records one. Original images are preferred to augmented images. Alternate file versions of the same images are not added together. When a record separates a training set from an external validation set, the training count is used and the validation count is not added. Frames, patches, teeth, and cases keep their recorded unit. If the text gives only a resolution, the count stays unknown. The 2024 paper’s image totals are not copied in to fill gaps.</p>
        <h2>Countries and images</h2>
        <p>Each dataset is shown under every country named in the record. Global totals count the dataset once. On the image map, the dataset’s count is added in full to each listed country, because the Markdown does not split images by country. Datasets with unknown country are listed separately and are not drawn on the map.</p>
        <h2>Licences</h2>
        <p>An article licence is not treated as the dataset licence. If the record adds a non-commercial agreement, application step, or similar restriction, the dataset is not shown as unrestricted CC BY.</p>
        <h2>Map</h2>
        <p>Country shapes come from Natural Earth. The borders do not express an opinion on the legal status of any territory. Small countries can also be opened from the country list.</p>
      </div>`;
  }

  function renderDownloads() {
    setNav("downloads");
    const csv = Parser.toCsv(state.catalogue.datasets);
    const json = JSON.stringify(state.catalogue.datasets, null, 2);
    document.getElementById("status").textContent = "";
    document.getElementById("app").innerHTML = `
      <h1>Downloads</h1>
      <p class="lede">These files are generated from the current Markdown catalogue in your browser.</p>
      <p>
        <button class="btn btn-primary" id="dl-csv" type="button">Download CSV</button>
        <button class="btn btn-teal" id="dl-json" type="button">Download JSON</button>
        <a class="btn" href="${BASE}AI_Dental_Datasets_List.md">Source Markdown</a>
      </p>
      <p><a href="https://github.com/sergiouribe/dental_datasets_itu/issues/new?title=Suggest%20a%20dataset">Suggest a dataset</a> ·
      <a href="https://github.com/sergiouribe/dental_datasets_itu/issues/new?title=Report%20an%20error">Report an error</a></p>`;
    const save = (name, text, type) => {
      const blob = new Blob([text], { type });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
    };
    document.getElementById("dl-csv").onclick = () => save("dental-ai-datasets.csv", csv, "text/csv");
    document.getElementById("dl-json").onclick = () => save("dental-ai-datasets.json", json, "application/json");
  }

  function renderCite() {
    setNav("cite");
    document.getElementById("status").textContent = "";
    document.getElementById("app").innerHTML = `
      <h1>Cite this atlas</h1>
      <div class="panel">
        <h2>Repository</h2>
        <p>Uribe, S.E., Issa, J., Sohrabniya, F. &amp; Schwendicke, F., 2026. Publicly Available Dental Image Datasets for Artificial Intelligence. https://github.com/sergiouribe/dental_datasets_itu</p>
        <pre>@article{Uribe2026,
  title={Publicly Available Dental Image Datasets for Artificial Intelligence},
  author={Sergio E. Uribe, Julien Issa, Fatemeh Sohrabniya and Falk Schwendicke},
  year={2026},
  url={https://github.com/sergiouribe/dental_datasets_itu}
}</pre>
        <h2>Published paper</h2>
        <p>Uribe SE, Issa J, Sohrabniya F, et al. Publicly Available Dental Image Datasets for Artificial Intelligence. Journal of Dental Research. 2024;103(13):1365-1374. doi:10.1177/00220345241272052</p>
        <p><a href="https://doi.org/10.1177/00220345241272052">https://doi.org/10.1177/00220345241272052</a></p>
        <pre>@article{doi:10.1177/00220345241272052,
  author = {S.E. Uribe and J. Issa and F. Sohrabniya and A. Denny and N.N. Kim and A.F. Dayo and A. Chaurasia and A. Sofi-Mahmudi and M. Büttner and F. Schwendicke},
  title = {Publicly Available Dental Image Datasets for Artificial Intelligence},
  journal = {Journal of Dental Research},
  volume = {103},
  number = {13},
  pages = {1365-1374},
  year = {2024},
  doi = {10.1177/00220345241272052},
  url = {https://doi.org/10.1177/00220345241272052}
}</pre>
        <p>The catalogue is part of the ITU/WHO Global Initiative Oral Health review of public dental imaging datasets. Protocol: <a href="https://osf.io/mf897/">https://osf.io/mf897/</a>.</p>
      </div>`;
  }

  function absorbLegacyRoute() {
    const route = currentRoute();
    const page = route.parts[0] || "";
    if (!page || page === "index.html") {
      state.openSlug = route.params.get("dataset") || state.openSlug;
      const compare = route.params.get("compare");
      if (compare) state.compare = compare.split(",").filter(Boolean).slice(0, 4);
      return;
    }
    const params = route.params;
    if (page === "dataset" && route.parts[1]) state.openSlug = route.parts[1];
    if (page === "country" && route.parts[1]) params.set("country", route.parts[1].toUpperCase());
    if (page === "compare" && params.get("ids")) state.compare = params.get("ids").split(",").filter(Boolean).slice(0, 4);
    if (page === "methods" || page === "downloads") state.scrollTo = "methods";
    if (page === "cite") state.scrollTo = "cite";
    if (page === "compare") state.scrollTo = "compare";
    const clean = new URLSearchParams();
    FILTER_KEYS.forEach((k) => {
      if (params.get(k)) clean.set(k, params.get(k));
    });
    if (state.openSlug) clean.set("dataset", state.openSlug);
    if (state.compare.length) clean.set("compare", state.compare.join(","));
    history.replaceState({}, "", href("", clean));
  }

  function compareMarkup() {
    const rows = state.compare.map((id) => state.catalogue.datasets.find((d) => d.slug === id)).filter(Boolean);
    if (!rows.length) return "<p>Select up to four datasets to compare them here.</p>";
    const fields = [
      ["Year", (d) => d.yearText || d.year],
      ["Country", (d) => d.countryOriginal],
      ["Modality", (d) => d.modalityOriginal],
      ["Clinical areas", (d) => d.clinicalAreas.join(", ")],
      ["Annotation", (d) => d.annotationOriginal],
      ["Licence", (d) => d.licenseOriginal],
      ["Access", (d) => d.access],
      ["Count used", (d) => (d.imageCount == null ? "Unknown" : d.imageCount + " " + d.imageUnit)],
      ["Repository", (d) => d.repository.join(", ")],
    ];
    return `<table class="compare-table"><thead><tr><th>Field</th>${rows
      .map((d) => `<th><button class="linkish" type="button" data-open="${escapeHtml(d.slug)}">${escapeHtml(d.name)}</button></th>`)
      .join("")}</tr></thead><tbody>${fields
      .map(([label, fn]) => `<tr><th>${label}</th>${rows.map((d) => `<td>${escapeHtml(fn(d) || "Unknown")}</td>`).join("")}</tr>`)
      .join("")}</tbody></table>`;
  }

  function detailDialog() {
    if (!state.openSlug) return "";
    const d = state.catalogue.datasets.find((x) => x.slug === state.openSlug);
    if (!d) return `<div class="dialog-backdrop" id="detail-dialog"><div class="panel dialog"><p>No dataset matches this address.</p><button class="btn" type="button" id="close-detail">Close</button></div></div>`;
    return `<div class="dialog-backdrop" id="detail-dialog">
      <article class="panel dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <p><button class="btn" type="button" id="close-detail">Close</button></p>
        <h2 id="detail-title">${escapeHtml(d.name)}</h2>
        ${d.study2024 ? '<p><span class="badge">Included in the 2024 Journal of Dental Research study</span></p>' : ""}
        <p>${escapeHtml(d.purpose || "Purpose not recorded.")}</p>
        <p>
          ${d.url ? `<a class="btn btn-primary" href="${escapeHtml(d.url)}" rel="noopener">Dataset source</a>` : ""}
          ${d.publicationUrl ? `<a class="btn" href="${escapeHtml(d.publicationUrl)}" rel="noopener">Publication</a>` : ""}
          <button class="btn" type="button" data-compare="${escapeHtml(d.slug)}">Add to comparison</button>
        </p>
        <dl class="card-grid">
          ${field("Also recorded as", [d.tableName, d.listName].filter((x, i, a) => x && a.indexOf(x) === i).join(" · "))}
          ${field("Year", d.yearText || d.year)}
          ${field("Country, as recorded", d.countryOriginal)}
          ${field("Mapped countries", d.countryUnknown ? "Unknown" : d.countries.map((c) => c.name).join(", "))}
          ${field("Repository", d.repository)}
          ${field("Database, as recorded", d.databaseOriginal)}
          ${field("DOI", d.dois)}
          ${field("Imaging modality, as recorded", d.modalityOriginal)}
          ${field("Modality filters", d.modalities)}
          ${field("Clinical areas", d.clinicalAreas)}
          ${field("Annotation, as recorded", d.annotationOriginal)}
          ${field("Annotation filters", d.annotations)}
          ${field("Licence, as recorded", d.licenseOriginal)}
          ${field("Licence family", d.licenseFamily)}
          ${field("Access", d.access)}
          ${field("Restrictions noted", d.licenseRestrictions)}
          ${field("Images and resolutions, as recorded", d.imagesOriginal)}
          ${field("Numeric count used", d.imageCount == null ? "Unknown" : `${d.imageCount} ${d.imageUnit}`)}
          ${field("Counting note", d.imageCountNote)}
          ${field("File formats", d.formatsOriginal)}
          ${field("Annotators", d.annotators)}
          ${field("Source of acquisition", d.source)}
          ${field("Equipment", d.equipment)}
          ${field("Example files", d.examples)}
        </dl>
        ${d.notes ? `<h3>Notes</h3><pre style="white-space:pre-wrap;font:inherit">${escapeHtml(d.notes)}</pre>` : ""}
      </article>
    </div>`;
  }

  function bindOpenButtons() {
    document.querySelectorAll("[data-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.openSlug = btn.getAttribute("data-open");
        writeFilters(readFilters(currentRoute().params));
        render();
      });
    });
    const close = document.getElementById("close-detail");
    const backdrop = document.getElementById("detail-dialog");
    const shut = () => {
      state.openSlug = "";
      writeFilters(readFilters(currentRoute().params));
      render();
    };
    if (close) close.onclick = shut;
    if (backdrop) backdrop.addEventListener("click", (e) => { if (e.target === backdrop) shut(); });
  }

  function bindDownloads() {
    const save = (name, text, type) => {
      const blob = new Blob([text], { type });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
    };
    const csv = document.getElementById("dl-csv");
    const json = document.getElementById("dl-json");
    if (csv) csv.onclick = () => save("dental-ai-datasets.csv", Parser.toCsv(state.catalogue.datasets), "text/csv");
    if (json) json.onclick = () => save("dental-ai-datasets.json", JSON.stringify(state.catalogue.datasets, null, 2), "application/json");
  }

  function render() {
    if (!state.catalogue) return;
    absorbLegacyRoute();
    renderHome();
  }

  function contactAddress() {
    const user = String.fromCharCode(115, 101, 114, 103, 105, 111) + "." + String.fromCharCode(117, 114, 105, 98, 101);
    const host = String.fromCharCode(114, 115, 117) + "." + String.fromCharCode(108, 118);
    return user + "@" + host;
  }

  function bindEmail() {
    const btn = document.getElementById("reveal-email");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const addr = contactAddress();
      const link = document.createElement("a");
      link.href = "mailto:" + addr;
      link.textContent = addr;
      btn.replaceWith(link);
    });
  }

  window.addEventListener("popstate", render);
  document.body.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || a.target === "_blank" || a.protocol === "mailto:" || a.origin !== location.origin) return;
    const url = new URL(a.href);
    if (!url.pathname.startsWith(BASE) && url.pathname !== BASE.slice(0, -1)) return;
    if (/\.(md|csv|json|png|jpg)$/i.test(url.pathname)) return;
    if (url.pathname.replace(/\/+$/, "") === BASE.replace(/\/+$/, "") || url.pathname === BASE) return;
    e.preventDefault();
    history.pushState({}, "", BASE + url.search);
    render();
  });

  fetch(BASE + "AI_Dental_Datasets_List.md")
    .then((r) => {
      if (!r.ok) throw new Error("Could not load AI_Dental_Datasets_List.md");
      return r.text();
    })
    .then((text) => {
      state.catalogue = Parser.parseCatalogue(text);
      render();
    })
    .catch((err) => {
      document.getElementById("status").innerHTML = `<span class="error">${escapeHtml(err.message)}</span>`;
    });
})();

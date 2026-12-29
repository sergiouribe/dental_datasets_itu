/* ISO 3166-1 numeric IDs used by Natural Earth / world-atlas, plus name aliases. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DentalAtlasCountries = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const COUNTRIES = [
    { id: "004", iso: "AFG", name: "Afghanistan" },
    { id: "008", iso: "ALB", name: "Albania" },
    { id: "012", iso: "DZA", name: "Algeria" },
    { id: "024", iso: "AGO", name: "Angola" },
    { id: "032", iso: "ARG", name: "Argentina" },
    { id: "036", iso: "AUS", name: "Australia" },
    { id: "040", iso: "AUT", name: "Austria" },
    { id: "050", iso: "BGD", name: "Bangladesh" },
    { id: "056", iso: "BEL", name: "Belgium" },
    { id: "068", iso: "BOL", name: "Bolivia" },
    { id: "076", iso: "BRA", name: "Brazil" },
    { id: "100", iso: "BGR", name: "Bulgaria" },
    { id: "104", iso: "MMR", name: "Myanmar" },
    { id: "116", iso: "KHM", name: "Cambodia" },
    { id: "120", iso: "CMR", name: "Cameroon" },
    { id: "124", iso: "CAN", name: "Canada" },
    { id: "144", iso: "LKA", name: "Sri Lanka" },
    { id: "152", iso: "CHL", name: "Chile" },
    { id: "156", iso: "CHN", name: "China" },
    { id: "158", iso: "TWN", name: "Taiwan" },
    { id: "170", iso: "COL", name: "Colombia" },
    { id: "191", iso: "HRV", name: "Croatia" },
    { id: "192", iso: "CUB", name: "Cuba" },
    { id: "196", iso: "CYP", name: "Cyprus" },
    { id: "203", iso: "CZE", name: "Czech Republic" },
    { id: "208", iso: "DNK", name: "Denmark" },
    { id: "218", iso: "ECU", name: "Ecuador" },
    { id: "818", iso: "EGY", name: "Egypt" },
    { id: "231", iso: "ETH", name: "Ethiopia" },
    { id: "233", iso: "EST", name: "Estonia" },
    { id: "246", iso: "FIN", name: "Finland" },
    { id: "250", iso: "FRA", name: "France" },
    { id: "276", iso: "DEU", name: "Germany" },
    { id: "288", iso: "GHA", name: "Ghana" },
    { id: "300", iso: "GRC", name: "Greece" },
    { id: "320", iso: "GTM", name: "Guatemala" },
    { id: "344", iso: "HKG", name: "Hong Kong" },
    { id: "348", iso: "HUN", name: "Hungary" },
    { id: "356", iso: "IND", name: "India" },
    { id: "360", iso: "IDN", name: "Indonesia" },
    { id: "364", iso: "IRN", name: "Iran" },
    { id: "368", iso: "IRQ", name: "Iraq" },
    { id: "372", iso: "IRL", name: "Ireland" },
    { id: "376", iso: "ISR", name: "Israel" },
    { id: "380", iso: "ITA", name: "Italy" },
    { id: "384", iso: "CIV", name: "Côte d'Ivoire" },
    { id: "388", iso: "JAM", name: "Jamaica" },
    { id: "392", iso: "JPN", name: "Japan" },
    { id: "400", iso: "JOR", name: "Jordan" },
    { id: "398", iso: "KAZ", name: "Kazakhstan" },
    { id: "404", iso: "KEN", name: "Kenya" },
    { id: "410", iso: "KOR", name: "South Korea" },
    { id: "414", iso: "KWT", name: "Kuwait" },
    { id: "422", iso: "LBN", name: "Lebanon" },
    { id: "458", iso: "MYS", name: "Malaysia" },
    { id: "484", iso: "MEX", name: "Mexico" },
    { id: "504", iso: "MAR", name: "Morocco" },
    { id: "528", iso: "NLD", name: "Netherlands" },
    { id: "554", iso: "NZL", name: "New Zealand" },
    { id: "566", iso: "NGA", name: "Nigeria" },
    { id: "578", iso: "NOR", name: "Norway" },
    { id: "586", iso: "PAK", name: "Pakistan" },
    { id: "604", iso: "PER", name: "Peru" },
    { id: "608", iso: "PHL", name: "Philippines" },
    { id: "616", iso: "POL", name: "Poland" },
    { id: "620", iso: "PRT", name: "Portugal" },
    { id: "630", iso: "PRI", name: "Puerto Rico" },
    { id: "634", iso: "QAT", name: "Qatar" },
    { id: "642", iso: "ROU", name: "Romania" },
    { id: "643", iso: "RUS", name: "Russia" },
    { id: "682", iso: "SAU", name: "Saudi Arabia" },
    { id: "688", iso: "SRB", name: "Serbia" },
    { id: "702", iso: "SGP", name: "Singapore" },
    { id: "703", iso: "SVK", name: "Slovakia" },
    { id: "704", iso: "VNM", name: "Vietnam" },
    { id: "705", iso: "SVN", name: "Slovenia" },
    { id: "710", iso: "ZAF", name: "South Africa" },
    { id: "724", iso: "ESP", name: "Spain" },
    { id: "752", iso: "SWE", name: "Sweden" },
    { id: "756", iso: "CHE", name: "Switzerland" },
    { id: "760", iso: "SYR", name: "Syria" },
    { id: "764", iso: "THA", name: "Thailand" },
    { id: "788", iso: "TUN", name: "Tunisia" },
    { id: "792", iso: "TUR", name: "Türkiye" },
    { id: "800", iso: "UGA", name: "Uganda" },
    { id: "804", iso: "UKR", name: "Ukraine" },
    { id: "784", iso: "ARE", name: "United Arab Emirates" },
    { id: "826", iso: "GBR", name: "United Kingdom" },
    { id: "834", iso: "TZA", name: "Tanzania" },
    { id: "840", iso: "USA", name: "United States" },
    { id: "858", iso: "URY", name: "Uruguay" },
    { id: "860", iso: "UZB", name: "Uzbekistan" },
    { id: "862", iso: "VEN", name: "Venezuela" },
    { id: "600", iso: "PRY", name: "Paraguay" },
    { id: "076", iso: "BRA", name: "Brazil" },
  ];

  const ALIASES = {
    usa: "United States",
    us: "United States",
    "united states of america": "United States",
    "u.s.a.": "United States",
    "u.s.": "United States",
    uk: "United Kingdom",
    "great britain": "United Kingdom",
    korea: "South Korea",
    "republic of korea": "South Korea",
    "south korea": "South Korea",
    "korea, republic of": "South Korea",
    turkey: "Türkiye",
    turkiye: "Türkiye",
    türkiye: "Türkiye",
    uae: "United Arab Emirates",
    "u.a.e.": "United Arab Emirates",
    "viet nam": "Vietnam",
    russia: "Russia",
    "russian federation": "Russia",
    iran: "Iran",
    "islamic republic of iran": "Iran",
    czechia: "Czech Republic",
    "czech republic": "Czech Republic",
    holland: "Netherlands",
    "the netherlands": "Netherlands",
    taiwan: "Taiwan",
    "republic of china": "Taiwan",
    "hong kong": "Hong Kong",
  };

  const byName = new Map();
  const byId = new Map();
  for (const c of COUNTRIES) {
    byName.set(c.name.toLowerCase(), c);
    byId.set(c.id, c);
    byId.set(String(Number(c.id)), c);
  }

  function canonicalCountry(raw) {
    if (!raw) return null;
    let s = String(raw).replace(/[*_`]/g, "").trim();
    if (!s) return null;
    s = s.replace(/\s*\([^)]*\)\s*/g, " ").replace(/[.;]+$/g, "").replace(/\s+/g, " ").trim();
    const lower = s.toLowerCase();
    if (["n/a", "na", "unknown", "not described", "not specified", "none", "-"].includes(lower)) {
      return null;
    }
    if (ALIASES[lower]) s = ALIASES[lower];
    const hit = byName.get(s.toLowerCase());
    if (hit) return hit;
    // City or region suffix, e.g. "Iran (Zanjan)" already stripped; "Iran, Zanjan"
    const first = s.split(",")[0].trim();
    const alias = ALIASES[first.toLowerCase()] || first;
    return byName.get(alias.toLowerCase()) || null;
  }

  function parseCountries(raw) {
    if (!raw) return { countries: [], unknown: true, original: raw || "" };
    const original = String(raw).replace(/[*_`]/g, "").trim();
    const lower = original.toLowerCase();
    if (!original || ["n/a", "na", "unknown", "not described", "not specified"].includes(lower)) {
      return { countries: [], unknown: true, original };
    }
    const parts = original
      .split(/;|\/| and |,/i)
      .map((p) => p.trim())
      .filter(Boolean);
    const countries = [];
    const unresolved = [];
    for (const part of parts) {
      const c = canonicalCountry(part);
      if (c) {
        if (!countries.some((x) => x.id === c.id)) countries.push(c);
      } else if (!/authors|upstream|undocumented|zanjan/i.test(part)) {
        unresolved.push(part);
      } else {
        const nested = canonicalCountry(part.replace(/authors|upstream sources undocumented/gi, ""));
        if (nested && !countries.some((x) => x.id === nested.id)) countries.push(nested);
        else unresolved.push(part);
      }
    }
    return {
      countries,
      unknown: countries.length === 0,
      original,
      unresolved,
    };
  }

  return { COUNTRIES, canonicalCountry, parseCountries, byId };
});

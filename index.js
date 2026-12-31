// The same pure function runs in Node and the integrated Bloom dashboard.
(function () {
  "use strict";
  const metadata = {
    id: "05",
    name: "Stock Screening",
    title: "Stock screen",
    repository: "bloom-stock-screening",
    dependencies: ["01", "03"],
    inputs: ["quotes", "statements", "companies", "sector", "minRevenue"],
    description:
      "Filter the company directory by sector and minimum quarterly revenue in ₹ crore. Only companies with a quote and a statement are counted.",
  };
  function requireValue(ok, message) {
    if (!ok) throw new TypeError(message);
  }
  function rows(value, label) {
    requireValue(
      Array.isArray(value) &&
        value.every((x) => x && typeof x === "object" && !Array.isArray(x)),
      label + " must be an array of records",
    );
    return value;
  }
  function number(x, label, min = -Infinity) {
    requireValue(Number.isFinite(x) && x >= min, "Invalid " + label);
    return x;
  }
  function at(x) {
    const ms = Date.parse(x);
    requireValue(
      typeof x === "string" &&
        /(Z|[+-]\d\d:\d\d)$/.test(x) &&
        Number.isFinite(ms),
      "Use timestamps with a timezone",
    );
    return ms;
  }
  function day(x) {
    return new Date(at(x) + 19800000).toISOString().slice(0, 10);
  }
  function closes(quotes) {
    const byEntity = new Map();
    for (const r of rows(quotes, "quotes")) {
      requireValue(
        typeof r.entity === "string" && r.entity.length,
        "Missing quote identifier",
      );
      number(r.price, "price", Number.MIN_VALUE);
      const d = day(r.at);
      if (!byEntity.has(r.entity)) byEntity.set(r.entity, new Map());
      const series = byEntity.get(r.entity),
        prior = series.get(d);
      if (!prior || at(prior.at) < at(r.at)) series.set(d, r);
    }
    return new Map(
      [...byEntity].map(([id, s]) => [
        id,
        [...s.values()].sort((a, b) => at(a.at) - at(b.at)),
      ]),
    );
  }
  function reports(statements, id, cutoff) {
    const periods = new Map();
    for (const r of rows(statements, "statements")) {
      if (r.entity !== id || at(r.at) > at(cutoff)) continue;
      requireValue(
        /^\d{4}-Q[1-4]$/.test(r.period),
        "Expected a YYYY-Qn period",
      );
      const old = periods.get(r.period);
      if (!old || at(old.at) < at(r.at)) periods.set(r.period, r);
    }
    return [...periods.values()].sort((a, b) =>
      b.period.localeCompare(a.period),
    );
  }

  function run(data) {
    requireValue(
      data && typeof data === "object" && !Array.isArray(data),
      "Expected an input object",
    );
    const all = closes(data.quotes),
      records = [],
      companies = rows(data.companies, "companies"),
      min = number(data.minRevenue ?? 0, "minimum revenue", 0);
    for (const c of companies) {
      const q = all.get(c.id)?.at(-1);
      if (!q || (data.sector && c.sector !== data.sector)) continue;
      const s = reports(data.statements, c.id, q.at)[0];
      if (!s || number(s.revenue, "revenue") < min) continue;
      const profit = number(s.profit, "profit");
      records.push({
        company: c.name,
        sector: c.sector,
        period: s.period,
        revenueCr: s.revenue,
        marginPct: s.revenue ? (100 * profit) / s.revenue : null,
        price: q.price,
        date: day(q.at),
      });
    }
    return {
      summary: {
        companies: companies.length,
        matches: records.length,
        minimumCr: min,
      },
      records,
    };
  }

  const api = Object.freeze({ ...metadata, run });
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.BloomModules ??= {})[metadata.id] = api;
})();

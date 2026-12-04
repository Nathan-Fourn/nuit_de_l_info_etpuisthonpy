// Construit public/assets/data/products.json à partir des JSON officiels Decathlon
// (data-source/decathlon/chaussettes.json et velo.json, ~370 Ko) et de nos enrichissements.
// On ne garde que ce que la page affiche : le fichier servi pèse quelques Ko.
//
// Usage : node scripts/build-products.mjs
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "data-source/decathlon";
const OUT = "public/assets/data/products.json";
const read = (f) => JSON.parse(readFileSync(`${SRC}/${f}`, "utf8"));

const stripHtml = (s = "") => s.replace(/<[^>]+>/g, " ").replace(/\s+\n/g, "\n").replace(/[ \t]+/g, " ").trim();
const round = (n, d = 2) => Math.round(Number(n) * 10 ** d) / 10 ** d;

/** "Garantie à vie pour le cadre…" → ["à vie pour le cadre", …] */
function parseGuarantee(raw) {
    const [years, ...rest] = String(raw).split("\n");
    return { years: Number(years), details: rest.join(" ").trim() };
}

/** Lignes "XS : 154 - 165 cm" du texte « Choisir la taille ». */
function parseSizeChart(text) {
    const chart = [];
    for (const m of text.matchAll(/(XXL|XL|XS|S|M|L)\s*:\s*(\d+)\s*-\s*(\d+)\s*cm/g)) {
        chart.push({ size: m[1], min: Number(m[2]), max: Number(m[3]) });
    }
    return chart;
}

/** Valeurs par taille dans un texte : "XS - 400 mm", "M/L - 440 mm", "XS : 10,50 Kg". */
function parsePerSize(text, unit) {
    const out = {};
    const re = new RegExp(`((?:XXL|XL|XS|S|M|L)(?:/(?:XXL|XL|XS|S|M|L))*)\\s*[-:]\\s*([\\d,.]+)\\s*${unit}`, "gi");
    for (const m of text.matchAll(re)) {
        for (const size of m[1].split("/")) out[size] = Number(m[2].replace(",", "."));
    }
    return out;
}

function base(src) {
    return {
        brand: src.brandLabel,
        name: src.webLabel,
        catchline: stripHtml(src.catchline),
        designedFor: stripHtml(src.designedFor),
        rating: { score: src.reviews.notation, count: src.reviews.count },
        weight: src.communicationWeight,
        guarantee: parseGuarantee(src.guarantee),
        labTests: stripHtml(src.labTests),
        maintenance: stripHtml(src.maintenanceAdv),
        storage: stripHtml(src.storageAdv ?? ""),
        usageRestriction: src.usageRestriction ?? null,
        benefits: src.productBenefits.map((b) => ({ label: b.productBenefitLabel, value: b.productBenefitValue })),
        features: src.functionalities.map((f) => ({ title: f.functionalityTitle, text: stripHtml(f.functionalityValue) })),
        traits: src.structurationValues
            .filter((s) => !/non concerné/i.test(s.structurationValueLabel))
            .map((s) => ({ type: s.structurationTypeLabel, value: s.structurationValueLabel.trim() })),
        sports: src.sports.map((s) => s.sportLabel),
        care: src.careSymbols.map((c) => c.careSymbolLabel),
        climate: src.climateImpactKgCO2e
            ? Object.fromEntries(Object.entries(src.climateImpactKgCO2e).map(([k, v]) => [k, round(v, 3)]))
            : null,
        models: src.models.map((m) => ({
            id: m.modelId,
            label: m.webLabel,
            color: m.colors[0]?.colorLabel,
            hex: m.colors[0]?.colorHexa,
            composition: m.composition,
            images: (m.medias?.images?.product ?? []).map((i) => i.url),
            sizes: m.skus.map((s) => ({ size: s.size, price: s.price, available: s.availability !== false }))
        }))
    };
}

const extra = read("enrichissements.json");

const socksSrc = read("chaussettes.json");
const socks = { ...base(socksSrc), ...extra.chaussettes };

const bikeSrc = read("velo.json");
const bike = { ...base(bikeSrc), ...extra.velo };
const feature = (word) => bike.features.find((f) => f.title.includes(word))?.text ?? "";
bike.sizeChart = parseSizeChart(feature("TAILLE"));
bike.perSize = {
    "largeur du cintre (mm)": parsePerSize(feature("PILOTAGE").split("potence")[0], "mm"),
    "longueur de potence (mm)": parsePerSize(feature("PILOTAGE").split(/potence selon/i)[1] ?? "", "mm"),
    "longueur de manivelle (mm)": parsePerSize(feature("TRANSMISSION"), "mm"),
    "hauteur de tige de selle (mm)": parsePerSize(feature("POSITION"), "mm"),
    "poids (kg)": parsePerSize(feature("POIDS"), "Kg")
};
bike.tyrePressure = { min: 2.5, max: 3.5, unit: "bar" }; // texte officiel « PNEUS HUTCHINSON TOUAREG »
bike.maxLoadKg = 110;
bike.inTheBox = feature("PETITES CHOSES")
    .split("\n")
    .filter((l) => l.trim().startsWith("-"))
    .map((l) => l.replace(/^-\s*/, "").trim());

const products = [socks, bike];
writeFileSync(OUT, JSON.stringify(products, null, 2) + "\n");
console.log(`${OUT} : ${products.length} produits, ${Math.round(JSON.stringify(products).length / 1024)} Ko`);

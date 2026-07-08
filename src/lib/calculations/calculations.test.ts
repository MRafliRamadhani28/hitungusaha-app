import { describe, it, expect } from "vitest";
import { computeHpp, compositionPercentages } from "./hpp";
import {
  computePricing,
  rawSellingPrice,
  psychologicalPrice,
  actualMargin,
  actualMarkup,
} from "./pricing";
import { computeBep, profitAtVolume } from "./bep";
import { computeAnalysis } from "./analysis";
import { computeWhatIf } from "./whatif";
import {
  convert,
  costPerUsageUnit,
  materialCostPerBatch,
  isConvertible,
} from "../conversions";
import { toRupiah, parseRupiah, formatRupiah, pctToBp, bpToPct } from "../money";

// ---------------------------------------------------------------------------
// money
// ---------------------------------------------------------------------------
describe("money", () => {
  it("membulatkan ke Rupiah utuh (round half up)", () => {
    expect(toRupiah(1500.4)).toBe(1500);
    expect(toRupiah(1500.5)).toBe(1501);
    expect(toRupiah(-0.5)).toBe(0); // -0.5 -> -0 -> 0 (Math.round quirk handled)
  });

  it("mengembalikan 0 untuk nilai tak hingga/NaN", () => {
    expect(toRupiah(Infinity)).toBe(0);
    expect(toRupiah(NaN)).toBe(0);
  });

  it("parseRupiah membuang non-digit", () => {
    expect(parseRupiah("Rp 1.500.000")).toBe(1500000);
    expect(parseRupiah("")).toBe(0);
    expect(parseRupiah("abc")).toBe(0);
  });

  it("formatRupiah memakai pemisah ribuan Indonesia", () => {
    expect(formatRupiah(1500000)).toBe("Rp 1.500.000");
    expect(formatRupiah(-1500)).toBe("-Rp 1.500");
  });

  it("konversi persen <-> basis points", () => {
    expect(pctToBp(25)).toBe(2500);
    expect(bpToPct(2500)).toBe(25);
    expect(pctToBp(33.33)).toBe(3333);
  });
});

// ---------------------------------------------------------------------------
// conversions
// ---------------------------------------------------------------------------
describe("conversions", () => {
  it("kg <-> gram", () => {
    expect(convert(1, "kg", "gram")).toBe(1000);
    expect(convert(500, "gram", "kg")).toBe(0.5);
  });

  it("liter <-> ml", () => {
    expect(convert(2, "liter", "ml")).toBe(2000);
  });

  it("lusin <-> pcs", () => {
    expect(convert(1, "lusin", "pcs")).toBe(12);
    expect(convert(24, "pcs", "lusin")).toBe(2);
  });

  it("hanya satuan sedimensi yang convertible", () => {
    expect(isConvertible("kg", "gram")).toBe(true);
    expect(isConvertible("kg", "liter")).toBe(false);
    expect(isConvertible("pcs", "lusin")).toBe(true);
  });

  it("melempar saat konversi lintas dimensi", () => {
    expect(() => convert(1, "kg", "liter")).toThrow();
  });

  it("costPerUsageUnit: beli kiloan, pakai gram", () => {
    // benang Rp 90.000/kg -> Rp 90/gram
    expect(costPerUsageUnit(90000, 1, "kg", "gram")).toBe(90);
  });

  it("costPerUsageUnit: jumlah beli nol -> 0 (hindari bagi nol)", () => {
    expect(costPerUsageUnit(90000, 0, "kg", "gram")).toBe(0);
  });

  it("costPerUsageUnit: satuan tak sedimensi dianggap 1:1", () => {
    // beli 5 "gulung" seharga 90.000, pakai dalam "meter" -> 18.000/meter
    expect(costPerUsageUnit(90000, 5, "gulung", "meter")).toBe(18000);
  });

  it("materialCostPerBatch menghitung pemakaian", () => {
    // beli 1kg Rp 90.000 -> 90/gram, pakai 200 gram -> 18.000
    expect(
      materialCostPerBatch({
        hargaBeli: 90000,
        jumlahBeli: 1,
        satuanBeli: "kg",
        jumlahPakai: 200,
        satuanPakai: "gram",
      }),
    ).toBe(18000);
  });

  it("materialCostPerBatch: pemakaian negatif diklamp ke 0", () => {
    expect(
      materialCostPerBatch({
        hargaBeli: 90000,
        jumlahBeli: 1,
        satuanBeli: "kg",
        jumlahPakai: -5,
        satuanPakai: "gram",
      }),
    ).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// HPP
// ---------------------------------------------------------------------------
describe("computeHpp", () => {
  const base = {
    materials: [{ costPerBatch: 180000 }, { costPerBatch: 60000 }],
    labor: [{ costPerBatch: 150000 }],
    overhead: [{ costPerBatch: 15000 }, { costPerBatch: 15000 }],
    batchSize: 10,
  };

  it("menghitung HPP batch & unit", () => {
    const r = computeHpp(base);
    expect(r.totalBahan).toBe(240000);
    expect(r.totalTenaga).toBe(150000);
    expect(r.totalOverhead).toBe(30000);
    expect(r.hppBatch).toBe(420000);
    expect(r.hppUnit).toBe(42000);
  });

  it("batch 0 unit diperlakukan sebagai 1 (hindari bagi nol)", () => {
    const r = computeHpp({ ...base, batchSize: 0 });
    expect(r.batchSize).toBe(1);
    expect(r.hppUnit).toBe(420000);
    expect(Number.isFinite(r.hppUnit)).toBe(true);
  });

  it("membulatkan HPP unit ke Rupiah utuh", () => {
    // 100000 / 3 = 33333.33 -> 33333
    const r = computeHpp({
      materials: [{ costPerBatch: 100000 }],
      labor: [],
      overhead: [],
      batchSize: 3,
    });
    expect(r.hppUnit).toBe(33333);
  });

  it("komposisi persen berjumlah 100", () => {
    const r = computeHpp(base);
    const p = compositionPercentages(r);
    expect(Math.round(p.bahan + p.tenaga + p.overhead)).toBe(100);
  });

  it("komposisi HPP batch nol -> semua 0", () => {
    const r = computeHpp({ materials: [], labor: [], overhead: [], batchSize: 5 });
    expect(compositionPercentages(r)).toEqual({ bahan: 0, tenaga: 0, overhead: 0 });
  });
});

// ---------------------------------------------------------------------------
// pricing
// ---------------------------------------------------------------------------
describe("pricing", () => {
  it("markup: harga = HPP × (1 + markup)", () => {
    expect(rawSellingPrice({ hppUnit: 10000, mode: "MARKUP", value: 0.4 })).toBe(14000);
  });

  it("margin: harga = HPP ÷ (1 − margin)", () => {
    expect(rawSellingPrice({ hppUnit: 12000, mode: "MARGIN", value: 0.4 })).toBe(20000);
  });

  it("margin dibatasi 90% (hindari penyebut nol)", () => {
    const r = rawSellingPrice({ hppUnit: 10000, mode: "MARGIN", value: 0.99 });
    expect(Number.isFinite(r)).toBe(true);
    // 10000 / (1 - 0.9) = 100000
    expect(r).toBe(100000);
  });

  it("harga psikologis berakhiran 900", () => {
    expect(psychologicalPrice(12500)).toBe(12900);
    expect(psychologicalPrice(12000)).toBe(12900); // 12000 -> r1000=12000 -> 11900<12000 -> 12900
  });

  it("computePricing menghasilkan semua opsi", () => {
    const p = computePricing({ hppUnit: 12000, mode: "MARGIN", value: 0.4 });
    expect(p.rawPrice).toBe(20000);
    expect(p.round500).toBe(20000);
    expect(p.round1000).toBe(20000);
    expect(p.psychological).toBe(20900);
    expect(p.profitPerUnit(20900)).toBe(8900);
  });

  it("margin & markup aktual dari harga final", () => {
    expect(actualMargin(20000, 12000)).toBeCloseTo(0.4, 5);
    expect(actualMarkup(14000, 10000)).toBeCloseTo(0.4, 5);
  });

  it("margin aktual harga nol -> 0 (bukan NaN)", () => {
    expect(actualMargin(0, 10000)).toBe(0);
    expect(actualMarkup(10000, 0)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// BEP
// ---------------------------------------------------------------------------
describe("computeBep", () => {
  it("BEP unit & rupiah saat viable", () => {
    const r = computeBep({
      sellingPrice: 20000,
      variableCostPerUnit: 12000,
      fixedCostMonthly: 900000,
    });
    expect(r.viable).toBe(true);
    if (r.viable) {
      expect(r.contributionMargin).toBe(8000);
      expect(r.bepUnit).toBeCloseTo(112.5, 5);
      expect(r.bepUnitCeil).toBe(113);
      // fixed / (1 - vc/price) = 900000 / (1 - 0.6) = 2.250.000
      expect(r.bepRupiah).toBe(2250000);
    }
  });

  it("margin kontribusi <= 0 -> tidak viable, tanpa Infinity/NaN", () => {
    const r = computeBep({
      sellingPrice: 10000,
      variableCostPerUnit: 12000,
      fixedCostMonthly: 900000,
    });
    expect(r.viable).toBe(false);
    if (!r.viable) {
      expect(r.contributionMargin).toBe(-2000);
      expect(r.reason).toMatch(/balik modal/i);
    }
  });

  it("margin kontribusi tepat 0 -> tidak viable", () => {
    const r = computeBep({
      sellingPrice: 12000,
      variableCostPerUnit: 12000,
      fixedCostMonthly: 500000,
    });
    expect(r.viable).toBe(false);
  });

  it("harga jual 0 -> tidak viable (bukan pembagian nol)", () => {
    const r = computeBep({
      sellingPrice: 0,
      variableCostPerUnit: 0,
      fixedCostMonthly: 500000,
    });
    expect(r.viable).toBe(false);
  });

  it("profitAtVolume: rugi di bawah BEP, untung di atas", () => {
    const input = {
      sellingPrice: 20000,
      variableCostPerUnit: 12000,
      fixedCostMonthly: 900000,
    };
    expect(profitAtVolume(input, 50)).toBe(50 * 8000 - 900000); // -500000
    expect(profitAtVolume(input, 200)).toBe(200 * 8000 - 900000); // 700000
  });
});

// ---------------------------------------------------------------------------
// analysis
// ---------------------------------------------------------------------------
describe("computeAnalysis", () => {
  const input = {
    sellingPrice: 20000,
    hppUnit: 12000,
    fixedCostMonthly: 900000,
    targetVolumeMonthly: 60,
    totalInvestment: 1500000,
  };

  it("menghitung metrik kelayakan", () => {
    const r = computeAnalysis(input);
    expect(r.contributionMargin).toBe(8000);
    expect(r.grossMarginPct).toBeCloseTo(0.4, 5);
    expect(r.revenueMonthly).toBe(1200000);
    expect(r.totalCostMonthly).toBe(60 * 12000 + 900000); // 1620000
    expect(r.netProfitMonthly).toBe(1200000 - 1620000); // -420000
    expect(r.rcRatio).toBeCloseTo(1200000 / 1620000, 5);
  });

  it("payback null saat laba <= 0", () => {
    const r = computeAnalysis(input);
    expect(r.netProfitMonthly).toBeLessThan(0);
    expect(r.paybackMonths).toBeNull();
  });

  it("payback & ROI saat laba positif", () => {
    const r = computeAnalysis({ ...input, targetVolumeMonthly: 200 });
    // laba = 200*8000 - 900000 = 700000
    expect(r.netProfitMonthly).toBe(700000);
    expect(r.paybackMonths).toBeCloseTo(1500000 / 700000, 5);
    expect(r.roiMonthly).toBeCloseTo(700000 / 1500000, 5);
  });

  it("ROI null saat investasi 0 (bukan Infinity)", () => {
    const r = computeAnalysis({ ...input, totalInvestment: 0, targetVolumeMonthly: 200 });
    expect(r.roiMonthly).toBeNull();
  });

  it("volume 0 -> pendapatan 0, R/C 0, tidak NaN", () => {
    const r = computeAnalysis({ ...input, targetVolumeMonthly: 0 });
    expect(r.revenueMonthly).toBe(0);
    expect(r.rcRatio).toBeCloseTo(0, 5);
    expect(Number.isNaN(r.netMarginPct)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// what-if
// ---------------------------------------------------------------------------
describe("computeWhatIf", () => {
  const base = {
    materialCostPerUnit: 24000,
    otherCostPerUnit: 18000,
    sellingPrice: 70000,
    baseVolumeMonthly: 60,
    fixedCostMonthly: 900000,
    deltaMaterial: 0,
    deltaVolume: 0,
  };

  it("baseline sama dengan data asli", () => {
    const r = computeWhatIf(base);
    expect(r.hppUnit).toBe(42000);
    expect(r.contributionMargin).toBe(28000);
    expect(r.volume).toBe(60);
  });

  it("kenaikan harga bahan hanya menaikkan porsi bahan", () => {
    const r = computeWhatIf({ ...base, deltaMaterial: 0.5 }); // +50%
    // bahan 24000*1.5 = 36000 + 18000 = 54000
    expect(r.hppUnit).toBe(54000);
    expect(r.contributionMargin).toBe(16000);
  });

  it("perubahan volume mempengaruhi laba, bukan HPP", () => {
    const r = computeWhatIf({ ...base, deltaVolume: -0.5 }); // -50%
    expect(r.volume).toBe(30);
    expect(r.hppUnit).toBe(42000);
    expect(r.netProfitMonthly).toBe(30 * 28000 - 900000);
  });

  it("skenario merugikan -> BEP null (tak tercapai)", () => {
    const r = computeWhatIf({ ...base, deltaMaterial: 2 }); // bahan +200%
    // bahan 72000 + 18000 = 90000 > harga 70000 -> contrib negatif
    expect(r.contributionMargin).toBeLessThan(0);
    expect(r.bepUnitCeil).toBeNull();
  });
});

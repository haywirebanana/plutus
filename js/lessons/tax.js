// 2026 Canadian tax numbers (CRA and Alberta, checked Dec 2026). Estimates only.
export const FED = [[58523, 0.14], [117045, 0.205], [181440, 0.26], [258482, 0.29], [Infinity, 0.33]];
export const AB = [[61200, 0.08], [154259, 0.10], [185111, 0.12], [246813, 0.13], [370220, 0.14], [Infinity, 0.15]];
export const FED_BPA = 16452, AB_BPA = 22769;
export const CPP = { rate: 0.0595, ympe: 74600, exempt: 3500, cpp2: 0.04, yampe: 85000 };
export const EI = { rate: 0.0163, max: 68900 };
export const LIMITS = { tfsa: 7000, rrspMax: 33810, rrspPct: 0.18, fhsaYear: 8000, fhsaLife: 40000 };

export function bracketTax(x, br) {
  let tax = 0, lo = 0; const parts = [];
  for (const [hi, r] of br) { const slice = Math.max(0, Math.min(x, hi) - lo); parts.push({ lo, hi, r, slice, tax: slice * r }); tax += slice * r; lo = hi; if (x <= hi) break; }
  return { tax, parts };
}
export const marginal = (x, br) => br.find(([hi]) => x <= hi)[1];
export function cppEi(gross) {
  const cpp = Math.max(0, Math.min(gross, CPP.ympe) - CPP.exempt) * CPP.rate + Math.max(0, Math.min(gross, CPP.yampe) - CPP.ympe) * CPP.cpp2;
  const ei = Math.min(gross, EI.max) * EI.rate;
  return { cpp, ei };
}
// Employment income only, Alberta resident. deductions = RRSP/FHSA etc.
export function incomeTax(gross, deductions = 0) {
  const { cpp, ei } = cppEi(gross);
  const taxable = Math.max(0, gross - deductions);
  const fed = Math.max(0, bracketTax(taxable, FED).tax - 0.14 * (FED_BPA + cpp + ei + 1500));
  const ab = Math.max(0, bracketTax(taxable, AB).tax - 0.10 * (AB_BPA + cpp + ei));
  return { taxable, fed, ab, cpp, ei, total: fed + ab, take: gross - fed - ab - cpp - ei };
}

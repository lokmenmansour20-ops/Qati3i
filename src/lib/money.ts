export function dinarsToMillimes(input: string): bigint {
  const normalized = input.trim().replace(",", ".");
  if (!normalized) return BigInt(0);

  const [intPartRaw, fracPartRaw = ""] = normalized.split(".");
  const cleanInt = intPartRaw.replace(/\D/g, "") || "0";
  const cleanFrac = fracPartRaw.replace(/\D/g, "").padEnd(3, "0").slice(0, 3);

  return BigInt(cleanInt) * BigInt(1000) + BigInt(cleanFrac || "0");
}

export function millimesToDinarsFormatted(millimesStr: string): string {
  try {
    const val = BigInt(millimesStr || "0");
    const negative = val < BigInt(0);
    const absVal = negative ? -val : val;
    const dinars = absVal / BigInt(1000);
    const rem = (absVal % BigInt(1000)).toString().padStart(3, "0");
    return `${negative ? "-" : ""}${dinars.toString()}.${rem}`;
  } catch {
    return "0.000";
  }
}
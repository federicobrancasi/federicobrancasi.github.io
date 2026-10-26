/** The variation in the address, or `fallback` when the parameter is missing or out of range. */
export function readVariation(params: URLSearchParams, param: string, fallback: number, count = Infinity) {
  const raw = params.get(param);
  const value = raw === null ? NaN : Number(raw);
  return Number.isInteger(value) && value >= 0 && value <= count ? value : fallback;
}

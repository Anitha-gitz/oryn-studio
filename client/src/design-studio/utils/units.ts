import type { UnitSystem } from "../types/design.types";

const UNIT_FACTOR_FROM_FT: Record<UnitSystem, number> = {
  ft: 1,
  in: 12,
  m: 0.3048,
  cm: 30.48,
};

export const UNIT_LABELS: Record<UnitSystem, string> = {
  ft: "ft",
  in: "in",
  m: "m",
  cm: "cm",
};

export function fromFeet(feet: number, unit: UnitSystem): number {
  return feet * UNIT_FACTOR_FROM_FT[unit];
}

export function toFeet(value: number, unit: UnitSystem): number {
  return value / UNIT_FACTOR_FROM_FT[unit];
}

export function formatLength(feet: number, unit: UnitSystem): string {
  const val = fromFeet(feet, unit);
  const decimals = unit === "m" ? 2 : unit === "cm" ? 0 : 1;
  return `${Number(val.toFixed(decimals))} ${unit}`;
}

export function formatArea(sqFeet: number, unit: UnitSystem): string {
  if (unit === "m") {
    return `${(sqFeet * 0.092903).toFixed(2)} m²`;
  }
  if (unit === "cm") {
    return `${Math.round(sqFeet * 929.03).toLocaleString()} cm²`;
  }
  if (unit === "in") {
    return `${Math.round(sqFeet * 144).toLocaleString()} in²`;
  }
  return `${sqFeet.toFixed(1)} sq ft`;
}

export function snapValue(value: number, gridSize: number, enabled: boolean): number {
  if (!enabled || gridSize <= 0) return Number(value.toFixed(2));
  return Number((Math.round(value / gridSize) * gridSize).toFixed(2));
}

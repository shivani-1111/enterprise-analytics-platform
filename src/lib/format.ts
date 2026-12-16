import type { MetricFormat } from "@/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const currencyPrecise = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const integer = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compactNumber = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const formatCurrency = (value: number) => currency.format(value);
export const formatCurrencyPrecise = (value: number) => currencyPrecise.format(value);
export const formatCompactCurrency = (value: number) => compactCurrency.format(value);
export const formatNumber = (value: number) => integer.format(value);
export const formatCompactNumber = (value: number) => compactNumber.format(value);
export const formatPercent = (value: number, digits = 1) => `${value.toFixed(digits)}%`;

export function formatChange(pct: number, digits = 1): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  return `${sign}${Math.abs(pct).toFixed(digits)}%`;
}

export function formatMetric(value: number, format: MetricFormat): string {
  switch (format) {
    case "currency":
      return formatCurrency(value);
    case "percent":
      return formatPercent(value, 2);
    default:
      return formatNumber(value);
  }
}

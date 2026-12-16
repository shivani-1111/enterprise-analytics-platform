import Papa from "papaparse";
import { ORDER_STATUSES, type DateRange, type Order, type OrderStatus } from "@/types";
import { normalizeDateInput } from "@/lib/date";
import { getDatasetBounds } from "@/lib/analytics";

export const REQUIRED_COLUMNS = ["order_id", "date", "customer", "product", "category", "amount"] as const;
export const OPTIONAL_COLUMNS = ["quantity", "status"] as const;
type CanonicalColumn = (typeof REQUIRED_COLUMNS)[number] | (typeof OPTIONAL_COLUMNS)[number];

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_STORED_ERRORS = 100;

const HEADER_ALIASES: Record<string, CanonicalColumn> = {
  order_id: "order_id",
  orderid: "order_id",
  id: "order_id",
  order: "order_id",
  order_number: "order_id",
  order_no: "order_id",
  date: "date",
  order_date: "date",
  created_at: "date",
  purchase_date: "date",
  customer: "customer",
  customer_name: "customer",
  client: "customer",
  product: "product",
  product_name: "product",
  item: "product",
  category: "category",
  product_category: "category",
  amount: "amount",
  total: "amount",
  revenue: "amount",
  sales: "amount",
  order_total: "amount",
  quantity: "quantity",
  qty: "quantity",
  units: "quantity",
  status: "status",
  order_status: "status",
};

const STATUS_SYNONYMS: Record<string, OrderStatus> = {
  complete: "Completed",
  delivered: "Completed",
  paid: "Completed",
  fulfilled: "Completed",
  canceled: "Cancelled",
  refund: "Refunded",
  returned: "Refunded",
  in_transit: "Shipped",
};

export interface CsvRowError {
  row: number;
  message: string;
}

export interface CsvParseResult {
  fileName: string;
  totalRows: number;
  orders: Order[];
  errors: CsvRowError[];
  errorCount: number;
  detectedColumns: string[];
  ignoredColumns: string[];
  dateRange: DateRange | null;
}

export class CsvValidationError extends Error {
  constructor(
    message: string,
    readonly missingColumns: string[] = [],
  ) {
    super(message);
    this.name = "CsvValidationError";
  }
}

export function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[\s\-./]+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

/** Cheap pre-parse checks; returns an error message or null. */
export function validateCsvFile(file: { name: string; size: number; type: string }): string | null {
  const looksLikeCsv = file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";
  if (!looksLikeCsv) return "Unsupported file type. Please upload a .csv file.";
  if (file.size === 0) return "The file is empty.";
  if (file.size > MAX_FILE_BYTES) return "The file is larger than 10 MB.";
  return null;
}

function normalizeStatus(raw: string): OrderStatus | null {
  if (!raw) return "Completed";
  const lower = raw.trim().toLowerCase();
  const direct = ORDER_STATUSES.find((s) => s.toLowerCase() === lower);
  return direct ?? STATUS_SYNONYMS[lower.replace(/\s+/g, "_")] ?? null;
}

function parseAmount(raw: string): number | null {
  const n = Number(raw.replace(/[$€£,\s]/g, ""));
  return raw !== "" && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

/** Pure row validation — kept separate from PapaParse so it is unit-testable. */
export function processCsvRows(
  rows: ReadonlyArray<Record<string, string | undefined>>,
  fields: readonly string[],
  fileName: string,
): CsvParseResult {
  if (fields.length === 0) throw new CsvValidationError("The file has no header row or data.");

  const columnMap: Partial<Record<CanonicalColumn, string>> = {};
  const ignoredColumns: string[] = [];
  for (const field of fields) {
    const canonical = HEADER_ALIASES[field];
    if (canonical && !columnMap[canonical]) columnMap[canonical] = field;
    else ignoredColumns.push(field);
  }

  const missing = REQUIRED_COLUMNS.filter((c) => !columnMap[c]);
  if (missing.length > 0) {
    throw new CsvValidationError(`Missing required column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}`, missing);
  }
  if (rows.length === 0) throw new CsvValidationError("The file has a header row but no data rows.");

  const orders: Order[] = [];
  const errors: CsvRowError[] = [];
  let errorCount = 0;
  const seenIds = new Set<string>();

  rows.forEach((row, index) => {
    const get = (c: CanonicalColumn) => {
      const field = columnMap[c];
      return field ? (row[field] ?? "").trim() : "";
    };
    const rowNumber = index + 2; // +1 for header, +1 for 1-based rows
    const problems: string[] = [];

    const id = get("order_id");
    const date = normalizeDateInput(get("date"));
    const amount = parseAmount(get("amount"));
    const customer = get("customer");
    const product = get("product");
    const category = get("category");
    const quantityRaw = get("quantity");
    const quantity = quantityRaw ? Number.parseInt(quantityRaw, 10) : 1;
    const status = normalizeStatus(get("status"));

    if (!id) problems.push("missing order_id");
    else if (seenIds.has(id)) problems.push(`duplicate order_id "${id}"`);
    if (!date) problems.push(`invalid date "${get("date")}"`);
    if (amount === null) problems.push(`invalid amount "${get("amount")}"`);
    if (!customer) problems.push("missing customer");
    if (!product) problems.push("missing product");
    if (!category) problems.push("missing category");
    if (!Number.isInteger(quantity) || quantity <= 0) problems.push(`invalid quantity "${quantityRaw}"`);
    if (!status) problems.push(`unknown status "${get("status")}"`);

    if (problems.length > 0 || !date || amount === null || !status) {
      errorCount += 1;
      if (errors.length < MAX_STORED_ERRORS) errors.push({ row: rowNumber, message: problems.join("; ") });
      return;
    }

    seenIds.add(id);
    orders.push({ id, date, customer, product, category, quantity, amount, status });
  });

  if (orders.length === 0) {
    throw new CsvValidationError(
      `No valid rows found.${errors[0] ? ` First problem (row ${errors[0].row}): ${errors[0].message}.` : ""}`,
    );
  }

  return {
    fileName,
    totalRows: rows.length,
    orders,
    errors,
    errorCount,
    detectedColumns: Object.keys(columnMap),
    ignoredColumns,
    dateRange: getDatasetBounds(orders),
  };
}

export function parseCsvFile(file: File): Promise<CsvParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: normalizeHeader,
      complete: (results) => {
        try {
          resolve(processCsvRows(results.data, results.meta.fields ?? [], file.name));
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(new CsvValidationError(`Could not read the file: ${error.message}`)),
    });
  });
}

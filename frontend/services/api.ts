// ==========================================
// 1. DATA TYPES
// ==========================================

export type RiskLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "INSUFFICIENT";

export type Primitive = {
  name: string;
  description: string;
  severity: string;
};

export type Evidence = {
  text: string;
  reason: string;
};

export type Entities = {
  phone_numbers: string[];
  bank_accounts: string[];
  urls: string[];
  amounts: string[];
};

export type ContextResult = {
  case_id?: string;
  extracted_text?: string;
  risk_level: RiskLevel;
  summary: string;
  primitives: Primitive[];
  evidence: Evidence[];
  entities?: Entities;
};

// ==========================================
// 2. API CONFIGURATION
// ==========================================

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/$/, "");

const CONTEXT_ENDPOINT = "/context/analyze";

// ==========================================
// 3. NORMALIZE RISK LEVEL
// ==========================================

function normalizeRiskLevel(value: unknown): RiskLevel {
  const level = String(value).trim().toUpperCase();

  switch (level) {
    case "LOW":
      return "LOW";

    case "MEDIUM":
      return "MEDIUM";

    case "HIGH":
      return "HIGH";

    case "INSUFFICIENT":
    case "INSUFFICIENT_EVIDENCE":
      return "INSUFFICIENT";

    default:
      throw new Error(
        "Backend returned an unsupported risk level."
      );
  }
}

// ==========================================
// 4. ANALYZE CONTEXT API
// ==========================================

export async function analyzeContext(
  text: string,
  file?: File
): Promise<ContextResult> {

  // Create FormData
  const formData = new FormData();

  // Add conversation text
  formData.append("text", text);

  // Add image if available
  if (file) {
    formData.append("file", file);
  }

  // Send request to Backend
  let response: Response;

  try {
    response = await fetch(
      `${API_URL}${CONTEXT_ENDPOINT}`,
      {
        method: "POST",
        body: formData,
      }
    );
  } catch {
    throw new Error(
      "Cannot connect to Backend. Please check whether the server is running."
    );
  }

  // Handle HTTP errors
  if (!response.ok) {

    if (response.status === 404) {
      throw new Error(
        "API endpoint not found. Please check the Backend endpoint."
      );
    }

    if (response.status === 422) {
      throw new Error(
        "Invalid input data. Please check the text and image fields."
      );
    }

    if (response.status >= 500) {
      throw new Error(
        "Backend encountered an error. Please try again later."
      );
    }

    throw new Error(
      `Request failed with status ${response.status}.`
    );
  }

  // Read JSON response
  const data = await response.json();

  // Normalize result
  const result: ContextResult = {
    case_id: data.case_id,

    extracted_text: data.extracted_text || "",

    risk_level: normalizeRiskLevel(data.risk_level),

    summary: data.summary || "",

    primitives: data.primitives || [],

    evidence: data.evidence || [],

    entities: data.entities
      ? {
          phone_numbers:
            data.entities.phone_numbers || [],

          bank_accounts:
            data.entities.bank_accounts || [],

          urls:
            data.entities.urls || [],

          amounts:
            data.entities.amounts || [],
        }
      : undefined,
  };

  return result;
}
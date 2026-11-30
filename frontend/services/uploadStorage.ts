import type { StoredUploadCase } from "@/types/scamguard";

const DB_NAME = "scamguard_demo";
const DB_VERSION = 1;
const STORE_NAME = "upload_cases";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("Trình duyệt không hỗ trợ IndexedDB."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "caseId" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể mở cơ sở dữ liệu."));
    request.onblocked = () => reject(new Error("Cơ sở dữ liệu đang bị khóa bởi một tab khác."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Giao dịch IndexedDB thất bại."));
    transaction.onabort = () => reject(new Error("Giao dịch IndexedDB đã bị hủy."));
  });
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể đọc dữ liệu."));
  });
}

export async function saveDemoUploadCase(data: StoredUploadCase): Promise<void> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const done = transactionDone(transaction);
    transaction.objectStore(STORE_NAME).put(data);
    await done;
  } finally {
    db.close();
  }
}

export async function getDemoUploadCase(caseId: string): Promise<StoredUploadCase | null> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const done = transactionDone(transaction);
    const request = transaction.objectStore(STORE_NAME).get(caseId);
    const [result] = await Promise.all([
      requestResult<StoredUploadCase | undefined>(request),
      done,
    ]);
    return result ?? null;
  } finally {
    db.close();
  }
}

export async function updateDemoUploadCase(
  caseId: string,
  update: (current: StoredUploadCase) => StoredUploadCase,
): Promise<StoredUploadCase> {
  const current = await getDemoUploadCase(caseId);
  if (!current) throw new Error("Không tìm thấy hồ sơ. Vui lòng tải lên bằng chứng trước.");
  const updated = update(current);
  await saveDemoUploadCase(updated);
  return updated;
}

export async function deleteDemoUploadCase(caseId: string): Promise<void> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const done = transactionDone(transaction);
    transaction.objectStore(STORE_NAME).delete(caseId);
    await done;
  } finally {
    db.close();
  }
}

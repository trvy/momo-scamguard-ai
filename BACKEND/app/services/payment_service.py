import re
import unicodedata
from typing import Any, Dict, List, Optional

UNIT = {
    "triệu": 1_000_000, "trieu": 1_000_000, "tr": 1_000_000,
    "nghìn": 1_000, "nghin": 1_000, "ngàn": 1_000, "ngan": 1_000, "k": 1_000,
}

PURPOSE_KEYWORDS = [
    "xác minh", "đảm bảo", "đặt cọc", "nộp phí", "đóng phí",
    "phí xử lý", "hoàn tiền", "trúng thưởng", "mở khóa", "chuyển ngay",
]

TACTIC_KEYS = ("otp", "imperson", "urgen", "threat")


def parse_amount_vnd(raw: Any) -> Optional[int]:
    """'5.000.000 VND' -> 5000000, '500k' -> 500000, '1,5 triệu' -> 1500000."""
    m = re.search(
        r"(\d+(?:[.,]\d+)*)(?:\s*(triệu|trieu|tr|nghìn|nghin|ngàn|ngan|k)(?!\w))?",
        str(raw).lower(),
    )
    if not m:
        return None
    num, unit = m.groups()
    if re.fullmatch(r"\d{1,3}(?:[.,]\d{3})+", num):
        value = float(re.sub(r"[.,]", "", num))
    else:
        value = float(num.replace(",", "."))
    return int(value * UNIT.get(unit, 1))


def _digits(value: Any) -> str:
    if isinstance(value, dict):
        value = value.get("account_number") or value.get("number")
    return re.sub(r"\D", "", str(value or ""))


def _fold(value: Any) -> str:
    """Bỏ dấu tiếng Việt, về chữ thường, gọn khoảng trắng."""
    s = unicodedata.normalize("NFD", str(value or ""))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = s.replace("đ", "d").replace("Đ", "D")
    return re.sub(r"\s+", " ", s).strip().lower()


def analyze_payment(
    context: Dict[str, Any],
    expected: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    context: context_analysis của case (có thể kèm 'extracted_text').
    expected (tùy chọn): expected_amount, expected_account, expected_recipient_name
    để kiểm tra khớp/không khớp với thông tin người dùng biết trước.
    """
    expected = expected or {}
    entities = context.get("entities") or {}
    primitives = context.get("primitives") or []

    text = f"{context.get('extracted_text') or ''} {context.get('summary') or ''}"
    lowered, folded = text.lower(), _fold(text)

    amounts = sorted({
        v for v in (parse_amount_vnd(a) for a in entities.get("amounts") or []) if v
    })
    accounts = sorted({
        d for d in (_digits(a) for a in entities.get("bank_accounts") or [])
        if 6 <= len(d) <= 16
    })

    names = [str(p.get("name", "")).lower() for p in primitives if isinstance(p, dict)]
    has_payment = any("payment" in n for n in names)
    has_tactics = any(k in n for n in names for k in TACTIC_KEYS)
    keywords = [k for k in PURPOSE_KEYWORDS if k in lowered]

    findings: List[str] = []

    # --- Số tiền ---
    if not amounts:
        amount_status = "NOT_FOUND"
    elif expected.get("expected_amount") is not None:
        amount_status = "MATCH" if int(expected["expected_amount"]) in amounts else "MISMATCH"
    else:
        amount_status = "DETECTED"
    if amounts:
        findings.append("Số tiền phát hiện: " + ", ".join(f"{a:,} VND" for a in amounts) + ".")
    if amount_status == "MISMATCH":
        findings.append("Số tiền trong nội dung không khớp với số tiền mong đợi.")

    # --- Người nhận ---
    exp_acc = _digits(expected.get("expected_account"))
    exp_name = _fold(expected.get("expected_recipient_name"))
    checks = []
    if exp_acc:
        checks.append(exp_acc in accounts)
    if exp_name:
        checks.append(exp_name in folded)
    if checks:
        recipient_status = "MATCH" if all(checks) else "MISMATCH"
    elif accounts:
        recipient_status = "DETECTED"
    else:
        recipient_status = "NOT_FOUND"
    if accounts:
        findings.append("Tài khoản nhận tiền: " + ", ".join(accounts) + ".")
    if recipient_status == "MISMATCH":
        findings.append("Người nhận trong nội dung không khớp với thông tin mong đợi.")

    # --- Mục đích ---
    if keywords:
        purpose_status = "SUSPICIOUS"
        findings.append("Có lý do chuyển tiền đáng ngờ: " + ", ".join(keywords) + ".")
    else:
        purpose_status = "UNKNOWN"

    # --- Mức rủi ro ---
    if not (amounts or accounts or has_payment):
        risk_level = "INSUFFICIENT"
        findings.append("Không tìm thấy thông tin thanh toán để đánh giá.")
    elif "MISMATCH" in (amount_status, recipient_status) or (has_payment and has_tactics):
        risk_level = "HIGH"
        if has_payment and has_tactics:
            findings.append("Yêu cầu chuyển tiền đi kèm thủ đoạn khác (OTP, giả danh, thúc ép, đe dọa).")
    elif purpose_status == "SUSPICIOUS" or has_payment or (amounts and accounts):
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "amount_status": amount_status,
        "recipient_status": recipient_status,
        "purpose_status": purpose_status,
        "risk_level": risk_level,
        "findings": findings,
        "detected_amounts_vnd": amounts,
        "detected_accounts": accounts,
    }
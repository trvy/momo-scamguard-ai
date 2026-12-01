from typing import Any, Dict, List, Optional

ORDER = {"INSUFFICIENT": 0, "LOW": 1, "MEDIUM": 2, "HIGH": 3}
SEVERITY_ORDER = {"HIGH": 3, "MEDIUM": 2, "LOW": 1}

RECOMMENDATIONS = {
    "HIGH": [
        "Không chuyển tiền và không cung cấp mã OTP, mật khẩu hay thông tin thẻ.",
        "Ngừng liên lạc với người gửi và không bấm vào đường link lạ.",
        "Liên hệ ngân hàng hoặc ví điện tử qua kênh chính thức để kiểm tra tài khoản.",
        "Lưu lại tin nhắn, số tài khoản, số điện thoại và báo cho cơ quan công an địa phương.",
    ],
    "MEDIUM": [
        "Chưa chuyển tiền cho đến khi xác minh được người nhận.",
        "Xác minh qua một kênh khác (gọi điện trực tiếp, nền tảng chính thức).",
        "Kiểm tra kỹ tên chủ tài khoản và số tài khoản nhận tiền.",
    ],
    "LOW": [
        "Có ít dấu hiệu bất thường, nhưng vẫn nên kiểm tra thông tin người nhận trước khi giao dịch.",
    ],
    "INSUFFICIENT": [
        "Chưa đủ dữ liệu để đánh giá. Hãy thử ảnh rõ hơn hoặc đầy đủ cuộc trò chuyện hơn.",
    ],
}


def _level(value: Any) -> str:
    value = getattr(value, "value", value)
    value = str(value or "").upper()
    return value if value in ORDER else "INSUFFICIENT"


def calculate_risk(
    context: Optional[Dict[str, Any]],
    payment: Optional[Dict[str, Any]] = None,
    network: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    context = context or {}
    payment = payment or {}
    network = network or {}

    context_level = _level(context.get("risk_level"))
    payment_level = _level(payment.get("risk_level")) if payment else None

    # Mức cuối = mức cao hơn giữa nội dung (Qwen) và thanh toán.
    # Network chỉ bổ sung thông tin, không nâng mức rủi ro, vì quan hệ
    # "cùng một tin nhắn" chưa chứng minh được liên hệ thực tế.
    final_level = max(
        [context_level] + ([payment_level] if payment_level else []),
        key=lambda lv: ORDER[lv],
    )

    primitives = [p for p in context.get("primitives") or [] if isinstance(p, dict)]
    primitives.sort(
        key=lambda p: SEVERITY_ORDER.get(str(p.get("severity", "")).upper(), 0),
        reverse=True,
    )

    reasons: List[str] = [
        f"{p.get('name')}: {p.get('description')}" for p in primitives[:5]
    ]

    if payment and payment_level != "INSUFFICIENT":
        reasons.extend(f"Thanh toán: {f}" for f in payment.get("findings") or [])

    if network.get("entity_status") == "AVAILABLE":
        n = len(network.get("related_entities") or [])
        reasons.append(
            f"Mạng lưới: trích xuất được {n} thực thể trong cùng tin nhắn "
            "(chưa đủ để kết luận có liên hệ thực tế)."
        )

    recommendations: List[str] = []
    if any("otp" in str(p.get("name", "")).lower() for p in primitives):
        recommendations.append("Tuyệt đối không cung cấp mã OTP cho bất kỳ ai, kể cả người xưng là nhân viên ngân hàng.")
    recommendations.extend(RECOMMENDATIONS[final_level])

    base_summary = str(context.get("summary") or "").strip()
    summary = f"Mức rủi ro tổng hợp: {final_level}."
    if base_summary:
        summary += f" {base_summary}"

    return {
        "risk_level": final_level,
        "summary": summary,
        "reasons": reasons,
        "recommendations": recommendations,
        "components": {
            "context": context_level,
            "payment": payment_level,
            "network": network.get("entity_status"),
        },
    }
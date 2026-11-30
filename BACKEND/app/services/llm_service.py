
# llm_service.py

import requests

from app.core.config import settings


def analyze_with_llm(text: str) -> dict:
    """
    Gửi nội dung văn bản đến Qwen API trên Kaggle
    và nhận kết quả phân tích lừa đảo.
    """

    if not settings.QWEN_API_URL:
        raise RuntimeError("QWEN_API_URL chưa được cấu hình trong .env")

    if not settings.QWEN_API_KEY:
        raise RuntimeError("QWEN_API_KEY chưa được cấu hình trong .env")

    if not text or not text.strip():
        raise ValueError("Input text cannot be empty")

    headers = {
        "X-API-Key": settings.QWEN_API_KEY,
        "ngrok-skip-browser-warning": "true"
    }

    payload = {
        "text": text
    }

    try:
        response = requests.post(
            settings.QWEN_API_URL,
            json=payload,
            headers=headers,
            timeout=settings.QWEN_TIMEOUT_SECONDS
        )

        response.raise_for_status()

        result = response.json()

        required_keys = {
            "risk_level",
            "summary",
            "primitives",
            "entities",
            "evidence"
        }

        if not required_keys.issubset(result.keys()):
            raise ValueError("Qwen response is missing required fields")

        return result

    except requests.exceptions.Timeout as e:
        raise RuntimeError("Qwen API request timed out") from e

    except requests.exceptions.HTTPError as e:
        raise RuntimeError(
            f"Qwen API returned HTTP error: {e.response.status_code}"
        ) from e

    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Cannot connect to Qwen API: {str(e)}") from e

    except ValueError as e:
        raise RuntimeError(f"Invalid Qwen API response: {str(e)}") from e


import requests

from app.core.config import settings


class OCRService:

    def extract_text(self, image_bytes: bytes) -> dict:
        """
        Send image to Kaggle API for OCR + Qwen analysis.
        """

        if not image_bytes:
            return {
                "success": False,
                "error": "Image data is empty."
            }

        if not settings.QWEN_API_URL:
            raise RuntimeError("QWEN_API_URL is not configured.")

        if not settings.QWEN_API_KEY:
            raise RuntimeError("QWEN_API_KEY is not configured.")

        headers = {
            "x-api-key": settings.QWEN_API_KEY,
            "ngrok-skip-browser-warning": "true"
        }

        files = {
            "file": ("upload.png", image_bytes, "image/png")
        }

        try:
            response = requests.post(
                settings.QWEN_API_URL,
                headers=headers,
                files=files,
                timeout=settings.QWEN_TIMEOUT_SECONDS
            )

            response.raise_for_status()

            result = response.json()

            required_keys = {
                "success",
                "extracted_text",
                "risk_level",
                "summary",
                "primitives",
                "entities",
                "evidence"
            }

            if not required_keys.issubset(result.keys()):
                raise ValueError(
                    "Kaggle API response is missing required fields."
                )

            return {
                "success": True,
                "text": result["extracted_text"],
                "language": result.get("language", "vi"),
                "confidence": result.get("confidence"),
                "total_lines": result.get("total_lines", 0),
                "analysis": {
                    "risk_level": result["risk_level"],
                    "summary": result["summary"],
                    "primitives": result["primitives"],
                    "entities": result["entities"],
                    "evidence": result["evidence"]
                }
            }

        except requests.exceptions.Timeout as e:
            raise RuntimeError(
                "Kaggle AI API request timed out."
            ) from e

        except requests.exceptions.HTTPError as e:
            raise RuntimeError(
                f"Kaggle API returned HTTP {e.response.status_code}."
            ) from e

        except requests.exceptions.RequestException as e:
            raise RuntimeError(
                f"Cannot connect to Kaggle AI API: {str(e)}"
            ) from e

        except ValueError as e:
            raise RuntimeError(
                f"Invalid Kaggle API response: {str(e)}"
            ) from e


ocr_service = OCRService()

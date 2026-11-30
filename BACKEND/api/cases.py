
import uuid
from io import BytesIO

from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image, UnidentifiedImageError

from app.services.ocr_service import ocr_service
from app.storage.memory import cases_db
from app.models.schemas import UploadResponse


router = APIRouter()

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_TYPES = {
    "image/jpeg",
    "image/png"
}


@router.post("/upload", response_model=UploadResponse)
async def upload_image(file: UploadFile = File(...)):

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Only JPG and PNG images are supported."
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 10 MB."
        )

    try:
        image = Image.open(BytesIO(image_bytes))
        image.verify()

        if image.format not in {"JPEG", "PNG"}:
            raise HTTPException(
                status_code=415,
                detail="Invalid image format."
            )

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is not a valid image."
        )

    try:
        ocr_result = ocr_service.extract_text(image_bytes)

    except RuntimeError as e:
        raise HTTPException(
            status_code=502,
            detail=str(e)
        )

    case_id = f"CASE_{uuid.uuid4().hex[:8].upper()}"

    if not ocr_result["success"]:
        raise HTTPException(
            status_code=502,
            detail="OCR processing failed."
        )

    # Save OCR result
    ocr_data = {
        "success": True,
        "text": ocr_result["text"],
        "language": ocr_result["language"],
        "confidence": ocr_result["confidence"],
        "total_lines": ocr_result["total_lines"]
    }

    # Save Qwen result
    context_data = ocr_result["analysis"]

    # Save complete case
    cases_db[case_id] = {
        "description": "",
        "uploaded_file": file.filename or "unknown",
        "ocr_analysis": ocr_data,
        "context_analysis": {
            "success": True,
            **context_data
        },
        "payment_analysis": None,
        "network_analysis": None,
        "final_assessment": None
    }

    return UploadResponse(
        case_id=case_id,
        status="ocr_completed",
        filename=file.filename or "unknown",
        extracted_text=ocr_data["text"],
        language=ocr_data["language"],
        confidence=ocr_data["confidence"],
        total_lines=ocr_data["total_lines"],
        message="Image processed successfully with OCR and Qwen."
    )

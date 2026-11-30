
from fastapi import APIRouter, HTTPException

from app.storage.memory import cases_db
from app.models.schemas import ContextAnalysisResponse

router = APIRouter()


@router.post(
    "/cases/{case_id}/context",
    response_model=ContextAnalysisResponse
)
def analyze_case_context(case_id: str):

    # 1. Check case
    if case_id not in cases_db:
        raise HTTPException(
            status_code=404,
            detail="Case not found"
        )

    case = cases_db[case_id]

    # 2. Get OCR result
    ocr_result = case.get("ocr_analysis")

    if not ocr_result or not ocr_result.get("success"):
        raise HTTPException(
            status_code=400,
            detail="No successful OCR result found."
        )

    # 3. Get existing Qwen analysis
    context_result = case.get("context_analysis")

    if not context_result:
        raise HTTPException(
            status_code=400,
            detail="No context analysis found."
        )

    # 4. Build response
    response_data = {
        "success": True,
        "case_id": case_id,
        "extracted_text": ocr_result.get("text", ""),
        "risk_level": context_result["risk_level"],
        "summary": context_result["summary"],
        "primitives": context_result["primitives"],
        "entities": context_result["entities"],
        "evidence": context_result["evidence"]
    }

    # 5. Return existing analysis
    return response_data

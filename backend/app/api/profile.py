from typing import Type, TypeVar

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.config import settings
from app.database.supabase import get_admin_client
from app.schemas.profile import OnboardingIn, ProfileOut, ProfileUpdateIn
from app.schemas.profile_items import (
    CertificationIn, CertificationOut,
    EducationIn, EducationOut,
    ExperienceIn, ExperienceOut,
    ProjectIn, ProjectOut,
    SkillIn, SkillOut,
)
from app.services import profile_service
from app.utils.demo_data import (
    demo_profile,
    demo_certifications, demo_education, demo_experience, demo_projects, demo_skills,
)
from app.utils.security import get_current_user

router = APIRouter()


@router.get("", response_model=ProfileOut)
def get_my_profile(user=Depends(get_current_user)):
    if settings.demo_mode:
        return demo_profile()

    result = (
        get_admin_client()
        .table("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybe_single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Profile not found. Complete onboarding first.")
    return result.data


@router.post("/onboarding", response_model=ProfileOut, status_code=status.HTTP_201_CREATED)
def complete_onboarding(payload: OnboardingIn, user=Depends(get_current_user)):
    if settings.demo_mode:
        merged = demo_profile()
        merged.update(payload.model_dump(exclude_none=True))
        merged["onboarding_completed"] = True
        return merged

    row = {
        "user_id": user.id,
        "email": user.email,
        "onboarding_completed": True,
        **payload.model_dump(exclude_none=True),
    }
    result = (
        get_admin_client()
        .table("profiles")
        .upsert(row, on_conflict="user_id")
        .execute()
    )
    if not result.data:
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Couldn't save your profile. Please try again.")
    return result.data[0]


@router.put("", response_model=ProfileOut)
def update_profile(payload: ProfileUpdateIn, user=Depends(get_current_user)):
    updates = payload.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "No fields to update.")

    if settings.demo_mode:
        merged = demo_profile()
        merged.update(updates)
        return merged

    result = (
        get_admin_client()
        .table("profiles")
        .update(updates)
        .eq("user_id", user.id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Profile not found.")
    return result.data[0]


# ── Generic CRUD for the five simple child resources ──────────────────────
# Education, skills, projects, experience, and certifications all follow the
# identical pattern (list/create/update/delete, scoped to the caller), so one
# factory builds all five sub-routers instead of repeating the same code
# five times.

InSchema = TypeVar("InSchema", bound=BaseModel)
OutSchema = TypeVar("OutSchema", bound=BaseModel)


def build_resource_router(
    table: str,
    in_schema: Type[InSchema],
    out_schema: Type[OutSchema],
    demo_items: list[dict],
) -> APIRouter:
    sub_router = APIRouter()

    @sub_router.get("", response_model=list[out_schema])
    def list_(user=Depends(get_current_user)):
        return profile_service.list_items(table, user.id, demo_items)

    @sub_router.post("", response_model=out_schema, status_code=status.HTTP_201_CREATED)
    def create_(payload: in_schema, user=Depends(get_current_user)):  # type: ignore[valid-type]
        return profile_service.create_item(table, user.id, payload.model_dump(), demo_items)

    @sub_router.put("/{item_id}", response_model=out_schema)
    def update_(item_id: str, payload: in_schema, user=Depends(get_current_user)):  # type: ignore[valid-type]
        return profile_service.update_item(table, item_id, user.id, payload.model_dump(exclude_unset=True), demo_items)

    @sub_router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
    def delete_(item_id: str, user=Depends(get_current_user)):
        profile_service.delete_item(table, item_id, user.id, demo_items)

    return sub_router


router.include_router(build_resource_router("education", EducationIn, EducationOut, demo_education), prefix="/education", tags=["education"])
router.include_router(build_resource_router("skills", SkillIn, SkillOut, demo_skills), prefix="/skills", tags=["skills"])
router.include_router(build_resource_router("projects", ProjectIn, ProjectOut, demo_projects), prefix="/projects", tags=["projects"])
router.include_router(build_resource_router("experience", ExperienceIn, ExperienceOut, demo_experience), prefix="/experience", tags=["experience"])
router.include_router(build_resource_router("certifications", CertificationIn, CertificationOut, demo_certifications), prefix="/certifications", tags=["certifications"])

# Copyright (c) 2026 Khoa Cao. All rights reserved.

from typing import Annotated, List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from api.dependencies import get_current_user, is_admin
from core.database import get_db
from models.user import User
from schemas.organization import (
    OrganizationResponse,
    OrganizationUpdate,
    OrgUserCreate,
    OrgUserResponse,
)
from services import organization_service

router = APIRouter(prefix="/organizations", tags=["Organizations"])

@router.get("/me", response_model=OrganizationResponse)
def get_my_organization(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return organization_service.get_my_organization(db=db, current_user=current_user)

@router.patch("/me", response_model=OrganizationResponse)
def update_my_organization(
    payload: OrganizationUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(is_admin)],
):
    return organization_service.update_my_organization(
        db=db, current_user=current_user, name=payload.name
    )

@router.get("/users", response_model=List[OrgUserResponse])
def list_org_users(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(is_admin)],
):
    return organization_service.list_org_users(db=db, current_user=current_user)

@router.post("/users", response_model=OrgUserResponse, status_code=status.HTTP_201_CREATED)
def create_org_user(
    payload: OrgUserCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(is_admin)],
):
    return organization_service.create_user_in_org(
        db=db, current_user=current_user, payload=payload
    )

@router.post("/users/{user_id}/assign-license", response_model=OrgUserResponse)
def assign_license(
    user_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(is_admin)],
):
    return organization_service.assign_license(
        db=db, admin_user=current_user, target_user_id=user_id
    )

@router.post("/users/{user_id}/revoke-license", response_model=OrgUserResponse)
def revoke_license(
    user_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(is_admin)],
):
    return organization_service.revoke_license(
        db=db, admin_user=current_user, target_user_id=user_id
    )
# Copyright (c) 2026 Khoa Cao. All rights reserved.

from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from schemas.organization import OrganizationResponse, OrgUserCreate

from crud import crud_organization
from crud import crud_organization, crud_user

from core.security import hash_pass

from models.user import User

ORG_NOT_FOUND_MSG = "Organization not found!"

def get_my_organization(db: Session, current_user: User):
    org = crud_organization.get_org_by_id(db=db, org_id=current_user.organization_id)
    if not current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=ORG_NOT_FOUND_MSG
        )
    if not org:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=ORG_NOT_FOUND_MSG
        )
    org = crud_organization.get_org_by_id(db=db, org_id=current_user.organization_id)
    used = crud_organization.count_licensed_user(db=db, org_id=org.id)
    return OrganizationResponse(id=org.id, name=org.name, total_licenses=org.total_licenses, used_licenses=used, created_at=org.created_at)

def update_my_organization(db: Session, current_user: User, name: str):
    org = crud_organization.get_org_by_id(db=db, org_id=current_user.organization_id)
    if not org:
        raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Organization not found!!"
    )
    updated_org = crud_organization.update_organization_name(db=db, org=org, name=name)
    used = crud_organization.count_licensed_user(db=db, org_id=updated_org.id)
    return OrganizationResponse(id=org.id, name=org.name, total_licenses=org.total_licenses, used_licenses=used, created_at=org.created_at)

def list_org_users(db: Session, current_user: User):
    org = crud_organization.get_org_by_id(db=db, org_id=current_user.organization_id)
    if not org:
        raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=ORG_NOT_FOUND_MSG
    )
    return crud_organization.get_users_by_org(db=db, org_id=current_user.organization_id)

def create_user_in_org(db: Session, current_user: User, payload: OrgUserCreate):
    if crud_user.get_user_by_email(db, email=payload.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered!"
        )
    role = payload.role.upper()
    if role not in ["ADMIN", "PILOT"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role must be ADMIN or PILOT!"
        )
    hashed_pass=hash_pass(payload.password)
    return crud_organization.create_organization_user(db=db, email=payload.email, hashed_password=hashed_pass, role=role, org_id=current_user.organization_id)

def assign_license(db: Session, admin_user: User, target_user_id: int):
    target_user = crud_user.get_user_by_id(db, user_id=target_user_id)
    org = crud_organization.get_org_by_id(db=db, org_id=admin_user.organization_id)
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found!"
        )
    if target_user.organization_id != admin_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot manage users from another organization!"
        )
    if target_user.is_licensed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This pilot already has licensed!"
        )
    used = crud_organization.count_licensed_user(db=db, org_id=org.id)
    if used >= org.total_licenses: 
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No available licenses left in organization!"
        )
    return crud_organization.set_user_licensed(db=db, user=target_user, is_licensed=True)


def revoke_license(db: Session, admin_user: User, target_user_id: int):
    target_user = crud_user.get_user_by_id(db, user_id=target_user_id)
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found!"
        )
    if target_user.organization_id != admin_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot manage users from another organization!"
        )
    if not target_user.is_licensed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This user does not have an active license!"
        )
    if target_user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot revoke your own license!"
        )
    return crud_organization.set_user_licensed(db=db, user=target_user, is_licensed=False)
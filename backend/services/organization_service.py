# Copyright (c) 2026 Khoa Cao. All rights reserved.

from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from schemas.organization import OrganizationResponse, OrgUserCreate

from crud import crud_organization
from crud import crud_organization, crud_user

from core.security import hash_pass

from models.user import User

def get_my_organization(db: Session, current_user: User):
    if not current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mission not found!"
        )
    org = crud_organization.get_org_by_id(db=db, org_id=current_user.organization_id)
    used = crud_organization.count_licensed_user(db=db, org_id=org.id)
    return OrganizationResponse(id=org.id, name=org.name, total_licenses=org.total_licenses, used_licenses=used, created_at=org.created_at)

def update_my_organization(db: Session, current_user: User, name: str):
    return crud_organization.update_organization_name(db=db, org=current_user.organization_id, name=name)

def list_org_users(db: Session, current_user: User):
    return crud_organization.get_org_by_id(db=db, org_id=current_user.organization_id)

def create_user_in_org(db: Session, current_user: User):


def assign_license(db: Session, admin_user: User, target_user_id: User):

def revoke_License(db: Session, admin_user: USer, target_user_id: User):
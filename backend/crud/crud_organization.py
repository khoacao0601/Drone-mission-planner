# Copyright (c) 2026 Khoa Cao. All rights reserved.

from sqlalchemy.orm import Session
from models.organization import Organization
from schemas.organization import OrganizationUpdate
from models.user import User

def get_org_by_id(db: Session, org_id: int):
    return db.query(Organization).filter(Organization.id == org_id).first()

def update_organization_name(db: Session, org: Organization, name: str):
    org.name = name
    db.commit()
    db.refresh(org)
    return org

def get_users_by_org(db: Session, org_id: int):
    return db.query(User).filter(User.organization_id == org_id).order_by(User.id.asc()).all()

def count_licensed_user(db: Session, org_id: int):
    return db.query(User).filter(User.organization_id == org_id, User.is_licensed == True).count()

def create_organization_user(db: Session, email: str, hashed_password: str, role: str, org_id: int):
    new_user = User(
        email=email,
        hashed_password=hashed_password,
        role= role,
        organization_id= org_id
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

def set_user_licensed(db: Session, user: User, is_licensed: bool):
    user.is_licensed = is_licensed
    db.commit()
    db.refresh(user)
    return user
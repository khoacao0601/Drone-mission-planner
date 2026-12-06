# Copyright (c) 2026 Khoa Cao. All rights reserved.

from datetime import datetime
from pydantic import BaseModel

class OrganizationUpdate(BaseModel):
    name: str

class OrganizationResponse(BaseModel):
    id: int
    name: str
    total_licenses: int
    used_licenses: int = 0
    created_at: datetime

    model_config = {"from_attributes": True}

class OrgUserCreate(BaseModel):
    email: str
    password: str
    role: str = "PILOT"

class OrgUserResponse(BaseModel):
    id: int
    email: str
    role: str
    is_licensed: bool
    created_at: datetime

    model_config = {"from_attributes": True}

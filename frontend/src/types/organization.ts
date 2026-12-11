// Copyright (c) 2026 Khoa Cao. All rights reserved.

export interface Organization {
    id: number;
    name: string;
    total_licenses: number;
    used_licenses: number;
    created_at: string;
}

export interface OrgUser {
    id: number;
    email: string;
    role: "ADMIN" | "PILOT";
    is_licensed: boolean;
    created_at: string;
}

export interface CreateOrgUserPayload {
    email: string;
    password: string;
    role: "ADMIN" | "PILOT";
}
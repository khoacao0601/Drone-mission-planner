// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React, { useState, useEffect } from "react";
import type { Organization, OrgUser } from "../types/organization";
import { organizationAPI } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";
import { ModalBox } from "./common/modalBox";

export const OrganizationPage: React.FC = () => {
    const [org, setOrg] = useState<Organization | null>(null);
    const [users, setUsers] = useState<OrgUser[]>([]);
    const [orgNameInput, setOrgNameInput] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [newRole, setNewRole] = useState<"PILOT" | "ADMIN">("PILOT");

    const user = useAuthStore((s) => s.user);
    const isAdmin = user?.role === "ADMIN";
    
    const loadOrgData = async () => {
        try {
            const orgData = await organizationAPI.getMyOrg();
            setOrg(orgData);
            setOrgNameInput(orgData.name);

            if (isAdmin) {
            const usersData = await organizationAPI.getOrgUsers();
            setUsers(usersData);
            }
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.detail || "Failed to load organization data.");
        }
    };

    useEffect(() => {
        void loadOrgData();
    }, [isAdmin]);

    const handleUpdateOrgName = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);
        try {
            const updated = await organizationAPI.updateMyOrg(orgNameInput.trim());
            setOrg(updated);
            setSuccessMsg("Organization name updated!");
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.detail || "Failed to update organization.");
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);
        try {
            await organizationAPI.createOrgUser({
            email: newEmail.trim(),
            password: newPassword,
            role: newRole,
            });
            setNewEmail("");
            setNewPassword("");
            setNewRole("PILOT");
            setSuccessMsg("Member created successfully!");
            await loadOrgData();
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.detail || "Failed to create user.");
        }
    };

    const handleAssignLicense = async (userId: number) => {
        setErrorMsg(null);
        setSuccessMsg(null);
        try {
            const updatedUser = await organizationAPI.assignLicense(userId);
            setSuccessMsg(`License assigned to ${updatedUser.email}!`);
            await loadOrgData();
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.detail || "Failed to assign license.");
        }
    };

    const handleRevokeLicense = async (userId: number) => {
        setErrorMsg(null);
        setSuccessMsg(null);
        try {
            const updatedUser = await organizationAPI.revokeLicense(userId);
            setSuccessMsg(`License revoked from ${updatedUser.email}!`);
            await loadOrgData();
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.detail || "Failed to revoke license.");
        }
    };

    const usagePercent = org && org.total_licenses > 0 ? Math.min(100, (org.used_licenses / org.total_licenses) * 100) : 0;

    return (
        <div className="w-full h-full overflow-y-auto bg-[#0b0d12]/80 backdrop-blur-md text-[#e5e7eb] p-5 md:p-6 lg:px-10">
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-[#111622]/65 backdrop-blur-md rounded-2xl border border-white/15 p-6 space-y-4">
            {!org ? (
                <p className="text-sm text-gray-400">Loading organization...</p>
            ) : (
                <>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                    <p className="text-xs uppercase tracking-wider text-gray-400">
                        Organization
                    </p>
                    <h2 className="text-xl font-bold text-white">{org.name}</h2>
                    </div>
                    <div className="text-sm text-gray-300">
                    License Pool:{" "}
                    <span className="font-semibold text-white">
                        {org.used_licenses} / {org.total_licenses}
                    </span>{" "}
                    Used
                    </div>
                </div>

                <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                    className={`h-full transition-all ${
                        org.used_licenses >= org.total_licenses
                        ? "bg-amber-500"
                        : "bg-blue-500"
                    }`}
                    style={{ width: `${usagePercent}%` }}
                    />
                </div>

                {isAdmin && (
                    <form onSubmit={handleUpdateOrgName} className="flex gap-2 pt-2">
                    <input
                        type="text"
                        value={orgNameInput}
                        onChange={(e) => setOrgNameInput(e.target.value)}
                        placeholder="Organization name"
                        required
                        className="flex-1 bg-[#161b24] border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition cursor-pointer"
                    >
                        Save Name
                    </button>
                    </form>
                )}
                </>
            )}
            </div>

            {isAdmin && (
            <div className="bg-[#111622]/65 backdrop-blur-md rounded-2xl border border-white/15 p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">Add Member</h3>
                <form
                onSubmit={handleCreateUser}
                className="grid grid-cols-1 md:grid-cols-4 gap-3"
                >
                <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Email"
                    required
                    className="bg-[#161b24] border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
                <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Password"
                    required
                    className="bg-[#161b24] border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
                <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as "PILOT" | "ADMIN")}
                    className="bg-[#161b24] border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                    <option value="PILOT">PILOT</option>
                    <option value="ADMIN">ADMIN</option>
                </select>
                <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition cursor-pointer"
                >
                    Add Member
                </button>
                </form>
            </div>
            )}

            {isAdmin && (
            <div className="bg-[#111622]/65 backdrop-blur-md rounded-2xl border border-white/15 p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">
                Members & Licenses
                </h3>
                <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 text-gray-400">
                    <tr>
                        <th className="text-[15px] py-2.5 pr-4">Email</th>
                        <th className="text-[15px] py-2.5 pr-4">Role</th>
                        <th className="text-[15px] py-2.5 pr-4">License Status</th>
                        <th className="text-[15px] py-2.5 text-right">Action</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                    {users.map((u) => (
                        <tr key={u.id}>
                        <td className="text-[15px] py-3 pr-4 text-white">{u.email}</td>
                        <td className="text-[15px] py-3 pr-4 text-gray-300">{u.role}</td>
                        <td className="text-[15px] py-3 pr-4">
                            <span
                            className={`text-[15px] px-2 py-0.5 rounded text-xs font-medium border ${
                                u.is_licensed
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : "bg-white/5 text-gray-400 border-white/15"
                            }`}
                            >
                            {u.is_licensed ? "Licensed" : "Unlicensed"}
                            </span>
                        </td>
                        <td className="py-3 text-right">
                            {u.is_licensed ? (
                            <button
                                type="button"
                                onClick={() => handleRevokeLicense(u.id)}
                                className="text-[15px] px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 text-xs font-medium transition cursor-pointer"
                            >
                                Revoke License
                            </button>
                            ) : (
                            <button
                                type="button"
                                onClick={() => handleAssignLicense(u.id)}
                                className="text-[15px] px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-medium transition cursor-pointer"
                            >
                                Assign License
                            </button>
                            )}
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            </div>
            )}
        </div>

            <ModalBox
                isOpen={Boolean(errorMsg || successMsg)}
                title={errorMsg ? "Action Failed" : "Success"}
                message={errorMsg || successMsg}
                variant={errorMsg ? "danger" : "info"}
                confirmText="OK"
                onConfirm={() => {
                    setErrorMsg(null);
                    setSuccessMsg(null);
                }}
            />
        </div>
    );
}   
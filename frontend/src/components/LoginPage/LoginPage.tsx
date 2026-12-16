// Copyright (c) 2026 Khoa Cao. All rights reserved.

    // Copyright (c) 2026 Khoa Cao. All rights reserved.

import React, { useState } from "react";
import { useAuthStore } from '../../store/useAuthStore';
import { authAPI } from '../../services/api';
import { ErrorAlert } from '../common/ErrorAlert/ErrorAlert';
import { LoginBackground } from './components/LoginBackground/LoginBackground';
import { LoginForm } from './components/LoginForm/LoginForm';
import { DemoAccountList } from './components/DemoAccountList/DemoAccountList';

    export const LoginPage: React.FC = () => {
    const login = useAuthStore((state) => state.login);

    // Default to Admin demo account as requested
    const [email, setEmail] = useState("admin@flyby.com");
    const [password, setPassword] = useState("admin123");
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Quick fill demo account
    const handleSelectDemo = (demoEmail: string, demoPass: string) => {
        setEmail(demoEmail);
        setPassword(demoPass);
        setErrorMessage(null);
    };

    // Handle Login submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
        setErrorMessage("Please enter both email and password.");
        return;
        }

        setIsLoading(true);
        setErrorMessage(null);

        try {
        const data = await authAPI.login(email, password);
        // Save Access Token & User in RAM (Zustand)
        login(data.access_token, data.user);
        } catch (err: unknown) {
        const error = err as { response?: { data?: { detail?: string } } };
        const detail = error.response?.data?.detail;
        setErrorMessage(detail || "Login failed. Please check your credentials.");
        } finally {
        setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-screen relative overflow-hidden select-none flex flex-col justify-center items-center px-4">
        <LoginBackground />

        <div className="relative z-10 w-full max-w-md bg-gray-900/85 border border-sky-500/30 rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur-xl">
            <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-400/40 text-cyan-300 mb-3 shadow-lg shadow-cyan-500/20">
                <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
                >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
                </svg>
            </div>
            <h1 className="text-xl font-bold text-white tracking-wide">
                Drone Planner
            </h1>
            <p className="text-xs text-cyan-300/80 mt-1 uppercase tracking-widest font-mono">
                Tactical 3D Flight Control
            </p>
            </div>

            <ErrorAlert message={errorMessage} />
            <LoginForm
            email={email}
            password={password}
            isLoading={isLoading}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onSubmit={handleSubmit}
            />
            <DemoAccountList
            selectedEmail={email}
            onSelectAccount={handleSelectDemo}
            />
        </div>
        </div>
    );
};

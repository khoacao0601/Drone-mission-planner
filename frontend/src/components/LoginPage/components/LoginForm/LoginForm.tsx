// Copyright (c) 2026 Khoa Cao. All rights reserved.

import { useState } from "react";

interface LoginFormProps {
    email: string;
    password: string;
    isLoading: boolean;
    onEmailChange: (value: string) => void;
    onPasswordChange: (value: string) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
    email,
    password,
    isLoading,
    onEmailChange,
    onPasswordChange,
    onSubmit,
}) => {
    const [showPassword, setShowPassword] = useState(false);

    return(
        <>
            
            {/* Login Form */}
            <form onSubmit={onSubmit} className="space-y-4">
            <div>
                <label htmlFor="email" className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                Email Address
                </label>
                <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="pilot@flyby.com"
                required
                className="w-full bg-slate-950/80 text-white text-sm px-3.5 py-2.5 rounded-lg border border-gray-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
                />
            </div>

            <div>
                <label htmlFor="password" className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                Password
                </label>
                <div className="relative">
                <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-slate-950/80 text-white text-sm px-3.5 py-2.5 rounded-lg border border-gray-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none pr-10 transition"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 text-xs focus:outline-none cursor-pointer"
                >
                    {showPassword ? 'Hide' : 'Show'}
                </button>
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 active:from-cyan-600 active:to-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer"
            >
                {isLoading ? (
                <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Authenticating...</span>
                </>
                ) : (
                <span>Sign In to Flight Control</span>
                )}
            </button>
            </form>
        </>
    )
};
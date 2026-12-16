// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React from 'react';

interface ErrorAlertProps {
    message: string | null;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ message }) => {
    if (!message) {
        return null;
    }

    return (
        <div className="mb-4 p-3 rounded-lg bg-red-950/70 border border-red-500/70 text-red-300 text-xs flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{message}</span>
        </div>
    );
};
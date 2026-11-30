// Copyright (c) 2026 Khoa Cao. All rights reserved.

import React from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

type ModalVariant = "warning" | "danger" | "info";
type ModalSize = "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<ModalSize, string> = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
};

interface ModalBoxProps {
    isOpen: boolean;
    title: string;
    message: React.ReactNode;
    variant?: ModalVariant;
    confirmText?: string;
    cancelText?: string;
    isLoading?: boolean;
    size?: ModalSize;
    onConfirm: () => void;
    onCancel?: () => void;
}

const VARIANT_STYLES: Record<
    ModalVariant,
    { iconColor: string; confirmBtn: string }
    > = {
    warning: {
        iconColor: "text-amber-400",
        confirmBtn: "bg-[#2563eb] hover:bg-[#1d4ed8]",
    },
    danger: {
        iconColor: "text-red-400",
        confirmBtn: "bg-red-600 hover:bg-red-700",
    },
    info: {
        iconColor: "text-sky-400",
        confirmBtn: "bg-[#2563eb] hover:bg-[#1d4ed8]",
    },
};

const renderVariantIcon = (variant: ModalVariant) => {
    if (variant === "danger") {
        return <ShieldAlert className="w-5 h-5 shrink-0" />;
    }
    if (variant === "info") {
        return <Info className="w-5 h-5 shrink-0" />;
    }
    return <AlertTriangle className="w-5 h-5 shrink-0" />;
};

export const ModalBox: React.FC<ModalBoxProps> = ({
    isOpen,
    title,
    message,
    variant = "info",
    confirmText = "OK",
    cancelText = "Cancel",
    isLoading = false,
    size = "sm",
    onConfirm,
    onCancel,
}) => {
    if (!isOpen) return null;

    const styles = VARIANT_STYLES[variant];

    return createPortal(
        <dialog
        open
        aria-modal="true"
        className="fixed inset-0 z-50 m-0 h-screen w-screen max-w-none max-h-none border-0 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
        <div
            className={`bg-[#111622]/90 backdrop-blur-xl border border-white/15 rounded-2xl p-5 ${SIZE_CLASSES[size]} w-full max-h-[85vh] overflow-y-auto shadow-2xl space-y-4 text-[#e5e7eb]`}
        >
            <div className={`flex items-center gap-2.5 ${styles.iconColor}`}>
            {renderVariantIcon(variant)}
            <h4 className="text-[18px] font-semibold text-white">{title}</h4>
            </div>

            <div className="text-[15px] text-[#d1d5db] leading-relaxed">
            {message}
            </div>

            <div className="flex gap-2.5 pt-1">
            {onCancel && (
                <button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="text-[15px] flex-1 bg-white/10 hover:bg-white/15 border border-white/15 text-[#e5e7eb] py-2 rounded-lg text-xs font-medium transition cursor-pointer disabled:opacity-50"
                >
                {cancelText}
                </button>
            )}
            <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className={`text-[15px] flex-1 ${styles.confirmBtn} text-white py-2 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50`}
            >
                {confirmText}
            </button>
            </div>
        </div>
        </dialog>,
        document.body,
    );
};

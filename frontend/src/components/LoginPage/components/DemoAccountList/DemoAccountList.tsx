// Copyright (c) 2026 Khoa Cao. All rights reserved.

interface DemoAccount {
    role: string;
    email: string;
    password: string;
    label: string;
    badgeColor: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
    {
        role: 'ADMIN',
        email: 'admin@flyby.com',
        password: 'admin123',
        label: 'Fleet Commander (Admin)',
        badgeColor: 'bg-blue-900/60 text-blue-300 border-blue-500',
    },
    {
        role: 'PILOT',
        email: 'pilot1@flyby.com',
        password: 'pilot123',
        label: 'Operator 1 (Pilot)',
        badgeColor: 'bg-emerald-900/60 text-emerald-300 border-emerald-500',
    },
    {
        role: 'PILOT',
        email: 'pilot2@flyby.com',
        password: 'pilot123',
        label: 'Operator 2 (Pilot)',
        badgeColor: 'bg-emerald-900/60 text-emerald-300 border-emerald-500',
    },
];

interface DemoAccountListProps {
    selectedEmail: string;
    onSelectAccount: (email: string, password: string) => void;
}

export const DemoAccountList: React.FC<DemoAccountListProps> = ({
    selectedEmail,
    onSelectAccount,
}) => {

    return(
        <div className="mt-6 pt-5 border-t border-gray-800/80">
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2.5">
                Quick Select Demo Account:
            </p>
            <div className="grid grid-cols-1 gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                const isSelected = selectedEmail === acc.email;
                return (
                    <button
                    key={acc.email}
                    type="button"
                    onClick={() => onSelectAccount(acc.email, acc.password)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs flex justify-between items-center transition cursor-pointer ${
                        isSelected
                        ? 'bg-cyan-950/40 border-cyan-400/80 text-white ring-1 ring-cyan-400/50 shadow-md shadow-cyan-500/10'
                        : 'bg-gray-800/60 border-gray-700/60 text-gray-300 hover:bg-gray-800 hover:border-gray-600'
                    }`}
                    >
                    <div>
                        <div className="font-medium text-white">{acc.label}</div>
                        <div className="text-[11px] text-gray-400 font-mono">{acc.email}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${acc.badgeColor}`}>
                        {acc.role}
                    </span>
                    </button>
                );
                })}
            </div>
        </div>
    )
};
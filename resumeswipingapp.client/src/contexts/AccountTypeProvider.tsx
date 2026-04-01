import { useMemo, useState, type ReactNode } from 'react';
import { AccountTypeContext } from './AccountTypeContext';

type AccountTypeProviderProps = {
    children: ReactNode;
};

export const AccountTypeProvider = ({ children }: AccountTypeProviderProps) => {
    const [accountType, setAccountType] = useState<string | null>(null);

    const value = useMemo(
        () => ({
            accountType,
            setAccountType,
        }),
        [accountType]
    );

    return (
        <AccountTypeContext.Provider value={value}>
            {children}
        </AccountTypeContext.Provider>
    );
};
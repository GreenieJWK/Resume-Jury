import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccountTypeContext } from './AccountTypeContext';

type AccountTypeProviderProps = {
    children: ReactNode;
};

// grabs accountType from localStorage if exists, sets type to null if not
function getLocalState() {
    const accountType = localStorage.getItem('accountType');
    return accountType ? accountType : "null";
}

export const AccountTypeProvider = ({ children }: AccountTypeProviderProps) => {
    const [accountType, setAccountType] = useState<string | null>(getLocalState);

    const value = useMemo(
        () => ({
            accountType,
            setAccountType,
        }),
        [accountType]
    );
    useEffect(() => {
        // update localStorage when accountType changes
        localStorage.setItem('accountType', accountType ? accountType : "null")
    }, [accountType])

    return (
        <AccountTypeContext.Provider value={value}>
            {children}
        </AccountTypeContext.Provider>
    );
};

import { createContext, useContext } from 'react';

type AccountTypeContextValue = {
    accountType: string | null;
    setAccountType: (accountRole: string | null) => void;
};

export const AccountTypeContext = createContext<AccountTypeContextValue | undefined>(undefined);

export const useAccountType = () => {
    const context = useContext(AccountTypeContext);

    if (!context) {
        throw new Error('useAccountType must be used within AccountTypeProvider.');
    }

    return context;
};

// This makes the selected NOC code available to all the compoents wrapped within the provider.
// This works alongside the SelectedNocCodeContext, which defines the shape of the context value and provides a hook for consuming it in child components.
// The code here only manages the state and uses useMemo to optimize the performance by only re-creating the context value object when the selected NOC code changes.

import { useMemo, useState, type ReactNode } from 'react';
import { SelectedNocCodeContext } from './SelectedNocCodeContext';
import type { NocClassificationSearchResultDto } from '../types/noc-classification-search-result-dto';

type SelectedNocCodeProviderProps = {
    children: ReactNode;
};

export const SelectedNocCodeProvider = ({ children }: SelectedNocCodeProviderProps) => {
    const [selectedNocCode, setSelectedNocCodeState] = useState<string | null>(null);
    const [selectedNocTitle, setSelectedNocTitle] = useState<string | null>(null);

    const setSelectedNocCode = (nocCode: string | null) => {
        setSelectedNocCodeState(nocCode);
        setSelectedNocTitle(null);
    };

    const setSelectedNoc = (noc: NocClassificationSearchResultDto | null) => {
        setSelectedNocCodeState(noc?.code ?? null);
        setSelectedNocTitle(noc?.title ?? null);
    };

    const value = useMemo(
        () => ({
            selectedNocCode,
            selectedNocTitle,
            setSelectedNocCode,
            setSelectedNoc,
        }),
        [selectedNocCode, selectedNocTitle]
    );

    return (
        <SelectedNocCodeContext.Provider value={value}>
            {children}
        </SelectedNocCodeContext.Provider>
    );
};
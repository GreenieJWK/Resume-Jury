// This sits in between the resume judge and the NOC code selection, allowing the app to keep track of which NOC code is currently selected by the user.
// The setup is done with React's context API, which provides a way to pass data through the component tree without having to pass props down manually at every level.
// This works alongside the SelectedNocCodeProvider, which manages the state of the selected NOC code.
// The useSelectedNocCode hook is used for the components to access the selected NOC code.

import { createContext, useContext } from 'react';
import type { NocClassificationSearchResultDto } from '../types/noc-classification-search-result-dto';

type SelectedNocCodeContextValue = {
    selectedNocCode: string | null;
    selectedNocTitle: string | null;
    setSelectedNocCode: (nocCode: string | null) => void;
    setSelectedNoc: (noc: NocClassificationSearchResultDto | null) => void;
};

export const SelectedNocCodeContext = createContext<SelectedNocCodeContextValue | undefined>(undefined);

export const useSelectedNocCode = () => {
    const context = useContext(SelectedNocCodeContext);

    if (!context) {
        throw new Error('useSelectedNocCode must be used within SelectedNocCodeProvider.');
    }

    return context;
};
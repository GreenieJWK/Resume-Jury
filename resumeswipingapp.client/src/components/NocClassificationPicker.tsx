// The component that allows users to search and select a NOC classification code.
// The selected NOC code can be used as a filter for the resume swiping/judging process.
// The value is passed up to the parent component via the onSelectedNocCodeChange callback,
// which can be used to update the selected NOC code in the context or state of the parent component.

import { useEffect, useState, type FormEvent } from 'react';
import type { NocClassificationSearchResultDto } from '../types/noc-classification-search-result-dto';
import NocClassificationService from '../services/NocClassificationService';

type NocClassificationPickerProps = {
    onSelectedNocCodeChange?: (nocCode: string | null) => void;
    onSelectedNocChange?: (noc: NocClassificationSearchResultDto | null) => void;
    initialSelectedNoc?: NocClassificationSearchResultDto | null;
};

const NocClassificationPicker = ({
    onSelectedNocCodeChange,
    onSelectedNocChange,
    initialSelectedNoc = null,
}: NocClassificationPickerProps) => {
    const [keywords, setKeywords] = useState('');
    const [results, setResults] = useState<NocClassificationSearchResultDto[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number>(-1);
    //const [selected, setSelected] = useState<NocClassificationSearchResultDto | null>(initialSelectedNoc);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        //setSelected(initialSelectedNoc);

        // Keep visual highlight in sync with parent state.
        if (!initialSelectedNoc) {
            setSelectedIndex(-1);
            return;
        }

        const index = results.findIndex((r) => r.code === initialSelectedNoc.code);
        setSelectedIndex(index);
    }, [initialSelectedNoc, results]);

    useEffect(() => {
        if (selectedIndex < 0 || selectedIndex >= results.length) {
            return;
        }

        const picked = results[selectedIndex];
        //setSelected(picked);
        onSelectedNocCodeChange?.(picked.code);
        onSelectedNocChange?.(picked);
    }, [selectedIndex, results, onSelectedNocCodeChange, onSelectedNocChange]);

    const handleSearch = async () => {
        const trimmed = keywords.trim();
        if (!trimmed) {
            setResults([]);
            setSelectedIndex(-1);
            return;
        }

        setIsSearching(true);
        try {
            const data = await NocClassificationService.searchLevel5ByDefinition(trimmed);
            setResults(data);
            setSelectedIndex(data.length > 0 ? 0 : -1); // keep state aligned with visible first highlight
        } finally {
            setIsSearching(false);
        }
    };

    const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void handleSearch();
    };

    const handleClear = () => {
        //setSelected(null);
        setSelectedIndex(-1);
        onSelectedNocCodeChange?.(null);
        onSelectedNocChange?.(null);
    };

    const highlighted = selectedIndex >= 0 && selectedIndex < results.length
        ? results[selectedIndex]
        : null;

    return (
        <div className="card p-3 w-100">
            <form className="mb-2 w-100" onSubmit={handleSearchSubmit}>
                <div className="mb-2">
                    <label className="form-label mb-1">Search and select occupation classification:</label>
                    <input
                        type="text"
                        className="form-control"
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        placeholder="Enter keywords"
                    />
                </div>

                <div className="mb-2">
                    <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        disabled={isSearching}
                    >
                        {isSearching ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>

            <div className="mb-2 w-100">
                <label className="form-label mb-1">Results</label>
                <select
                    className="form-select w-100"
                    size={8}
                    value={selectedIndex >= 0 ? String(selectedIndex) : ''}
                    onChange={(e) => setSelectedIndex(Number(e.target.value))}
                >
                    {results.map((item, index) => (
                        <option key={item.code} value={index} title={`${item.code} - ${item.title}`}>
                            {item.title}
                        </option>
                    ))}
                </select>

                <div className="alert alert-light border mt-2 mb-0 py-2 small text-wrap text-break">
                    {highlighted
                        ? `${highlighted.title}`
                        : 'Select a result to view the full title.'}
                </div>
            </div>

            <div className="mb-2">
                <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={handleClear}
                >
                    Clear
                </button>
            </div>

            {/*<div>*/}
            {/*    <span className="fw-semibold">Selected: </span>*/}
            {/*    <span>{selected ? `${selected.title}` : 'None'}</span>*/}
            {/*</div>*/}
        </div>
    );
};

export default NocClassificationPicker;
import NocClassificationPicker from './NocClassificationPicker';
import { useSelectedNocCode } from '../contexts/SelectedNocCodeContext';

const NocClassificationPickerWithContext = () => {
    const { setSelectedNoc } = useSelectedNocCode();

    return (
        <NocClassificationPicker onSelectedNocChange={setSelectedNoc} />
    );
};

export default NocClassificationPickerWithContext;
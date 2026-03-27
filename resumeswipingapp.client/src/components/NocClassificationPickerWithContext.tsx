import NocClassificationPicker from './NocClassificationPicker';
import { useSelectedNocCode } from '../contexts/SelectedNocCodeContext';

const NocClassificationPickerWithContext = () => {
    const { setSelectedNocCode } = useSelectedNocCode();

    return (
        <NocClassificationPicker onSelectedNocCodeChange={setSelectedNocCode} />
    );
};

export default NocClassificationPickerWithContext;
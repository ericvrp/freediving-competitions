import { SelectGeneric, Selectable } from "@/components/select-generic";
import { VoiceSelectables } from "@/types/Voice";

const VoiceSelect = ({
  onSelect,
  defaultValue,
}: {
  onSelect: (voice: Selectable) => void;
  defaultValue: string;
}) => {
  return (
    <SelectGeneric
      selectables={VoiceSelectables}
      onSelect={onSelect}
      defaultValue={defaultValue}
      placeholder="Select Voice"
    />
  );
};

export default VoiceSelect;

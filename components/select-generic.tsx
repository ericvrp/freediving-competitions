import { sampleFilterSubscriptions } from "@/data/sample-filtersubscriptions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

//
export type Selectable = {
  id: string;
  name: string;
};

//
export const SelectGeneric = ({
  placeholder = "Select...",
  defaultValue = "",
  selectables,
  className = "",
  onSelect,
}: {
  placeholder?: string;
  defaultValue?: string;
  selectables: Selectable[];
  className?: string;
  onSelect: (dayScheduleTemplate: Selectable) => void;
}) => {
  return (
    <Select
      value={defaultValue}
      onValueChange={(id) => {
        const selected = selectables.find((selectable) => selectable.id === id);

        if (!selected) {
          alert("Please select a value");
          return;
        }

        onSelect(selected);
      }}
    >
      <SelectTrigger className={cn("w-fit", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {selectables.map((selectable) => (
          <SelectItem key={selectable.id} value={selectable.id}>
            {selectable.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

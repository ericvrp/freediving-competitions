import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

//
export const SEPERATOR_ID = "---";

//
export type Selectable = {
  id: string;
  name: string;
  disabled?: boolean;
};

//
export const SelectGeneric = ({
  disabled = false,
  placeholder = "Select...",
  defaultValue = "",
  selectables,
  className = "",
  tooltip,
  onSelect,
}: {
  disabled?: boolean;
  placeholder?: string;
  defaultValue?: string;
  selectables: Selectable[];
  className?: string;
  tooltip?: string;
  onSelect: (selectable: Selectable) => void;
}) => {
  return (
    <Select
      disabled={disabled}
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
      {tooltip ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <SelectTrigger className={cn("w-fit", className)}>
              <SelectValue
                placeholder={placeholder}
                className="text-green-500"
              />
            </SelectTrigger>
          </TooltipTrigger>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      ) : (
        <SelectTrigger className={cn("w-fit", className)}>
          <SelectValue placeholder={placeholder} className="text-green-500" />
        </SelectTrigger>
      )}
      <SelectContent>
        {selectables.map((selectable) => {
          return selectable.id === SEPERATOR_ID ? (
            <Separator key={selectable.id} />
          ) : (
            <SelectItem
              key={selectable.id}
              value={selectable.id}
              disabled={selectable.disabled}
            >
              {selectable.name}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
};

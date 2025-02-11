import React from "react";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const MultipleDisciplinesSelector = ({
  selectedDisciplines,
  onSelectedDisciplinesChange,
  disabled = false,
}: {
  selectedDisciplines: string[];
  onSelectedDisciplinesChange: (selectedDisciplines: string[]) => void;
  disabled?: boolean;
}) => {
  const disciplines = {
    time: [{ id: "STA", name: "Static Apnea (STA)" }],
    distance: [
      { id: "DYN", name: "Dynamic (DYN)" },
      { id: "DYNB", name: "Dynamic with Bifins (DYNB)" },
      { id: "DNF", name: "Dynamic No Fins (DNF)" },
    ],
    depth: [
      { id: "FIM", name: "Free Immersion (FIM)" },
      { id: "CWT", name: "Constant Weight (CWT)" },
      { id: "CWTB", name: "Constant Weight with Bifins (CWTB)" },
      { id: "CNF", name: "Constant No Fins (CNF)" },
    ],
  };

  const handleDisciplineToggle = (disciplineId: string) => {
    const newSelectedDisciplines = selectedDisciplines.includes(disciplineId)
      ? selectedDisciplines.filter((id) => id !== disciplineId)
      : [...selectedDisciplines, disciplineId];

    onSelectedDisciplinesChange(newSelectedDisciplines);
  };

  return (
    <Select disabled={disabled}>
      <SelectTrigger className="w-fit">
        <SelectValue placeholder="Disciplines" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(disciplines).map(([group, groupDisciplines]) => (
          <SelectGroup key={group}>
            <SelectLabel className="capitalize">
              {group} Disciplines
            </SelectLabel>
            {groupDisciplines.map((discipline) => (
              <div
                key={discipline.id}
                className="relative flex items-center space-x-2 p-2 hover:bg-accent cursor-pointer"
                onClick={() => handleDisciplineToggle(discipline.id)}
              >
                <Checkbox
                  checked={selectedDisciplines.includes(discipline.id)}
                  onCheckedChange={() => handleDisciplineToggle(discipline.id)}
                  className="mr-2"
                />
                <label className="flex-1 cursor-pointer">
                  {discipline.name}
                </label>
              </div>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
};

export default MultipleDisciplinesSelector;

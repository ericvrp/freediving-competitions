"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface TrainingCategoryProps {
  categories: string[];
  defaultCategory: string;
  onChange: (category: string) => void;
}

export function TrainingCategory({
  categories,
  defaultCategory,
  onChange,
}: TrainingCategoryProps) {
  // console.log("categories", categories);

  const [open, setOpen] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [newCategory, setNewCategory] = React.useState("");
  const [value, setValue] = React.useState(defaultCategory);
  const [allCategories, setAllCategories] = React.useState(categories);

  const handleSelect = (selectedValue: string) => {
    if (selectedValue === "new-category") {
      setDialogOpen(true);
      return;
    }
    setValue(selectedValue);
    onChange(selectedValue);
    setOpen(false);
  };

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      const updatedCategories = [newCategory, ...allCategories];
      setAllCategories(updatedCategories);
      setValue(newCategory);
      onChange(newCategory);
      setDialogOpen(false);
      setNewCategory("");
    }
  };

  const handleRemoveCategory = () => {
    setValue("");
    onChange("");
    setConfirmOpen(false);
  };

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-[200px] justify-between truncate"
          >
            {value || "Select category"}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[200px]">
          <DropdownMenuItem
            onSelect={() => handleSelect("new-category")}
            className="flex items-center"
          >
            <Plus className="mr-2 h-4 w-4" />
            New category...
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => setConfirmOpen(true)}
            className="flex items-center text-red-500"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Remove category
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {allCategories.map((category) => (
            <DropdownMenuItem
              key={category}
              onSelect={() => handleSelect(category)}
              className="flex items-center"
            >
              <Check
                className={cn(
                  "mr-2 h-4 w-4",
                  value === category ? "opacity-100" : "opacity-0"
                )}
              />
              <span className="truncate">{category}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Category</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Enter new category..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!newCategory.trim()} onClick={handleAddCategory}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove the current category?
              <br />
              This action cannot be undone!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleRemoveCategory}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

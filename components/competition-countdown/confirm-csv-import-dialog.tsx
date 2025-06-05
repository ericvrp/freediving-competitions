"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmCsvImportDialogProps {
  onOpenChange: (open: boolean) => void;
  onConfirm: (mode: "merge" | "overwrite") => void;
}

export function ConfirmCsvImportDialog({
  onOpenChange,
  onConfirm,
}: ConfirmCsvImportDialogProps) {
  return (
    <AlertDialog open={true} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Import New Starts</AlertDialogTitle>
          <AlertDialogDescription>
            There are existing starts. Are you sure you want to continue?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => onConfirm("merge")}>
            Yes, merge
          </AlertDialogAction>
          <AlertDialogAction
            onClick={() => onConfirm("overwrite")}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Yes, overwrite
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

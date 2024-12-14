"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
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

interface DeleteLastStartButtonProps {
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: () => void;
}

export function DeleteLastStartAlertDialog({
  onOpenChange,
  onConfirm,
}: DeleteLastStartButtonProps) {
  const handleDeleteLastStart = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <AlertDialog open={true} onOpenChange={onOpenChange}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Delete Last</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action will permanently remove the last start from the list.
            This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDeleteLastStart}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Yes, delete last start!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

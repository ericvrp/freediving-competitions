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

interface DeleteAllStartsButtonProps {
  onDeleteAllStarts: () => void;
  disabled: boolean;
}

export function DeleteAllStartsButton({
  onDeleteAllStarts,
  disabled,
}: DeleteAllStartsButtonProps) {
  const [isDeleteAllDialogOpen, setIsDeleteAllDialogOpen] = useState(false);

  const handleDeleteAllStarts = () => {
    onDeleteAllStarts();
    setIsDeleteAllDialogOpen(false);
  };

  return (
    <AlertDialog
      open={isDeleteAllDialogOpen}
      onOpenChange={setIsDeleteAllDialogOpen}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={disabled}>
          Delete All
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action will permanently remove all starts from the list. This
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDeleteAllStarts}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Yes, delete them all!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

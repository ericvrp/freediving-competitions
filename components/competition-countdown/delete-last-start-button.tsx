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
  onDeleteLastStart: () => void;
  disabled: boolean;
}

export function DeleteLastStartButton({
  onDeleteLastStart,
  disabled,
}: DeleteLastStartButtonProps) {
  const [isDeleteLastDialogOpen, setIsDeleteLastDialogOpen] = useState(false);

  const handleDeleteLastStart = () => {
    onDeleteLastStart();
    setIsDeleteLastDialogOpen(false);
  };

  return (
    <AlertDialog
      open={isDeleteLastDialogOpen}
      onOpenChange={setIsDeleteLastDialogOpen}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={disabled}>
          Delete Last
        </Button>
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
            Yes, delete last one!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

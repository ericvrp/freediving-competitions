"use client";

import { useRef, useState } from "react";
import { FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type OfficialTop } from "@/types/OfficialTop";
import { importOfficialTopsFromCSV } from "@/lib/import-official-tops";
import { ConfirmCsvImportDialog } from "./confirm-csv-import-dialog";

interface CompetitionCountdownImportButtonProps {
  setOfficialTops: (officialTops: OfficialTop[]) => Promise<void>;
  existingStartsCount?: number;
  onImportComplete?: () => void;
  // autoTrigger prop is removed
}

export function CompetitionCountdownImportButton({
  setOfficialTops,
  existingStartsCount = 0,
  onImportComplete,
}: CompetitionCountdownImportButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingImportTops, setPendingImportTops] = useState<
    OfficialTop[] | null
  >(null);

  // useEffect for autoTrigger is removed

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      onImportComplete?.();
      return;
    }

    try {
      const newOfficialTops = await importOfficialTopsFromCSV(file);

      if (existingStartsCount > 0) {
        setPendingImportTops(newOfficialTops);
        setShowConfirmDialog(true);
      } else {
        await setOfficialTops(newOfficialTops);
        onImportComplete?.();
      }
    } catch (error) {
      alert("Error processing CSV file: " + error);
      onImportComplete?.(); // Call on error too
    } finally {
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleFileSelect}
      />
      {/* Expose the ref for programmatic click from parent */}
      {/* The actual button is still part of this component for standalone use */}
      <Button
        onClick={() => fileInputRef.current?.click()}
        variant="outline"
        // Add a ref to the button itself if needed, but fileInputRef is for the input
      >
        <FileUp className="mr-2 h-4 w-4" />
        Import from CSV
      </Button>

      {showConfirmDialog && pendingImportTops && (
        <ConfirmCsvImportDialog
          onOpenChange={(open) => {
            setShowConfirmDialog(open);
            if (!open) {
              setPendingImportTops(null);
              onImportComplete?.(); // Call when confirm dialog is cancelled
            }
          }}
          onConfirm={async (mode: "merge" | "overwrite") => {
            // mode will always be overwrite here
            await setOfficialTops(pendingImportTops!); // pendingImportTops is guaranteed to be non-null here
            setShowConfirmDialog(false);
            setPendingImportTops(null);
            onImportComplete?.(); // Call after successful confirmation
          }}
        />
      )}
    </>
  );
}

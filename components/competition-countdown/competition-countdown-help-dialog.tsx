"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EMOJI } from "@/lib/constants";
import { useState } from "react";
import {
  PlusCircle,
  FilePenLine,
  MinusCircle,
  Trash2,
  FileUp,
} from "lucide-react";

export function CompetitionCountdownHelpDialog() {
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);

  return (
    <Dialog open={isHelpDialogOpen} onOpenChange={setIsHelpDialogOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsHelpDialogOpen(true)}
            >
              {EMOJI.HELP}
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Help about Competition Countdown</TooltipContent>
      </Tooltip>

      <DialogContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        className="max-w-screen-lg max-h-[80vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Countdown Help</DialogTitle>
          <DialogDescription>
            This tool helps you manage and automate the countdown process for
            freediving competitions, ensuring smooth, accurate, and stress-free
            event organization. Here&apos;s how to use it effectively...
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <h1 className="font-bold">1. Starting the Countdown</h1>
            <div className="px-8">
              <span className="font-bold">Add Starts</span>
              <ol style={{ listStyleType: "numeric" }} className="px-8">
                <li>Click the menu icon (top-right).</li>
                <li>
                  Select <PlusCircle className="inline h-4 w-4 mr-2" />
                  <span className="font-bold">{'"Add Starts"'}</span> under the
                  Management section.
                </li>
                <li>
                  A pop-up will appear allowing you to configure start times.
                </li>
              </ol>
            </div>
          </section>

          <section>
            <h1 className="font-bold">2. Adding Starts</h1>
            <div className="px-8">
              <h2 className="font-bold">Method 1: Manual Configuration</h2>
              <ul style={{ listStyleType: "disc" }} className="px-8">
                <li>
                  <span className="font-bold">First Official Top:</span> Set the
                  exact date and time for the first start. This will serve as
                  the baseline for all upcoming intervals.
                </li>
                <li>
                  <span className="font-bold">Number of Start Times:</span>{" "}
                  Indicate how many start times you need for the session.
                </li>
                <li>
                  <span className="font-bold">Interval (minutes):</span> Define
                  the time gap between each start.
                </li>
                <li>
                  <span className="font-bold">Number of Zones:</span> Choose how
                  many parallel zones or lanes you need (1-10). Each zone
                  represents a separate competition area.
                </li>
                <li>
                  <span className="font-bold">Breaks:</span> Toggle automatic
                  break insertion. When enabled, configure break frequency and
                  duration. Breaks are marked with a customizable text (click to
                  edit) in the highest zone number of each break slot.
                </li>
                <li>
                  <span className="font-bold">Safety Check:</span> When adding
                  starts, if the first new start time is not later than the last
                  existing start, you&apos;ll receive a confirmation prompt.
                  This helps prevent accidental scheduling conflicts.
                </li>
              </ul>

              <div className="mt-4">
                <h2 className="font-bold">Method 2: CSV Import</h2>
                <ul style={{ listStyleType: "disc" }} className="px-8">
                  <li>
                    Click the menu icon and select{" "}
                    <FileUp className="inline h-4 w-4 mr-2" />
                    <span className="font-bold">{'"Import from CSV"'}</span>.
                  </li>
                  <li>
                    The CSV file should contain the required start information.
                  </li>
                  <li>
                    If you already have starts configured, you&apos;ll be asked
                    to confirm before the import replaces existing starts.
                  </li>
                  <li>
                    The system will validate the CSV content before importing.
                  </li>
                </ul>
              </div>
            </div>
            <div className="px-8">
              <span className="font-bold">⚡ Pro Tip:</span> This structure
              helps account for judge resets, safety checks, and competitor
              rotation.
            </div>
          </section>

          <section>
            <h1 className="font-bold">3. Managing Starts</h1>
            <ul style={{ listStyleType: "disc" }} className="px-8">
              <li>
                Starts are displayed in a chronological table with columns for:
                <ul className="pl-8" style={{ listStyleType: "circle" }}>
                  <li>
                    <span className="font-bold">Official Top:</span> The
                    scheduled competition time
                  </li>
                  <li>
                    <span className="font-bold">Zone:</span> The designated
                    area/lane number for the start
                  </li>
                  <li>
                    <span className="font-bold">Athlete:</span> The
                    competitor&apos;s name
                  </li>
                </ul>
              </li>
              <li>
                The countdown at the top will indicate the time remaining until
                the next start time.
              </li>
              <li>
                When multiple athletes are scheduled to start at the same time,
                they will all be displayed together in a table format showing
                their respective zones.
              </li>
              <li>
                <span className="font-bold">Highlight:</span> The next active
                starts are highlighted in green for clear visibility. All starts
                sharing the same time as the next active start will be
                highlighted together.
              </li>
            </ul>
          </section>

          <section>
            <h1 className="font-bold">4. Modifying the Schedule</h1>
            <ul style={{ listStyleType: "disc" }} className="px-8">
              <li>
                <FilePenLine className="inline h-4 w-4 mr-2" />
                <span className="font-bold">Edit Last Start:</span> Adjust the
                most recent start&apos;s time, zone, or athlete name. When
                editing a zone, you&apos;ll have the option to update either
                just the current start or all starts with the same original
                zone.
              </li>
              <li>
                <MinusCircle className="inline h-4 w-4 mr-2" />
                <span className="font-bold">Delete Last Start:</span> Remove the
                last scheduled start in case of errors.
              </li>
              <li>
                <Trash2 className="inline h-4 w-4 mr-2" />
                <span className="font-bold">Delete All Starts:</span> Clear the
                entire schedule (use with caution).
              </li>
            </ul>
            <span className="font-bold">🚨 Danger Zone:</span> Deleting starts
            is irreversible – ensure accuracy before confirming.
          </section>

          <section>
            <h1 className="font-bold">5. Additional Features & Settings</h1>
            <ul style={{ listStyleType: "disc" }} className="px-8">
              <li>
                <span className="font-bold">Mute/Unmute Sound:</span> Toggle
                audio announcements on or off via the menu. A toast message will
                confirm the sound status (muted or unmuted). When muted, a
                larger, prominent red &#34;MUTED&#34; indicator with an icon
                will also appear on the main countdown display.
              </li>
              <li>
                <span className="font-bold">Testing 1, 2, 3:</span> Use this
                feature to simulate and test the countdown for smooth execution.
              </li>
              <li>
                <span className="font-bold">Hide Past Official Tops:</span> Once
                a start has passed, it can automatically disappear to reduce
                clutter.
              </li>
              <li>
                <span className="font-bold">Show Official Top Changes:</span>{" "}
                Toggle to display any modifications made to the original
                official top times, helping track schedule adjustments.
              </li>
              <li>
                <span className="font-bold">Show Breaks:</span> Toggle to
                display or hide break rows in the schedule. Breaks are still
                part of the timing; this only controls their display.
              </li>
              <li>
                <span className="font-bold">Prevent Device Sleep:</span> When
                enabled, keeps your device awake during active countdowns to
                ensure uninterrupted timing (browser support required).
              </li>
            </ul>
          </section>

          <section>
            <h1 className="font-bold">6. Live Countdown</h1>
            <ul style={{ listStyleType: "disc" }} className="px-8">
              <li>
                The live countdown timer keeps competitors and organizers
                aligned with real-time progress.
              </li>
              <li>
                During breaks, the countdown reflects the duration until the
                next active start.
              </li>
            </ul>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

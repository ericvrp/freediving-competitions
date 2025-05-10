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
import { PlusCircle, FilePenLine, MinusCircle, Trash2 } from "lucide-react";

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
            event organization. Here’s how to use it effectively...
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
            <h1 className="font-bold">2. Configuring Starts</h1>
            <ul style={{ listStyleType: "disc" }} className="px-8">
              <li>
                <span className="font-bold">First Official Top:</span> Set the
                exact date and time for the first start. This will serve as the
                baseline for all upcoming intervals.
              </li>
              <li>
                <span className="font-bold">Number of Starts:</span> Indicate
                how many starts you need for the session.
              </li>
              <li>
                <span className="font-bold">Interval (minutes):</span> Define
                the time gap between each start.
              </li>
              <li>
                <span className="font-bold">Breaks:</span> Toggle this checkbox
                to enable or disable automatic break insertion (enabled by
                default).
              </li>
              <li>
                <span className="font-bold">Break every # starts:</span> If
                Breaks are enabled, specify how often breaks should occur (e.g.,
                every 10 starts). This field is hidden if Breaks are disabled.
              </li>
              <li>
                <span className="font-bold">Break (minutes):</span> If Breaks
                are enabled, set the duration for each break. This field is
                hidden if Breaks are disabled.
              </li>
            </ul>
            <span className="font-bold">⚡ Pro Tip:</span> This structure helps
            account for judge resets, safety checks, and competitor rotation.
          </section>

          <section>
            <h1 className="font-bold">3. Managing Starts</h1>
            <ul style={{ listStyleType: "disc" }} className="px-8">
              <li>
                {
                  "After configuring the starts, you will see them listed chronologically with columns for 'Official Top', 'Zone', and 'Athlete'."
                }
              </li>
              <li>
                The countdown at the top will indicate the time remaining until
                the next start.
              </li>
              <li>
                <span className="font-bold">Highlight:</span> The next
                competitor is highlighted in green for clear visibility.
              </li>
            </ul>
          </section>

          <section>
            <h1 className="font-bold">4. Modifying the Schedule</h1>
            <ul style={{ listStyleType: "disc" }} className="px-8">
              <li>
                <FilePenLine className="inline h-4 w-4 mr-2" />
                <span className="font-bold">Edit Last Start:</span> Adjust the
                most recent start if needed.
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
                <span className="font-bold">Show Official Top Offsets:</span>{" "}
                (Description to be added - Toggles display of time offsets for
                official tops).
              </li>
              <li>
                <span className="font-bold">Prevent Device Sleep:</span>{" "}
                (Description to be added - Prevents the device from sleeping
                during active countdowns, if supported by the browser).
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

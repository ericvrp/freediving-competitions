"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"; // Importing shadcn table components
import { useCompetitionCountdown } from "@/hooks/use-competition-countdown";

export default function CompetitionCountdownPage() {
  const competitionCountdown = useCompetitionCountdown();

  return (
    <>
      <div className="flex items-center gap-2">
        <Input
          type="number"
          id="intervalMinutes"
          min={5}
          max={30}
          value={competitionCountdown.intervalMinutes}
          onChange={(event) =>
            competitionCountdown.setIntervalMinutes(Number(event.target.value))
          }
          className="w-fit"
        />
        <Label>Minutes Interval</Label>
        <Button
          onClick={() =>
            competitionCountdown.setOfficialTops([
              ...competitionCountdown.officialTops,
              {
                timestamp: new Date(
                  Date.now() +
                    (competitionCountdown.officialTops.length + 1) *
                      competitionCountdown.intervalMinutes *
                      60 *
                      1000
                ).toISOString(),
                name: `Number #${competitionCountdown.officialTops.length + 1}`,
              },
            ])
          }
        >
          Add Official Top
        </Button>
        <Button
          onClick={() =>
            competitionCountdown.setOfficialTops(
              competitionCountdown.officialTops.slice(
                0,
                competitionCountdown.officialTops.length - 1
              )
            )
          }
        >
          Delete last Official Top
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Timestamp</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {competitionCountdown.officialTops.map((top, index) => (
            <TableRow key={index}>
              <TableCell>{top.name}</TableCell>
              <TableCell>{new Date(top.timestamp).toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {/* <pre>{JSON.stringify(competitionCountdown, null, 2)}</pre> */}
    </>
  );
}

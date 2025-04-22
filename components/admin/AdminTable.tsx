import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminData } from "@/lib/admin-data";

interface AdminTableProps {
  adminData: AdminData;
}

export default function AdminTable({ adminData }: AdminTableProps) {
  return (
    <Table>
      {/* <TableCaption>Admin Dashboard Statistics</TableCaption> */}
      <TableHeader>
        <TableRow>
          <TableHead>Metric</TableHead>
          <TableHead className="text-right">Count</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Object.entries(adminData).map(([key, value]) => (
          <TableRow
            key={key}
            className={
              key === "service_queue" && value !== 1 ? "text-red-500" : ""
            }
          >
            <TableCell className="font-medium">{key}</TableCell>
            <TableCell className="text-right">{value ?? "N/A"}</TableCell>{" "}
            {/* Handle null values */}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

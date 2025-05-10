"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useSWRConfig } from "swr"; // Import useSWRConfig
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Eye, EyeOff } from "lucide-react";
import { Database } from "@/lib/db/database.types"; // Assuming this is the correct path
import { DateTimeStringtoLocaleStringWithoutSeconds } from "@/lib/dates"; // Import the date formatting function

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

const NotificationsPage = () => {
  const { user, userStateFetched } = useAuth(); // Changed loading: authLoading to userStateFetched
  const router = useRouter();
  const supabase = createClient();
  const { mutate } = useSWRConfig(); // Get the mutate function

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    []
  );

  useEffect(() => {
    if (userStateFetched && !user) {
      // Use userStateFetched
      router.push("/login?redirect=/notifications"); // Or your login page
    }
  }, [user, userStateFetched, router]); // Update dependency array

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }
        setNotifications(data || []);
      } catch (error: any) {
        console.error("Error fetching notifications:", error);
        toast.error(
          `Failed to fetch notifications: ${error.message || "Unknown error"}`
        );
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchNotifications();
    }
  }, [user, supabase]);

  const handleToggleRead = async (id: string, currentIsRead: boolean) => {
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: !currentIsRead })
        .eq("id", id)
        .eq("user_id", user!.id); // Ensure user can only update their own

      if (error) throw error;

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: !currentIsRead } : n))
      );
      toast.success(
        `Notification marked as ${!currentIsRead ? "read" : "unread"}`
      );
      // Trigger SWR revalidation for the sidebar count
      if (user?.id) {
        mutate(`/api/unread-notifications-count/${user.id}`);
      }
    } catch (error: any) {
      console.error("Error updating notification:", error);
      toast.error(
        `Failed to update notification: ${error.message || "Unknown error"}`
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this notification?")) return;
    try {
      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("id", id)
        .eq("user_id", user!.id); // Ensure user can only delete their own

      if (error) throw error;

      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success("Notification deleted");
      // Trigger SWR revalidation for the sidebar count
      if (user?.id) {
        mutate(`/api/unread-notifications-count/${user.id}`);
      }
    } catch (error: any) {
      console.error("Error deleting notification:", error);
      toast.error(
        `Failed to delete notification: ${error.message || "Unknown error"}`
      );
    }
  };

  const handleDeleteAllRead = async () => {
    if (!confirm("Are you sure you want to delete all read notifications?"))
      return;
    try {
      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("user_id", user!.id)
        .eq("is_read", true);

      if (error) throw error;

      setNotifications((prev) => prev.filter((n) => !n.is_read));
      toast.success("All read notifications deleted");
      // Trigger SWR revalidation for the sidebar count
      if (user?.id) {
        mutate(`/api/unread-notifications-count/${user.id}`);
      }
    } catch (error: any) {
      console.error("Error deleting read notifications:", error);
      toast.error(
        `Failed to delete read notifications: ${
          error.message || "Unknown error"
        }`
      );
    }
  };

  const handleDeleteAll = async () => {
    if (
      !confirm(
        "Are you sure you want to delete ALL notifications? This cannot be undone."
      )
    )
      return;
    try {
      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("user_id", user!.id);

      if (error) throw error;

      setNotifications([]);
      toast.success("All notifications deleted");
      // Trigger SWR revalidation for the sidebar count
      if (user?.id) {
        mutate(`/api/unread-notifications-count/${user.id}`);
      }
    } catch (error: any) {
      console.error("Error deleting all notifications:", error);
      toast.error(
        `Failed to delete all notifications: ${
          error.message || "Unknown error"
        }`
      );
    }
  };

  if (!userStateFetched) {
    // Check if user state is still being fetched
    return (
      <div className="container mx-auto p-4">
        <p>Loading user information...</p>
      </div>
    );
  }
  // If userStateFetched is true and there's no user, the useEffect above should have redirected.
  // If there is a user, we proceed to check the notifications loading state.

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <>
      {" "}
      {/* Removed container div and h1 */}
      {/* <h1 className="text-2xl font-bold mb-4">Your Notifications</h1> */}
      <div className="mb-4 flex space-x-2">
        <Button
          onClick={handleDeleteAllRead}
          variant="outline"
          disabled={notifications.filter((n) => n.is_read).length === 0}
        >
          Delete All Read
        </Button>
        <Button
          onClick={handleDeleteAll}
          variant="destructive"
          disabled={notifications.length === 0}
        >
          Delete All Notifications
        </Button>
      </div>
      {notifications.length === 0 ? (
        <p>You have no notifications.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {/* <TableHead className="w-[50px]">Select</TableHead> */}
              <TableHead>When</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Channels</TableHead>{" "}
              {/* Added Channels column header */}
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {notifications.map((notification) => (
              <TableRow
                key={notification.id}
                className={notification.is_read ? "opacity-70" : ""}
              >
                {/* <TableCell>
                  <Checkbox
                    checked={selectedNotifications.includes(notification.id)}
                    onCheckedChange={(checked) => {
                      setSelectedNotifications((prev) =>
                        checked
                          ? [...prev, notification.id]
                          : prev.filter((id) => id !== notification.id)
                      );
                    }}
                  />
                </TableCell> */}
                <TableCell>
                  {DateTimeStringtoLocaleStringWithoutSeconds(
                    notification.created_at
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  {notification.title}
                </TableCell>
                <TableCell className="max-w-xs truncate">
                  {notification.content?.substring(0, 100)}
                  {notification.content &&
                    notification.content.length > 100 &&
                    "..."}
                </TableCell>
                <TableCell>
                  {/* Display channels_attempted, joined by a comma if it's an array */}
                  {Array.isArray(notification.channels_attempted)
                    ? notification.channels_attempted.join(", ")
                    : notification.channels_attempted}
                </TableCell>
                <TableCell>
                  {notification.is_read ? "Read" : "Unread"}
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      handleToggleRead(notification.id, notification.is_read)
                    }
                    title={
                      notification.is_read ? "Mark as Unread" : "Mark as Read"
                    }
                  >
                    {notification.is_read ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                  {notification.link_to && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(notification.link_to!)}
                    >
                      View
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(notification.id)}
                    title="Delete Notification"
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </> // Removed container div
  );
};

export default NotificationsPage;

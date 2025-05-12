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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  // DialogClose, // Not explicitly needed for the main dialog close if actions handle it
} from "@/components/ui/dialog"; // Import Dialog components
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter as AlertDialogFooterComponent, // Alias to avoid naming conflict
  AlertDialogHeader,
  AlertDialogTitle as AlertDialogHeaderTitle, // Alias for clarity
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"; // Import AlertDialog components
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Eye, EyeOff, ExternalLink } from "lucide-react"; // Import ExternalLink icon
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"; // Import Tabs components
import DOMPurify from "isomorphic-dompurify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"; // Import Card components
import { Database } from "@/lib/db/database.types"; // Assuming this is the correct path
import { DateTimeStringtoLocaleStringWithoutSeconds } from "@/lib/dates"; // Import the date formatting function

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

const NotificationsPage = () => {
  const { user, userStateFetched } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const { mutate } = useSWRConfig();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotificationDetail, setSelectedNotificationDetail] =
    useState<Notification | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  useEffect(() => {
    if (userStateFetched && !user) {
      router.push("/login?redirect=/notifications");
    }
  }, [user, userStateFetched, router]);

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
        .eq("user_id", user!.id);

      if (error) throw error;

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: !currentIsRead } : n))
      );
      toast.success(
        `Notification marked as ${!currentIsRead ? "read" : "unread"}`
      );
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
    // Confirmation is now handled by AlertDialog
    try {
      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("id", id)
        .eq("user_id", user!.id);

      if (error) throw error;

      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success("Notification deleted");
      if (user?.id) {
        mutate(`/api/unread-notifications-count/${user.id}`);
      }
      setIsDetailDialogOpen(false); // Close main dialog on successful delete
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
    return (
      <div className="container mx-auto p-4">
        <p>Loading user information...</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <>
      {/* Adjusted flex container to allow wrapping */}
      <div className="mb-4 flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={async () => {
              try {
                const { error } = await supabase
                  .from("notifications")
                  .update({ is_read: true })
                  .eq("user_id", user!.id)
                  .eq("is_read", false); // Only update unread ones

                if (error) throw error;

                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, is_read: true }))
                );
                toast.success("All notifications marked as read");
                if (user?.id) {
                  mutate(`/api/unread-notifications-count/${user.id}`);
                }
              } catch (error: any) {
                console.error("Error marking all as read:", error);
                toast.error(
                  `Failed to mark all as read: ${
                    error.message || "Unknown error"
                  }`
                );
              }
            }}
            variant="outline"
            disabled={notifications.filter((n) => !n.is_read).length === 0}
          >
            {/* Add Check icon */}
            <Eye className="mr-2 h-4 w-4" /> Mark All as Read
          </Button>
          <Button
            onClick={async () => {
              try {
                const { error } = await supabase
                  .from("notifications")
                  .update({ is_read: false })
                  .eq("user_id", user!.id)
                  .eq("is_read", true); // Only update read ones

                if (error) throw error;

                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, is_read: false }))
                );
                toast.success("All notifications marked as unread");
                if (user?.id) {
                  mutate(`/api/unread-notifications-count/${user.id}`);
                }
              } catch (error: any) {
                console.error("Error marking all as unread:", error);
                toast.error(
                  `Failed to mark all as unread: ${
                    error.message || "Unknown error"
                  }`
                );
              }
            }}
            variant="outline"
            disabled={notifications.filter((n) => n.is_read).length === 0}
          >
            {/* Add EyeOff icon */}
            <EyeOff className="mr-2 h-4 w-4" /> Mark All as Unread
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleDeleteAllRead}
            variant="outline"
            disabled={notifications.filter((n) => n.is_read).length === 0}
          >
            {/* Add Trash2 icon */}
            <Trash2 className="mr-2 h-4 w-4" /> Delete All Read
          </Button>
          <Button
            onClick={handleDeleteAll}
            variant="destructive"
            disabled={notifications.length === 0}
          >
            {/* Add Trash2 icon */}
            <Trash2 className="mr-2 h-4 w-4" /> Delete All Notifications
          </Button>
        </div>
      </div>
      {notifications.length === 0 ? (
        <p>You have no notifications.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Channels</TableHead>
              <TableHead>Status</TableHead>
              {/* <TableHead className="text-right">Actions</TableHead> */}{" "}
              {/* Actions column removed */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {notifications.map((notification) => (
              <TableRow
                key={notification.id}
                className={`${
                  notification.is_read ? "opacity-70" : ""
                } cursor-pointer`}
                onClick={async () => {
                  // If notification is unread, mark it as read and update the detail state accordingly
                  if (!notification.is_read && user?.id) {
                    await handleToggleRead(notification.id, false);
                    setSelectedNotificationDetail({
                      ...notification,
                      is_read: true,
                    });
                  } else {
                    setSelectedNotificationDetail(notification);
                  }
                  setIsDetailDialogOpen(true);
                }}
              >
                <TableCell>
                  {DateTimeStringtoLocaleStringWithoutSeconds(
                    notification.created_at
                  )}
                </TableCell>
                <TableCell className="font-medium">
                  {notification.title}
                </TableCell>
                <TableCell>
                  {Array.isArray(notification.channels_attempted)
                    ? notification.channels_attempted.join(", ")
                    : notification.channels_attempted}
                </TableCell>
                <TableCell>
                  {notification.is_read ? "Read" : "Unread"}
                </TableCell>
                {/* Actions cell removed */}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {selectedNotificationDetail && (
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-xl">
            <DialogHeader>
              <DialogDescription>
                {/* Removed Received line from here */}
                {/* Removed Status line from here */}
                {/* Removed Channels line from here */}
              </DialogDescription>
            </DialogHeader>
            {/* Tabs and Card Content */}
            <Tabs defaultValue="email" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger
                  value="email"
                  disabled={
                    !selectedNotificationDetail?.channels_attempted?.includes(
                      "email"
                    )
                  }
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                >
                  Email
                </TabsTrigger>
                <TabsTrigger
                  value="push"
                  disabled={
                    !selectedNotificationDetail?.channels_attempted?.includes(
                      "push"
                    )
                  }
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                >
                  Push
                </TabsTrigger>
              </TabsList>
              {/* The content is now directly here, not in a separate Card for each tab,
                  as we only display one content block based on the notification.
                  If we were to have different content PER TAB, we'd use TabsContent.
                  For now, the title and content are below the TabsList.
              */}
              <TabsContent value="email" className="mt-4">
                <h4 className="font-semibold text-lg">
                  {selectedNotificationDetail.title}
                </h4>
                <div
                  className="mt-2 max-h-60 overflow-y-auto text-sm"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(
                      selectedNotificationDetail.content || ""
                    ),
                  }}
                />
              </TabsContent>
              <TabsContent value="push" className="mt-4">
                <h4 className="font-semibold text-lg">
                  {selectedNotificationDetail.title}
                </h4>
                <div className="mt-2 max-h-60 overflow-y-auto text-sm">
                  {selectedNotificationDetail.content
                    ?.split("\n")
                    .map((line, index) => (
                      <p key={index} className="mb-1 last:mb-0">
                        {line || <>&nbsp;</>}
                      </p>
                    ))}
                </div>
              </TabsContent>
            </Tabs>
            {/* Dialog Footer */}
            <DialogFooter className="sm:justify-between items-center">
              <div className="text-sm text-muted-foreground flex items-center">
                {DateTimeStringtoLocaleStringWithoutSeconds(
                  selectedNotificationDetail.created_at
                )}
              </div>
              <div>
                {selectedNotificationDetail.link_to && (
                  <a
                    href={selectedNotificationDetail.link_to}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button type="button" variant="outline">
                      <ExternalLink className="mr-2 h-4 w-4" /> View Details
                    </Button>
                  </a>
                )}
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <Button
                  variant="outline"
                  onClick={async () => {
                    if (!selectedNotificationDetail) return;
                    const currentDetail = { ...selectedNotificationDetail };
                    await handleToggleRead(
                      currentDetail.id,
                      currentDetail.is_read
                    );
                    setSelectedNotificationDetail({
                      ...currentDetail,
                      is_read: !currentDetail.is_read,
                    });
                  }}
                  title={
                    selectedNotificationDetail.is_read
                      ? "Mark as Unread"
                      : "Mark as Read"
                  }
                >
                  {selectedNotificationDetail.is_read ? (
                    <EyeOff className="mr-1 h-4 w-4" />
                  ) : (
                    <Eye className="mr-1 h-4 w-4" />
                  )}
                  {selectedNotificationDetail.is_read
                    ? "Mark as Unread"
                    : "Mark as Read"}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      title="Delete Notification"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="mr-1 h-4 w-4" /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogHeaderTitle>
                        Delete Notification
                      </AlertDialogHeaderTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this notification? This
                        action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooterComponent>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={async () => {
                          if (selectedNotificationDetail?.id) {
                            await handleDelete(selectedNotificationDetail.id);
                          }
                        }}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooterComponent>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default NotificationsPage;

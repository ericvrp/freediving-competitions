"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NOTIFICATION_TYPES, NotificationType } from "@/types/NotificationType";
// Removed MailOptions, serviceQueueItem, createClient imports as they are now in actions.ts
import { queueNotificationAction } from "@/app/(routes)/admin/actions"; // Import the server action

// Zod schema for form validation
const formSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    content: z.string().min(1, "Content is required"),
    type: z.nativeEnum(NOTIFICATION_TYPES),
    emails: z.string().optional(),
  })
  .refine(
    (data) => {
      // Require emails if type is not ADMIN_ONLY
      if (data.type !== NOTIFICATION_TYPES.ADMIN_ONLY) {
        return !!data.emails && data.emails.trim().length > 0;
      }
      return true;
    },
    {
      message: "Emails are required for this notification type",
      path: ["emails"], // Specify the path of the error
    }
  );

export default function AdminNotify() {
  const [selectedType, setSelectedType] = useState<NotificationType>(
    NOTIFICATION_TYPES.ADMIN_ONLY
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      type: NOTIFICATION_TYPES.ADMIN_ONLY,
      emails: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    toast.info("Sending notification...");
    // console.log(values);

    const result = await queueNotificationAction(values);

    if (result.success) {
      toast.success(result.message);
      form.reset(); // Reset form on success
      setSelectedType(NOTIFICATION_TYPES.ADMIN_ONLY); // Reset select
    } else {
      toast.error(result.message);
    }
    setIsSubmitting(false);
  }

  const handleTypeChange = (value: string) => {
    const newType = value as NotificationType;
    setSelectedType(newType);
    form.setValue("type", newType); // Update form state as well
    // Clear emails if switching back to ADMIN_ONLY
    if (newType === NOTIFICATION_TYPES.ADMIN_ONLY) {
      form.setValue("emails", "");
    }
  };

  return (
    <Card className="w-full --max-w-lg mx-auto mt-6">
      <CardHeader>
        <CardTitle>Send Notification</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Notification Title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Notification content..."
                      {...field}
                      rows={5}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notification Type</FormLabel>
                  <Select
                    onValueChange={handleTypeChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select notification type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(NOTIFICATION_TYPES).map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.replace(/_/g, " ")}{" "}
                          {/* Make it more readable */}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedType !== NOTIFICATION_TYPES.ADMIN_ONLY && (
              <FormField
                control={form.control}
                name="emails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recipient Emails</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter comma-separated email addresses"
                        {...field}
                        rows={3}
                      />
                    </FormControl>
                    <FormDescription>
                      Required when type is not ADMIN ONLY.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Queue Notification"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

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
import {
  NOTIFICATION_TYPES,
  NotificationType,
  USER_CONFIGURABLE_NOTIFICATION_TYPES,
} from "@/types/NotificationType";
// Removed MailOptions, serviceQueueItem, createClient imports as they are now in actions.ts
import { queueNotificationAction } from "@/app/(routes)/admin/actions"; // Import the server action

// Zod schema for form validation
const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  type: z.nativeEnum(NOTIFICATION_TYPES), // Keep this for validation, but dropdown will be filtered
  emails: z.string().min(1, "Emails are required"), // Always require emails
});
// .refine logic removed as emails are always required now

// Use the first available user-configurable type as the default
const defaultNotificationType = USER_CONFIGURABLE_NOTIFICATION_TYPES[0];

export default function AdminNotify() {
  // No need for selectedType state anymore, form state handles it
  // const [selectedType, setSelectedType] = useState<NotificationType>(defaultNotificationType);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      type: defaultNotificationType, // Use the first user-configurable type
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
      // Reset form to default values on success
      form.reset({
        title: "",
        content: "",
        type: defaultNotificationType,
        emails: "",
      });
    } else {
      toast.error(result.message);
    }
    setIsSubmitting(false);
  }

  // Simplified handleTypeChange - just update the form value
  const handleTypeChange = (value: string) => {
    const newType = value as NotificationType;
    form.setValue("type", newType); // Update form state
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
                      {/* Map over user-configurable types only */}
                      {USER_CONFIGURABLE_NOTIFICATION_TYPES.map((type) => (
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

            {/* Email field is now always visible */}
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
                    Enter comma-separated email addresses.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Queue Notification"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

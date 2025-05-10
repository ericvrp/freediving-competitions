CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  notification_type text NOT NULL,
  title text NOT NULL,
  content text,
  is_read boolean NOT NULL DEFAULT false,
  link_to text,
  channels_attempted text[] NOT NULL DEFAULT ARRAY[]::text[]
);

COMMENT ON TABLE public.notifications IS 'Stores user-specific notifications.';
COMMENT ON COLUMN public.notifications.id IS 'Unique identifier for the notification event.';
COMMENT ON COLUMN public.notifications.user_id IS 'The user this notification belongs to.';
COMMENT ON COLUMN public.notifications.created_at IS 'Timestamp when the notification event was initiated.';
COMMENT ON COLUMN public.notifications.notification_type IS 'Category of notification (e.g., ''CALENDAR_UPDATE'', ''ADMIN'').';
COMMENT ON COLUMN public.notifications.title IS 'The title/subject of the notification.';
COMMENT ON COLUMN public.notifications.content IS 'The main body/content of the notification.';
COMMENT ON COLUMN public.notifications.is_read IS 'Flag indicating if the user has viewed this on the page.';
COMMENT ON COLUMN public.notifications.link_to IS 'Optional URL path to link to from the notification page.';
COMMENT ON COLUMN public.notifications.channels_attempted IS 'List of channels attempted (e.g., [''email'', ''push'']).';

-- Enable Row-Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policy: Allow users to SELECT their own notifications
CREATE POLICY "Allow users to select their own notifications"
ON public.notifications
FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Allow users to UPDATE is_read for their own notifications
CREATE POLICY "Allow users to update is_read for their own notifications"
ON public.notifications
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id); -- Redundant with USING for UPDATE, but good practice

-- Policy: Allow users to DELETE their own notifications
CREATE POLICY "Allow users to delete their own notifications"
ON public.notifications
FOR DELETE
USING (auth.uid() = user_id);

-- Note: INSERTs should happen via trusted backend logic (e.g., a central function using service_role key).
-- No specific INSERT RLS policy is created here for users directly, aligning with the plan.

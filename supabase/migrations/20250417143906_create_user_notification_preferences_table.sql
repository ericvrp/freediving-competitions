-- Create the user_notification_preferences table
CREATE TABLE public.user_notification_preferences (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    notification_type text NOT NULL,
    email_enabled boolean NOT NULL DEFAULT true,
    push_enabled boolean NOT NULL DEFAULT false,
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now() NOT NULL,
    CONSTRAINT user_notification_preferences_user_id_notification_type_key UNIQUE (user_id, notification_type)
);

-- Add comments to the columns
COMMENT ON COLUMN public.user_notification_preferences.id IS 'Unique identifier for the preference record';
COMMENT ON COLUMN public.user_notification_preferences.user_id IS 'The user these preferences belong to';
COMMENT ON COLUMN public.user_notification_preferences.notification_type IS 'Identifier for the notification type (e.g., CALENDAR_UPDATES, ADMIN_BROADCAST)';
COMMENT ON COLUMN public.user_notification_preferences.email_enabled IS 'Should this notification type be sent via email?';
COMMENT ON COLUMN public.user_notification_preferences.push_enabled IS 'Should this notification type be sent via push?';
COMMENT ON COLUMN public.user_notification_preferences.created_at IS 'Timestamp of creation';
COMMENT ON COLUMN public.user_notification_preferences.updated_at IS 'Timestamp of last update';

-- Enable Row Level Security
ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can manage their own notification preferences
CREATE POLICY "Allow users to manage their own preferences"
ON public.user_notification_preferences
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Add trigger to automatically update updated_at timestamp
-- Check if the function exists before creating it
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'handle_updated_at' AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')) THEN
    CREATE FUNCTION public.handle_updated_at()
    RETURNS TRIGGER AS $func$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $func$ LANGUAGE plpgsql;
  END IF;
END $$;

-- Create the trigger
CREATE TRIGGER on_user_notification_preferences_updated
BEFORE UPDATE ON public.user_notification_preferences
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Create the push_subscriptions table
CREATE TABLE public.push_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    subscription jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add comments to the table and columns
COMMENT ON TABLE public.push_subscriptions IS 'Stores web push notification subscriptions.';
COMMENT ON COLUMN public.push_subscriptions.id IS 'Unique identifier for the subscription.';
COMMENT ON COLUMN public.push_subscriptions.user_id IS 'Foreign key to the user who subscribed (nullable for anonymous).';
COMMENT ON COLUMN public.push_subscriptions.subscription IS 'The PushSubscription object from the browser.';
COMMENT ON COLUMN public.push_subscriptions.created_at IS 'Timestamp when the subscription was created.';

-- Optional: Add an index on user_id for faster lookups
CREATE INDEX idx_push_subscriptions_user_id ON public.push_subscriptions(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Allow users to manage their own subscriptions
CREATE POLICY "Allow users to manage their own subscriptions"
ON public.push_subscriptions
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Optional: Allow anonymous subscriptions (if needed)
-- If you want to allow users who are not logged in to subscribe,
-- you might need a different policy or handle this at the application level.
-- For now, only authenticated users can insert/manage based on the policy above.

## Plan: AI Coach Notification System

**Objective:** Design and implement a system where an AI coach analyzes user training data and sends personalized, insightful notifications to users, leveraging the existing notification infrastructure.

**Related Files & Concepts:**

- `docs/plan/notifications-page.md`: Base notification infrastructure (DB, UI, creation function).
- `types/Coach.ts`: Defines `AIProviderSchema`, `AICoachSettingsSchema`, `AICoachMessageSchema`.
- `lib/compute-llm-training-sessions.ts`: Structures training data for LLM consumption.
- `memory-bank/*`: Provides overall project context.

---

### 1. Core Concepts & Goals

- **Purpose:** To provide users with timely, personalized, and actionable feedback on their freediving training, generated or assisted by an AI.
- **User Value:**
  - Enhanced motivation through recognition of progress.
  - Actionable insights for performance improvement.
  - Increased engagement with the training platform.
  - Personalized support and guidance.
- **Coach Persona:** The AI coach's notifications should reflect the `coachName` and `backstory` defined in the user's `AICoachSettings` (from `types/Coach.ts`), ensuring a consistent and engaging tone.

---

### 2. Data Analysis & Notification Triggers

The AI coach will analyze user training data, structured by `computeLLMTrainingSessions`, at specific intervals or upon certain events.

- **Analysis Frequency & Triggers (Orchestrated via `service_queue`):**
  - **Periodic Analysis (e.g., Weekly):** A cron job (`triggerAICoachAnalysis`) will run weekly (e.g., Sunday evening). For each active user opted into AI coach notifications, it will add an `AI_COACH_ANALYZE_USER` task to the `service_queue` for processing by `aiCoachAnalysisHandler`. This task will specify the analysis period (e.g., "last 7 days").
    - This could generate a "Weekly Summary" notification.
  - **Post-Session Analysis (Future Enhancement):** Could add a task to `service_queue` after a user logs a new training session.
  - **Milestone Achievement:** When a user achieves a significant milestone (e.g., new personal best), a task can be added to `service_queue`. This requires tracking PBs.
  - **Performance Plateaus or Dips:** If analysis (within the task handler) detects a plateau or dip, it can generate a specific notification.
  - **Inconsistent Training:** If analysis (within the task handler) detects a significant drop in training frequency.
- **Data Points for Analysis (within `aiCoachAnalysisHandler`):**
  - Trends in breath-hold duration (min, avg, max).
  - Trends in recovery times.
  - Oximeter data patterns (SpO2, HR lows and recovery).
  - Session consistency and frequency.
  - User comments on sessions.
  - Comparison against previous performance periods.

---

### 3. Notification Content & Generation

Notifications will be a blend of statistical facts and LLM-generated insights.

- **Statistical Component:**
  - Directly derived from `LLMTrainingSession` and aggregated statistics.
  - Examples: "Your longest breath-hold this week was X seconds!", "You completed Y training sessions this month.", "Your average SpO2 drop improved by Z%."
- **LLM-Generated Component:**
  - The core of the AI coach's personalized advice, generated within the `aiCoachAnalysisHandler` using `lib/aiCoachService.ts`.
  - **Input to LLM:**
    - User's `AICoachSettings` (for persona).
    - Structured `LLMTrainingSessions` data.
    - The specific trigger/reason for the notification (e.g., "User achieved a new PB," "User's training frequency dropped," "Weekly summary request").
    - A system prompt guiding the LLM on the desired output format, tone (based on persona), and key areas to focus on.
  - **Output from LLM:** A message string that can be used as the `content` of the notification.
  - **Example LLM Interaction Flow (within `aiCoachAnalysisHandler`):**
    1.  Handler prepares data (user settings, training data, trigger context).
    2.  Handler constructs a prompt for the LLM (e.g., "You are [coachName], [backstory]. Your client, [userName], requires a [type of analysis, e.g., weekly summary] based on their recent training data [data]. Provide an encouraging and insightful message of about 2-3 sentences. Focus on [specific aspect if any].").
    3.  Handler sends the prompt to the selected AI Provider (via `lib/aiCoachService.ts`).
    4.  LLM returns the generated message.
- **Message Structure:**
  - Notifications should be concise and easily digestible.
  - May include a clear title (e.g., "Training Milestone Reached!", "A Tip From Your Coach").
  - The `content` will be the blend of stats and LLM insights.
  - A `link_to` could direct users to their training log or a relevant stats page.

---

### 4. AI Coach Notification Types

We can define several `notification_type` values for AI coach messages. These will be stored in the `notifications.notification_type` column.

- `AI_COACH_WEEKLY_SUMMARY`: Provides an overview of the past week's training, highlighting achievements and areas for attention.
- `AI_COACH_MILESTONE`: Celebrates significant user achievements (e.g., new personal best, consistency streak).
- `AI_COACH_PERFORMANCE_TIP`: Offers specific advice based on detected patterns in training data.
- `AI_COACH_CONSISTENCY_REMINDER`: A gentle nudge if training frequency has dropped.
- `AI_COACH_ENCOURAGEMENT`: General motivational messages.
- `AI_COACH_GOAL_CHECK_IN` (If goal-setting is implemented): Checks in on progress towards user-defined goals.

---

### 5. Technical Implementation & Integration

This builds upon `docs/plan/notifications-page.md`.

- **Database (`notifications` table):**
  - No schema changes are immediately needed if we use new `notification_type` values.
- **New Cron Job(s) (`lib/cronjob-handlers/triggerAICoachAnalysis.ts` - new file):**
  - `triggerAICoachAnalysis`: Runs periodically (e.g., weekly). Its primary role will be to iterate through opted-in users and add an `AI_COACH_ANALYZE_USER` task to the `service_queue` for each user. This task item in `service_queue` will have a `task_type` like `PROCESS_AI_COACH_ANALYSIS` and its `data` payload will include `userId` and `analysisPeriod` (e.g., "last_7_days", "last_month"). This keeps the cron job lightweight and focused on scheduling.
- **New Service Queue Task Handler (`lib/task-handlers/aiCoachAnalysisHandler.ts` - new file):**
  - This handler will be registered to process tasks with `task_type: 'PROCESS_AI_COACH_ANALYSIS'` from the `service_queue`.
  - **Logic:**
    1.  Receives `userId` and `analysisPeriod` from the `ServiceQueueItem.data`.
    2.  Fetches the user's `AICoachSettings`.
    3.  Fetches the relevant training data for the user based on `analysisPeriod`.
    4.  Processes data using `computeLLMTrainingSessions`.
    5.  Interacts with the LLM via `lib/aiCoachService.ts` (see below) to get the notification content, passing the processed data and persona settings.
    6.  Calls `createAndQueueNotification` (from `lib/notify.ts` or `lib/notifications.ts`) to create and dispatch the actual notification. This function handles inserting into the `notifications` table and adding delivery tasks (email, push) to `service_queue`.
    7.  Handles errors gracefully, potentially requeuing tasks with backoff, logging detailed issues, or sending an admin alert for persistent failures.
- **LLM Interaction Logic (`lib/aiCoachService.ts` - new file):**
  - A dedicated service/module responsible for:
    - Accepting `AICoachSettings`, processed training data, and a context/goal for the LLM interaction.
    - Preparing tailored prompts for the LLM based on the input.
    - Interacting with the chosen AI Provider's API (using `baseUrl`, `model`, `apiKey` from `AICoachSettings`).
    - Handling API responses, including parsing the generated content and managing errors from the AI provider.
- **Modifying/Augmenting Notification Creation:**
  - The `createAndQueueNotification` function will be called by `aiCoachAnalysisHandler` after the LLM has generated its content.
- **User Preferences for AI Coach (Experimental Feature):**
  - A new section in user settings, clearly marked as "Experimental Features" or similar.
  - Within this section, an option to "Enable AI Coach Notifications". This will be **disabled by default**.
  - If enabled, users can then:
    - Potentially adjust frequency of analysis triggers (though the cron job sets the main schedule).
    - Configure their `AICoachSettings` (name, backstory, provider details).
- **Data for LLM:**
  - Ensure `computeLLMTrainingSessions` provides all necessary data in a clean, LLM-friendly format.
  - Consider data privacy: only send necessary, recent data to the LLM.

---

### 6. Workflow Example (Weekly Summary)

1.  **Cron Job Trigger:** `triggerAICoachAnalysis` cron job runs (e.g., weekly).
2.  **Fetch Users & Queue Tasks:** The cron job gets a list of users who have enabled AI coach notifications. For each user, it adds a task to the `service_queue` with `task_type: 'PROCESS_AI_COACH_ANALYSIS'`, `userId`, and `analysisPeriod: 'last_7_days'`.
3.  **Task Handler Execution:** The `aiCoachAnalysisHandler` (subscribed to `PROCESS_AI_COACH_ANALYSIS` tasks) picks up a task from the queue.
4.  **Process Task (for the user in the task):**
    a. Handler fetches `AICoachSettings` for the `userId`.
    b. Handler fetches training data for the `analysisPeriod`.
    c. Handler processes data using `computeLLMTrainingSessions`.
    d. **LLM Interaction (via `lib/aiCoachService.ts`):**
    i. `aiCoachService` constructs a prompt including persona, processed data, and the goal (e.g., "generate weekly summary").
    ii. `aiCoachService` sends the prompt to the configured LLM.
    iii. `aiCoachService` receives the LLM-generated content.
    e. **Create Notification:** The handler calls `createAndQueueNotification` with:
    _ `userId`
    _ `notificationType`: `AI_COACH_WEEKLY_SUMMARY`
    _ `title`: "Your Weekly Training Summary"
    _ `content`: (LLM-generated message, possibly combined with key stats) \* `link_to`: (Optional, e.g., to training dashboard or relevant stats page)
5.  The `createAndQueueNotification` function inserts a record into `public.notifications` and queues tasks for actual delivery channels (email, push) via `service_queue`.
6.  Notifications appear on the user's `/notifications` page and are sent via enabled channels.

---

### 7. Documentation & Next Steps

- This file (`docs/plan/ai-coach-notifications.md`) serves as the primary plan document.
- Discuss and refine this plan further if needed.
- Once approved, break down into smaller implementation tasks for Act Mode.
- Update relevant Memory Bank files (`activeContext.md`, `progress.md`, `systemPatterns.md`, `techContext.md`) as implementation progresses.

---

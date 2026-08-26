export type ChangelogEntry = {
  version: string;
  date: string;
  features: string[];
};

export const changelog: ChangelogEntry[] = [
  {
    version: "0.3.9",
    date: "2026-08-26",
    features: [
      "🔕 Temporarily disable push notifications across the application",
      "🛠️ Improve reliability of background jobs and competition scrapers with timeouts and error handling",
    ],
  },
  {
    version: "0.3.8",
    date: "2025-12-28",
    features: [
      "🐛 Fixed unexpected page refreshes during training sessions by disabling automatic reload on network reconnection",
    ],
  },
  {
    version: "0.3.7",
    date: "2025-12-09",
    features: [
      "🔒 Prevent authentication-related page redirects during training sessions",
      "🐛 Fixed latent bug where missing webpush functionality could cause build errors",
    ],
  },
  {
    version: "0.3.6",
    date: "2025-06-26",
    features: [
      "🚀 Share countdown schedules via a link",
      "✨ Add 'Copy schedule to clipboard' option to countdown menu",
      "🧹 Remove unnecessary toasts when preventing/enabling device sleep",
    ],
  },
  {
    version: "0.3.5",
    date: "2025-06-25",
    features: [
      "⚙️ fix fullscreen state when lock(-button) becomes inactive",
      "🎨 Reduce size of lock button",
      "🎨 Move toast to bottom-left and LockButton to fixed bottom-right",
    ],
  },
  {
    version: "0.3.4",
    date: "2025-06-24",
    features: [
      "✨ Add optional lock button for countdown page (experimental setting) ",
      "🎨 Hide sidebar and header when lock-button is active (experimental setting) ",
    ],
  },
  {
    version: "0.3.3",
    date: "2025-06-21",
    features: ["✨ Add audio offset setting for countdown page"],
  },
  {
    version: "0.3.2",
    date: "2025-06-19",
    features: ["✨ Add setting for audio keep-alive interval"],
  },
  {
    version: "0.3.1",
    date: "2025-06-19",
    features: [
      "✨ Keep audio alive support",
      "🎨 Make mute/unmute in countdown menu more verbose",
      "🎨 Convert old training page to Training History tab",
      "✨ Add training setup tab",
      "📱 Improve tab navigation on mobile",
      "✨ Implement training progress page with filtering",
      "🎨 Improve party time text and close button layout",
    ],
  },
  {
    version: "0.3.0",
    date: "2025-06-06",
    features: [
      "⚙️ Voice playback speed is now user selectable in Settings -> User Interface",
    ],
  },
  {
    version: "0.2.59",
    date: "2025-05-06",
    features: [
      "🎉 Added fireworks visual effect with configurable duration",
      "📊 Enhanced countdown page with CSV import merging support",
      "🎨 Improved visual effects positioning and settings",
    ],
  },
  {
    version: "0.2.58",
    date: "2025-05-30",
    features: [
      "🎨 Hide SpO2%, HR and PI on the graph when there are no measurements",
      "👤 Show user avatar image in UI",
      "⚡️ Optimize visual effects to not run when browser window is hidden/lacks focus",
      "🛠️ Fix theme toggle by using resolvedTheme instead of theme",
      "🎨 Finetuned bubble visual effects",
      "🗑️ Remove unused UI improvements setting",
      "🏋️ Adjusted training phase factor for competition phase",
    ],
  },
  {
    version: "0.2.57",
    date: "2025-05-26",
    features: [
      "✨ Improved visual effects performance and refactored codebase for better maintainability.",
      "🎨 Finetuned bubble visual effects.",
    ],
  },
  {
    version: "0.2.56",
    date: "2025-05-23",
    features: [
      "🎉 Party time for various reasons (defaults to Confetti and motivational speech)",
      "⚙️ Settings for party time",
    ],
  },
  {
    version: "0.2.55",
    date: "2025-05-20",
    features: [
      "✨ Added new visual effects system",
      "🎨 Enhanced sidebar with optional visual effects background",
      "🔔 Improved notification system with better icons",
    ],
  },
  {
    version: "0.2.54",
    date: "2025-05-15",
    features: [
      "🐛 Skip copy&paste text for BPM/SpO2/PI columns of trainingsessions that do not contain values",
      "📅 Date support for imports",
    ],
  },
  {
    version: "0.2.53",
    date: "2025-05-14",
    features: [
      "⚡️ Improved CSV import with AM/PM and date support and better time formatting",
      "🔄 Enhanced service queue processing",
      "📊 Added Papa Parse for robust CSV parsing",
    ],
  },
  {
    version: "0.2.52",
    date: "2025-05-13",
    features: [
      "🚀 Enhanced competition countdown header with upcoming athletes table",
      "✨ Added CSV import support for competition starts",
      "🎨 Improved countdown display with hours format",
      "⚡️ Increased margin for next official time display",
      "🔒 Added prevention for accidental start time overlaps",
      "📝 Updated help dialog and documentation",
    ],
  },
  {
    version: "0.2.51",
    date: "2025-05-13",
    features: [
      "🚀 Added support for multiple lanes/zones in competition countdown",
      "✨ Enhanced 'Add Starts' dialog with breaks configuration",
      "🔔 Improved notification system with clearer code structure",
      "🎨 Enhanced countdown UI with better break row visualization",
      "💡 Improved help dialog content and added icons to menu",
      "🎯 Added informative toast messages for user actions",
      "✅ Highlight all active starts with identical times",
    ],
  },
  {
    version: "0.2.50",
    date: "2025-05-10",
    features: [
      "🚀 Sidebar notification badge now updates immediately when notification read/unread status changes.",
      "🔔 Admin-initiated notifications now correctly appear on the user's notification page.",
      "✨ Enhanced the user notifications page.",
      "🐛 Fixed notification timestamp display.",
    ],
  },
  {
    version: "0.2.49",
    date: "2025-05-06",
    features: [
      '🚀 Added "Sign in with Google" functionality.',
      "📱 Major Capacitor enhancements: Added Android support, status-bar plugin, fixed icons/splash screens, and simplified asset generation.",
      "🐛 Fixed potential Android web auto-refresh issue in fullscreen.",
      "🔔 Test notifications updated to better reflect push notification content.",
      "📱 Fullscreen option is now hidden when running within Capacitor for a more native feel.",
    ],
  },
  {
    version: "0.2.48",
    date: "2025-04-24",
    features: [
      "🎨 Refreshed sign-in page visuals.",
      "🎄 Added festive author image to contact page on select days.",
      "🎨 Added new Studio Ghibli-style author image to contact page.",
      "🚀 Launched new landing page with enhanced imagery and improved push notification support messages.",
    ],
  },
  {
    version: "0.2.47",
    date: "2025-04-23",
    features: [
      "👤 Enhanced experience for unauthenticated users (landing page improvements, settings fix).",
      "🚀 Major upgrade to notification system: now supports both email and push notifications!",
      "⚙️ Added user preferences for notification settings.",
      "🔔 Push notification queue now respects user preferences.",
      "🛠️ Implemented a dedicated page for managing notification settings.",
      "🖼️ Updated imagery on the landing page.",
    ],
  },
  {
    version: "0.2.46",
    date: "2025-04-16",
    features: [
      "🤖 Added initial support for local Ollama models as AI provider",
      "🤖 Improved AI Coach's understanding of training sessions and enabled streaming responses",
      "🤖 AI Coach now only queries the LLM when explicitly asked",
      "📊 Added time range filtering for training data analysis",
      "💪 Simplified setting the initial breathhold count for manual training sessions",
      "🏠 Refactored homepage structure and improved mobile text selection",
      "🏠 Highlighted recently visited page thumbnail on homepage",
      "🖼️ Improved landing page imagery for landscape views",
      "📅 Fixed calendar landing page thumbnail display",
      "✨ Added gradient effect to activity rings (minor visual enhancement)",
      "📊 Minor oximeter output formatting improvement",
    ],
  },
  {
    version: "0.2.45",
    date: "2025-03-12",
    features: [
      "📊 Enhanced oximeter data visualization with detailed graphs for SpO2, heart rate, and perfusion index",
      "🔍 Added left/right navigation for browsing through training session details",
      "📈 Improved oximeter data collection during recovery periods",
      "🧩 Updated UI components with latest shadcn library",
      "🏷️ Added chart legends for better data readability",
    ],
  },
  {
    version: "0.2.44",
    date: "2025-03-11",
    features: [
      "🫁 Enhanced oximeter monitoring with post-breathhold tracking and improved value detection",
      "📊 Improved training data display with detailed duration and recovery times",
      "📋 Enhanced copy & paste functionality for training details",
    ],
  },
  {
    version: "0.2.43",
    date: "2025-02-26",
    features: [
      "🫁 Enhanced oximeter with breathhold tracking and UI improvements",
    ],
  },
  {
    version: "0.2.42",
    date: "2025-02-20",
    features: ["🫁 Added Oximeter support for training sessions"],
  },
  {
    version: "0.2.41",
    date: "2025-02-14",
    features: [
      "📊 Added recovery times to training graph",
      "📈 Added example graph in training type selection",
      "📦 Updated dependencies",
    ],
  },
  {
    version: "0.2.40",
    date: "2025-02-11",
    features: [
      "🏠 Added value proposition to home page",
      "🔒 Hide some sidebar items when not authenticated",
      "⚡️ Added manual training type",
      "🔧 Moved recovery time controls to training type selection",
      "💪 Made training details more editable",
      "❓ Enhanced training types help dialog",
      "🎯 Improved dialog behavior and focus management",
      "🧪 Points page now behind experimental flag",
    ],
  },
  {
    version: "0.2.39",
    date: "2025-02-03",
    features: [
      "🎠 Added landing page carousel with auto-play feature",
      "⏱️ Added configurable initial timer setting for training sessions",
      "💪 Enhanced breathhold details with edit/delete/duplicate capabilities",
      "⚡️ Improved training help page with clearer structure",
      "🔧 Made minimal recovery time configurable",
      "🎯 Added toasts for training session actions (delete/duplicate/save)",
    ],
  },
  {
    version: "0.2.38",
    date: "2025-01-31",
    features: [
      "🔧 Support for minimal recovery duration",
      "💬 Show individual breathhold comment in graph bar tooltip",
    ],
  },
  {
    version: "0.2.37",
    date: "2025-01-29",
    features: [
      "📋 Improved training details dialog with copy to clipboard functionality",
    ],
  },
  {
    version: "0.2.36",
    date: "2025-01-25",
    features: [
      "⏱️ Improved accuracy of training session timekeeping",
      "🔧 Various bug fixes and performance improvements",
    ],
  },
  {
    version: "0.2.35",
    date: "2025-01-22",
    features: [
      "✨ Add minimal recovery training type and training type selector",
    ],
  },
  {
    version: "0.2.34",
    date: "2025-01-17",
    features: [
      "🏃‍♂️ Added Tapering Phase to training phases",
      "⚖️ Enhanced training phase factors with separate quality, quantity, and categories metrics",
      "� Improved training documentation and help dialogs",
    ],
  },
  {
    version: "0.2.33",
    date: "2025-01-16",
    features: [
      "🏋️‍♂️ Introduced training phases to training status page",
      "📊 Enhanced training phase visualization and tracking",
    ],
  },
  {
    version: "0.2.32",
    date: "2025-01-16",
    features: [
      " Made training target factor configurable in UI",
      " Added device sleep prevention toggle in competition countdown and gracefully handle missing wake lock API in older browsers",
      "🛠️ Various UI tweaks and improvements",
    ],
  },
  {
    version: "0.2.31",
    date: "2025-01-15",
    features: [
      "📊 Added training statistics visualization improvements",
      "⏱️ Enhanced timer accuracy and reliability",
      "🔧 Various bug fixes and performance improvements",
    ],
  },
  {
    version: "0.2.30",
    date: "2025-01-12",
    features: [
      "📜 Enhanced privacy policy page with detailed explanations",
      "� Improved contact page with better form handling",
      "🖼️ Updated app sidebar and header UI components",
      "📦 Updated dependencies for improved security and performance",
    ],
  },
  {
    version: "0.2.29",
    date: "2025-01-09",
    features: [
      "🌐 Countdown schedule moved from the database to the browser for better offline use",
    ],
  },
  {
    version: "0.2.28",
    date: "2025-01-07",
    features: [
      "🧹 Improved offline support by queueing database storage commands until online again",
    ],
  },
  {
    version: "0.2.27",
    date: "2025-01-07",
    features: ["🧹 Improved offline support"],
  },
  {
    version: "0.2.26",
    date: "2025-01-07",
    features: ["🧹 Offline support"],
  },
  {
    version: "0.2.25",
    date: "2025-01-07",
    features: ["🧹 Initial PWA support"],
  },
  {
    version: "0.2.24",
    date: "2025-01-06",
    features: [
      "📝 Updated training help dialog explanations",
      "⏱️ Modified AI coach to use m:ss format for times over 1 minute",
      "📊 Improved training stats category handling",
    ],
  },
  {
    version: "0.2.23",
    date: "2025-01-05",
    features: ["📝 Added category setting in various locations"],
  },
  {
    version: "0.2.22",
    date: "2025-01-04",
    features: ["🐛 Fixed categories iteration in training page"],
  },
  {
    version: "0.2.21",
    date: "2025-01-04",
    features: ["🔑 Fix bug in select component"],
  },
  {
    version: "0.2.20",
    date: "2025-01-01",
    features: ["🎵 Implemented audio preloading for smoother playback"],
  },
  {
    version: "0.2.19",
    date: "2024-12-31",
    features: [
      "⏱️ Added advanced timer controls with precision timing options",
      "� Implemented new visual feedback system in adaptive training page",
      "� Enhanced training session tracking with improved analytics",
    ],
  },
  {
    version: "0.2.18",
    date: "2024-12-31",
    features: [
      "🧹 Maintenance release",
      "🧼 Code cleanup and minor bug fixes",
      "📱 Remove fullscreen from sidebar on Apple mobile",
    ],
  },
  {
    version: "0.2.17",
    date: "2024-12-30",
    features: [
      "🌊 Added high quality breathhold tracking and visualization",
      "🌈 Improved training status activity rings with gradients and better color scheme",
      "📊 Enhanced training statistics calculations with target percentages",
    ],
  },
  {
    version: "0.2.16",
    date: "2024-12-30",
    features: [
      "⏳ Improved device sleep prevention during active training sessions",
      "⏰ Improved device sleep prevention during competition countdown when there are upcoming official tops",
    ],
  },
  {
    version: "0.2.15",
    date: "2024-12-30",
    features: [
      "🖥️ Changed fullscreen implementation to use native browser API",
      "❌ Removed fullscreen setting from default settings",
      "🏷️ Removed version badge from changelog page",
    ],
  },
  {
    version: "0.2.14",
    date: "2024-12-28",
    features: [
      "⏱️ Added official top offset feature",
      "⏩ Reduced minimum start interval to 3 minutes",
      "🔢 Increased maximum number of starts to 100",
    ],
  },
  {
    version: "0.2.13",
    date: "2024-12-27",
    features: [
      "� Improved subscriptions email",
      "📑 Enhanced competition countdown row details dialog",
      "⏭️ Added Next (<name>) in m:ss format",
    ],
  },
  {
    version: "0.2.11",
    date: "2024-12-22",
    features: [
      "📊 Enhanced training statistics with totals",
      "🔢 Added sorting to calendars list",
      "📅 Filtered calendars to show only upcoming events",
    ],
  },
  {
    version: "0.2.10",
    date: "2024-12-19",
    features: [
      "� Made calendar mobile friendly",
      "🏁 Moved competitions-countdown out of experimental",
      "❓ Added help dialogs for key features",
      "ℹ️ Implemented context-sensitive help system",
      "♿ Added accessibility features to help dialogs",
    ],
  },
  {
    version: "0.2.9",
    date: "2024-12-16",
    features: [
      "🤖 Implemented AI Coach with markdown support",
      "🧠 Added support for free LLM models",
      "📨 Added email processing queue",
    ],
  },
  {
    version: "0.2.8",
    date: "2024-12-16",
    features: ["🤖 Implemented AI Coach", "📨 Added email processing queue"],
  },
  {
    version: "0.1.3",
    date: "2024-11-01",
    features: [
      "🔐 Added user authentication system",
      "🎙️ Implemented audio and voice output",
      "📳 Added haptic feedback system",
      "🏋️ Enhanced training features with adaptive feedback",
      "🔒 Added training lock screen for focused sessions",
    ],
  },
  {
    version: "0.1.2",
    date: "2024-10-28",
    features: ["📧 Implemented email notifications for competition changes"],
  },
  {
    version: "0.1.1",
    date: "2024-10-26",
    features: ["🕸️ Added competition scraping functionality"],
  },
  {
    version: "0.1.0",
    date: "2024-10-23",
    features: ["🎉 Initial release of the application"],
  },
];

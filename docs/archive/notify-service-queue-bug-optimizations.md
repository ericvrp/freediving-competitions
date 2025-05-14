# Plan for `addCompetitionChangeEmailsToTheServiceQueue` Bug Fixes and Optimizations

This document outlines a plan to address a significant bug and suggest optimizations in the `addCompetitionChangeEmailsToTheServiceQueue` function located in `lib/notify.ts`.

## Identified Bug and Proposed Solution

1.  **Issue:** The current implementation fetches _all_ users from the database (`serviceClient.auth.admin.listUsers`) inside the `for...of` loop that iterates through `filterSubscriptions`. This is highly inefficient, as the same list of users is fetched repeatedly for each subscription.
    - **Proposed Solution:** Move the `serviceClient.auth.admin.listUsers` call _outside_ the `filterSubscriptions` loop.

## Optimizations and Further Improvements

2.  **Optimize User Lookup:**

    - **Issue:** After fetching all users, the code then iterates through the fetched user list (`listUserData.users.find`) inside the loop to find the user matching the `filterSubscription.ownerEmail`. This linear search within the loop adds further inefficiency.
    - **Proposed Solution:** After fetching all users once (in step 1), create a map or object where the keys are user emails and the values are user IDs. This allows for a quick O(1) lookup of the user ID by email inside the loop.

3.  **Address TODOs:**

    - **`// TODO: DEBUG THIS FUNCTION...`:** This comment likely refers to the performance issue caused by fetching users inside the loop. Once the user fetching and lookup are optimized, this TODO can likely be removed.
    - **`// TODO #10: Handle notification.include === "ALL"`:** Implement the logic for filter subscriptions where `include` is set to `"ALL"`. This would involve notifying the user about _all_ changed competitions, regardless of the specified filters.

4.  **Optimization - Competition Comparison:**

    - **Current Approach:** The code uses `JSON.stringify(existingCompetition) !== JSON.stringify(competition)` to determine if a competition has changed.
    - **Consideration:** While this is often effective, it relies on the consistency of property order in the JSON output. For increased robustness, especially if the `Competition` object structure might vary or evolve, a more explicit field-by-field comparison could be implemented. However, for now, the current approach is likely sufficient and simpler.

5.  **Optimization - Notification Filtering Logic:**
    - **Current Approach:** The `notifyAboutThisCompetition` function is called for each `changedCompetition` and each `filterSubscription`.
    - **Consideration:** If the number of changed competitions and filter subscriptions grows very large, and the filtering logic within `notifyAboutThisCompetition` is complex, this nested iteration could become a performance bottleneck. Future optimization could involve pre-processing filters or changed competitions to reduce the number of checks needed. This is a potential future optimization rather than an immediate bug fix.

## Summary of Proposed Changes:

- Move user fetching outside the `filterSubscriptions` loop.
- Create a map for efficient user ID lookup by email.
- Implement the logic for `notification.include === "ALL`.
- Remove the `DEBUG` TODO comment after implementing the user fetching fix.
- Note potential future optimizations for competition comparison and notification filtering if performance becomes an issue.

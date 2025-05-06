# Plan: Countdown Feature Improvements

This document outlines potential improvements for the `Countdown` feature.

## 1. UI/UX Enhancements

### 1.1. Visual Design & Clarity

- [ ] Review and enhance the visual design of `CompetitionCountdownAnnouncer`.
- [x] Improve the layout and readability of `CompetitionCountdownTable`.
- [ ] Ensure consistent styling with the rest of the application.

### 1.2. User Interaction & Flow

- [ ] Streamline the process of adding starts via `CompetitionCountdownAddStartsDialog`.
- [ ] Provide clearer visual feedback for ongoing countdowns and upcoming starts.
- [ ] Improve the user experience when no official tops are present (currently shows "Countdown system for competition organizers").

### 1.3. Responsiveness & Accessibility

- [ ] Ensure the countdown page is fully responsive across various screen sizes (desktop, tablet, mobile).

### 1.4. Loading States & Feedback

- [x] Implement clear loading indicators if data fetching is slow.
- [ ] Provide informative feedback messages for actions (e.g., successfully adding starts, errors).

## 2. Functional Enhancements

### 2.1. Announcer Features

- [ ] Have a global setting for CMAS/AIDA countdown (low priority)

### 2.2. Countdown Table Features

- [ ] Add multiple starts at the same time (see next point)
- [ ] Consider adding more detailed information to the table (e.g., athlete names, disciplines, nationalities if available).
- [ ] Allow sorting or filtering of the table if it becomes large. (low priority)
- [ ] Enhance real-time highlighting or visual cues for the current/next start.

### 2.3. `CompetitionCountdownAddStartsDialog`

- [x] Improve input validation for start times and numbers.
- [ ] Consider bulk import options for starts. (low priority)
- [x] Allow editing or deleting previously added starts.

### 2.4. State Management & Persistence

- [x] Ensure countdown state (official tops) persists appropriately (e.g., across browser refreshes, potentially using `useLocalStorage` more extensively or backend storage).

### 2.5. Performance

- [x] Analyze the performance impact of `useTimeInSeconds` and frequent re-renders.

### 2.6. `usePreventSleep` Logic

- [x] Review the conditions for enabling/disabling `preventSleep` for optimal behavior.

### 2.7. Error Handling

- [x] Implement comprehensive error handling for all operations (e.g., adding starts, data fetching).
- [x] Display user-friendly error messages.

## 3. Code Quality & Maintainability

### 3.1. Refactoring

- [x] Identify and refactor any complex logic within `app/(routes)/countdown/page.tsx` or related hooks/components.
- [x] Ensure clear separation of concerns.

### 3.2. Testing

- [ ] Test in production environment (test-competition)

## 4. Integration with Other Features

- [ ] Explore deeper integration with competition details (e.g., displaying competition name, date). (low priority)
- [ ] Link athlete information if available in the system. (low priority)

## 5. Future Considerations

- [ ] Multi-lane countdown support.
- [ ] Customizable themes or branding options. (nice to have: layout with Clock big or Athlete+lane big, or time to Oficial Top big on-screen)

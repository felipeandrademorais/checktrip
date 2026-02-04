# TripCheck – UX Improvements Guide

This document describes the main usability problems found in the current app layout and the recommended solutions based on common mobile UX principles.

---

## Main UX Problems

### 1. Primary action placed in a hard‑to‑reach area
**Current behavior:**
- The **New Trip** button is placed at the top-right corner.
- This makes it harder to reach with the thumb, especially on large screens.

**Why this is a problem:**
- Primary actions should be placed in the thumb-reachable area.
- Top-right placement increases friction.

---

### 2. Important actions are hidden inside the trip screen
**Current behavior:**
To edit, share, or delete a trip, the user must:
1. Open the trip
2. Then choose an action

**Why this is a problem:**
- Adds unnecessary steps.
- Slows down frequent tasks.

---

### 3. Trip cards don’t communicate interaction clearly
**Current behavior:**
- Cards look static.
- No visible affordance for actions.

**Why this is a problem:**
- Users may not realize they can interact with them.
- No quick actions available.

---

### 4. Action buttons in the trip details feel disconnected
**Current behavior:**
Buttons for:
- Edit
- Share
- Delete

Are placed as separate buttons at the top.

**Why this is a problem:**
- Breaks standard mobile navigation patterns.
- Makes the layout feel less professional.

---

## Recommended Layout Changes

### Trips List Screen

#### Change 1: Replace “New Trip” button with a Floating Action Button (FAB)
**Instead of:**
- Button in the top-right corner

**Use:**
- Floating button at the bottom-right

**Benefits:**
- Easier to reach
- Standard mobile pattern
- Cleaner header

**Layout structure:**

```
Header:
My Trips

Trip cards list

Floating button:
[ + ]
```

---

#### Change 2: Add quick actions to trip cards

**Option A: Swipe actions**
- Swipe left → Delete
- Swipe right → Edit

**Option B: Long press menu**
- Edit
- Share
- Delete

---

### Trip Details Screen

#### Change 3: Move actions to the header

**Instead of:**
Separate buttons under the header.

**Use:**
Header with action icon:

```
< Trip to New York      ...
```

Menu options:
- Edit
- Share
- Delete

---

#### Change 4: Improve section clarity

Each section should look like a functional block:

```
Documents        6/6
+ Add item
--------------------
[✓] Passport
[✓] ESTA
```

With:
- More internal spacing
- Clear visual separation

---

## Ideal App Structure

### Screen 1 — Trips
- List of trips
- Floating action button to create a new trip

### Screen 2 — Trip Details
- Checklist
- Edit button in the header

### Screen 3 — Edit Trip
- Name
- Destination
- Dates

---

## Core UX Rules to Follow

### 1. One primary action per screen
- Trips screen → Create trip
- Details screen → Edit checklist

---

### 2. Primary action must be thumb‑reachable
Use:
- Floating action button
- Bottom sheet
- Bottom navigation

---

### 3. Destructive actions should be secondary
Delete must be:
- In a swipe action
- Or inside a menu

Never as a main button.

---

### 4. Avoid unnecessary intermediate screens
If an action can be done faster without extra navigation, prefer the shorter flow.

---

## Implementation Priority

### High priority
1. Convert “New Trip” into a floating action button
2. Move Edit/Share/Delete to a header menu

### Medium priority
3. Add swipe actions to trip cards
4. Improve section spacing

### Low priority
5. Refine colors and typography

---

## Expected Result

**Before:**
- Feels like a prototype
- Slightly confusing flow

**After:**
- Feels like a production-ready app
- More intuitive interactions
- Fewer taps for common actions


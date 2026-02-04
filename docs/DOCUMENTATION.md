# TripCheck — Full Functional Specification

---

## 1. Product Overview

### 1.1 App Name
TripCheck

### 1.2 Objective
TripCheck is a mobile application that allows users to create, manage, and share travel checklists organized by categories. The system enables multiple users to collaborate on the same checklist in real time.

### 1.3 Problem Statement
Travelers frequently:
- Forget important items
- Use disorganized notes or generic lists
- Struggle to coordinate packing in group trips

TripCheck solves this by providing:
- Ready-made checklists
- Organized categories
- Shared collaboration
- Real-time checklist updates

### 1.4 Target Audience
- Frequent travelers
- Couples
- Families
- Groups of friends
- Business travelers

### 1.5 Value Proposition
- Predefined travel checklists
- Organized packing by category
- Shared trip preparation
- Fast and intuitive interface

---

## 2. System Scope

### 2.1 MVP Features
1. User registration and login via Supabase
2. Trip creation
3. Template selection
4. Automatic checklist generation
5. Item completion toggling
6. Add, edit, and delete items
7. Trip sharing with other users
8. Collaborative checklist editing

### 2.2 Future Features
- Custom templates
- Document attachments
- Push notifications
- Offline mode
- Calendar integration
- Smart packing suggestions

### 2.3 Out of Scope (MVP)
- Payment systems
- Travel bookings
- Airline integrations
- In-app chat

---

## 3. Personas

### Persona 1 — Organized Traveler
**Name:** Lucas
- Travels frequently for work
- Values efficiency and structure

**Goals:**
- Create checklists quickly
- Avoid forgetting essentials

**Pain Points:**
- Rebuilding lists for every trip
- Missing small but critical items

---

### Persona 2 — Traveling Couple
**Names:** Ana and Rafael
- Travel together frequently
- Split packing responsibilities

**Goals:**
- Coordinate tasks
- Avoid duplicate or forgotten items

**Pain Points:**
- Lack of communication about packing
- Lists scattered across apps

---

### Persona 3 — Family on Vacation
**Name:** Juliana
- Parent organizing family trips
- Responsible for multiple people

**Goals:**
- Keep all items organized
- Delegate responsibilities

**Pain Points:**
- Large, confusing lists
- Forgetting children’s items

---

## 4. User Journeys

### Journey 1 — Create a Trip with Template
1. User opens the app
2. Logs in or signs up
3. Enters the main screen
4. Taps "New Trip"
5. Enters trip details:
   - Name (required)
   - Destination (optional)
   - Dates (optional)
6. Selects a checklist template
7. Confirms creation
8. System generates categories and items
9. User sees the checklist ready for use

**Expected Result:**
Trip is created with a fully populated checklist.

---

### Journey 2 — Mark Items as Completed
1. User opens a trip
2. Views categories and items
3. Taps an item
4. Item changes to completed state
5. Progress is updated

**Expected Result:**
Item is marked as completed and visually distinguished.

---

### Journey 3 — Add a New Item
1. User opens a trip
2. Opens a category
3. Taps "Add Item"
4. Enters item name
5. Confirms action

**Expected Result:**
New item appears in the category as not completed.

---

### Journey 4 — Share a Trip
1. Owner opens trip settings
2. Taps "Share"
3. Enters another user’s email
4. Confirms invitation
5. Invited user gains access

**Expected Result:**
Both users can collaborate on the same checklist.

---

### Journey 5 — Invited User Interaction
1. User receives invitation
2. Accepts invitation
3. Opens shared trip
4. Views checklist
5. Marks or adds items

**Expected Result:**
Collaborative checklist editing.

---

## 5. Functional Requirements

### 5.1 Authentication

#### FR-01 — User Registration
**Description:**
The system must allow a user to create an account using email and password.

**Rules:**
- Email must be unique.
- Password must meet Supabase security rules.

**Acceptance Criteria:**
- Given a valid email and password
- When the user submits the form
- Then the account is created and the user is authenticated.

---

#### FR-02 — User Login
**Description:**
The system must allow login using email and password.

**Acceptance Criteria:**
- Given valid credentials
- When the user logs in
- Then the main screen is displayed.

---

#### FR-03 — Logout
**Description:**
The system must allow users to log out.

**Acceptance Criteria:**
- Given the user is logged in
- When logout is selected
- Then the user returns to the login screen.

---

### 5.2 Trip Management

#### FR-04 — Create Trip
**Fields:**
- Name (required)
- Destination (optional)
- Start date (optional)
- End date (optional)

**Acceptance Criteria:**
- Given the trip name is provided
- When the user confirms
- Then the trip is created.

---

#### FR-05 — List Trips
System must show:
- Trips created by the user
- Trips shared with the user

---

#### FR-06 — View Trip
User must be able to open a trip and see its checklist.

---

### 5.3 Template Module

#### FR-07 — List Templates
System must show available templates during trip creation.

#### FR-08 — Apply Template
System must:
- Create categories
- Create items
- Set all items to not completed

---

### 5.4 Checklist Module

#### FR-09 — View Categories and Items
Checklist must be grouped by categories.

#### FR-10 — Mark Item as Completed
User can toggle item state to completed.

#### FR-11 — Unmark Item
User can toggle item state back to not completed.

#### FR-12 — Add Item
User can add new items to a category.

#### FR-13 — Edit Item
User can modify item name.

#### FR-14 — Remove Item
User can delete an item permanently.

---

### 5.5 Sharing Module

#### FR-15 — Share Trip
Owner can invite another user via email.

#### FR-16 — List Participants
Owner can view participants.

#### FR-17 — Remove Participant
Owner can remove participants.

---

## 6. Business Rules

- BR-01: Only authenticated users can access the system.
- BR-02: Users can only see trips they own or are invited to.
- BR-03: Each trip has an independent checklist.
- BR-04: Two roles exist: OWNER and MEMBER.
- BR-05: Owner has full control.
- BR-06: Members can edit items but not manage users.
- BR-07: Each trip has only one owner.
- BR-08: Trip name is mandatory.
- BR-09: End date must not be before start date.
- BR-10: Every trip must have a checklist.
- BR-11: Templates are read-only.
- BR-12: Generated checklists are independent.
- BR-13: Item states: completed or not completed.
- BR-14: Any participant can toggle item state.
- BR-15: Item name is required.
- BR-16: Item must belong to a category.
- BR-17: Sharing is done via email.
- BR-18: No duplicate participants per trip.
- BR-19: Removing a user revokes access instantly.
- BR-20: Item deletion is permanent.
- BR-21: Trip deletion cascades to all related data.
- BR-22: Checklist updates must sync for all users.
- BR-23: Database is the single source of truth.

---

## 7. Non-Functional Requirements

### Performance
- NFR-01: Navigation under 2 seconds.
- NFR-02: Checklist load under 2 seconds for up to 100 items.
- NFR-03: Item toggling must be instant.

### Availability
- NFR-04: System available 24/7.
- NFR-05: Clear error feedback on failures.

### Security
- NFR-06: Mandatory authentication.
- NFR-07: Data isolation per user.
- NFR-08: HTTPS communication.
- NFR-09: RLS enforced in database.

### Usability
- NFR-10: Trip creation in up to three steps.
- NFR-11: Visual feedback for all actions.
- NFR-12: Clear distinction between item states.

### Compatibility
- NFR-13: Android and iOS support.
- NFR-14: Expo-supported OS versions.

### Scalability
- NFR-15: Support gradual growth.
- NFR-16: Data isolation by trip and user.

### Maintainability
- NFR-17: Modular architecture.
- NFR-18: Separation of UI and business logic.

### Reliability
- NFR-19: All changes must persist.
- NFR-20: Consistent state across participants.

---

## 8. Conceptual Data Model

### Entities
1. User
2. Trip
3. Trip Participant
4. Checklist Category
5. Checklist Item
6. Template
7. Template Category
8. Template Item

### Trip
- id (UUID)
- name (required)
- destination (optional)
- start_date (optional)
- end_date (optional)
- owner_id (UUID)
- created_at (timestamp)

### Trip Participant
- id (UUID)
- trip_id (UUID)
- user_id (UUID)
- role (OWNER, MEMBER)
- added_at (timestamp)

### Checklist Category
- id (UUID)
- trip_id (UUID)
- name
- order

### Checklist Item
- id (UUID)
- category_id (UUID)
- name
- completed (boolean)
- created_by (UUID)
- created_at (timestamp)

---

## 9. Checklist Generation Flow

1. User selects a template.
2. System creates the trip.
3. System creates OWNER participant.
4. System copies template categories.
5. System copies template items with completed = false.

---

## 10. Integrity Rules

- Deleting a trip removes:
  - Participants
  - Categories
  - Items
- Deleting a category removes all its items.


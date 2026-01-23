# Rewards Page Implementation Plan

## Overview
A new **Rewards** page where users can:
1. **View total available points** – Sum of all reward points earned from completed activities (displayed at the top)
2. **Create Reward entities** – Goals to work toward (e.g., "A brand new laptop", "Going out to eat ice cream") with Name, Description, and Reward Points Required

---

## 1. Database Schema

### New `rewards` table
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | integer | PRIMARY KEY, AUTO INCREMENT | |
| `user_id` | integer | NOT NULL, FK → users(id), ON DELETE CASCADE | Owner |
| `name` | text | NOT NULL | e.g., "A brand new laptop" |
| `description` | text | nullable | Optional details |
| `reward_points_required` | integer | NOT NULL | Points needed to redeem |
| `created_at` | text | NOT NULL, default now | |

**Migration approach:** Add `ALTER TABLE` statements in `server/database/index.ts` (same pattern as reward points columns) plus Drizzle schema + generate migration for reference.

### Total available points (no new table)
- **Source:** `SUM(reward_points_earned)` from `activity_entries` WHERE `user_id` = current user
- **Computed at runtime** via API; no separate balance table for now

---

## 2. API Endpoints

### 2.1 `GET /api/rewards/balance`
- **Auth:** Required
- **Returns:** `{ totalPoints: number }`
- **Logic:** `SELECT SUM(reward_points_earned) FROM activity_entries WHERE user_id = ?`
- **Use case:** Display "Total available points" at top of Rewards page

### 2.2 `GET /api/rewards`
- **Auth:** Required
- **Returns:** `{ rewards: Reward[] }` for current user, ordered by `created_at` DESC
- **Use case:** List all rewards on the page

### 2.3 `POST /api/rewards`
- **Auth:** Required
- **Body:** `{ name: string, description?: string, rewardPointsRequired: number }`
- **Validation:** `name` and `rewardPointsRequired` required; `rewardPointsRequired` > 0
- **Returns:** `{ reward: Reward }`
- **Use case:** Create new reward

### 2.4 `PUT /api/rewards/[id]`
- **Auth:** Required
- **Body:** `{ name?: string, description?: string, rewardPointsRequired?: number }`
- **Ownership:** Update only if `user_id` matches
- **Returns:** `{ reward: Reward }`
- **Use case:** Edit existing reward (if we add edit UI)

### 2.5 `DELETE /api/rewards/[id]`
- **Auth:** Required
- **Ownership:** Delete only if `user_id` matches
- **Returns:** `{ success: true }` or 204
- **Use case:** Remove a reward (if we add delete UI)

---

## 3. Frontend

### 3.1 New page: `pages/rewards.vue`
- **Layout:** `default` (same as Activities, Stats)
- **Route:** `/rewards`

#### Page structure
1. **Header**
   - Title: "Rewards"
   - Subtitle: e.g., "Goals to work toward with your earned points"
   - **"Add Reward"** button (opens create modal)

2. **Total available points (top section)**
   - Prominent card/section
   - Label: "Total available points" or "Your points"
   - Value: `totalPoints` from `GET /api/rewards/balance`
   - Optional: Fetch on mount and refresh after creating/deleting rewards (balance only changes when entries change, but we might refetch for consistency)

3. **Rewards list**
   - Grid or list of reward cards
   - Each card: **Name**, **Description** (if present), **Reward Points Required**
   - Optional: "Edit" / "Delete" actions (can be Phase 2 if we want to ship create + list first)
   - Empty state: "No rewards yet. Add one to get started."

4. **Create Reward modal**
   - **Name** (required): text input, placeholder e.g. "A brand new laptop"
   - **Description** (optional): textarea, placeholder e.g. "MacBook Pro 14\""
   - **Reward Points Required** (required): number input, min 1, step 1
   - Cancel / Create buttons
   - On success: close modal, refetch rewards list, optionally show toast

### 3.2 Composable: `useRewards`
- **State:** `rewards`, `totalPoints`, `isLoading`
- **Methods:** `fetchRewards`, `fetchBalance`, `createReward` (and later `updateReward`, `deleteReward` if we add those)
- **Balance:** Either from dedicated `fetchBalance` or from a combined `GET /api/rewards` that includes `totalPoints` (see Alternative below).

### 3.3 Navigation
- **Layout:** `layouts/default.vue`
- Add "Rewards" link in `nav-links` (e.g. between Activities and Statistics)
- Use a distinct icon (e.g. gift, star, or trophy) for Rewards

---

## 4. Implementation Order

| Step | Task | Notes |
|------|------|-------|
| 1 | Add `rewards` table to schema + DB init | Schema, index.ts ALTERs |
| 2 | `GET /api/rewards/balance` | Total points from `activity_entries` |
| 3 | `GET /api/rewards` | List user's rewards |
| 4 | `POST /api/rewards` | Create reward |
| 5 | `useRewards` composable | fetchBalance, fetchRewards, createReward |
| 6 | `pages/rewards.vue` | Page + total points + list + create modal |
| 7 | Add Rewards to nav in `default.vue` | Link + icon |
| 8 | (Optional) `PUT` / `DELETE` + Edit/Delete UI | Can be follow-up |

---

## 5. API Response Examples

### `GET /api/rewards/balance`
```json
{
  "totalPoints": 142
}
```

### `GET /api/rewards`
```json
{
  "rewards": [
    {
      "id": 1,
      "userId": 1,
      "name": "A brand new laptop",
      "description": "MacBook Pro 14\"",
      "rewardPointsRequired": 500,
      "createdAt": "2026-01-23T12:00:00.000Z"
    },
    {
      "id": 2,
      "userId": 1,
      "name": "Going out to eat ice cream",
      "description": null,
      "rewardPointsRequired": 25,
      "createdAt": "2026-01-22T10:00:00.000Z"
    }
  ]
}
```

### `POST /api/rewards`
**Request:**
```json
{
  "name": "Going out to eat ice cream",
  "description": "Treat myself at local shop",
  "rewardPointsRequired": 25
}
```
**Response:** `{ "reward": { ... } }` (full reward object).

---

## 6. Alternative: Single rewards endpoint with balance

- **Option A (recommended):** Keep `GET /api/rewards/balance` and `GET /api/rewards` separate. Page calls both on load (or `Promise.all`). Simple and clear.
- **Option B:** Single `GET /api/rewards` that returns `{ rewards, totalPoints }`. Fewer requests; balance and list always in sync when fetching.

Either is fine; we can start with Option A and switch to B later if we prefer.

---

## 7. UI/UX Notes

- **Total points:** Use same visual language as the rest of the app (e.g. card with accent color, clear typography).
- **Reward cards:** Show name prominently, description if present, and "X points required" — optionally with progress (e.g. "25 / 500 points") using `totalPoints` if we want that in v1.
- **Create modal:** Reuse patterns from Activities modal (form layout, validation, loading state).
- **Empty state:** Friendly message + "Add Reward" CTA when there are no rewards.

---

## 8. Out of Scope (for later)

- Redeeming rewards (spending points) – would require tracking balance changes, redemptions, etc.
- Reordering rewards
- Categories/tags for rewards
- Images for rewards

---

## 9. File Checklist

| File | Action |
|------|--------|
| `server/database/schema.ts` | Add `rewards` table |
| `server/database/index.ts` | Add migration for `rewards` (if using ALTER) |
| `server/api/rewards/balance.get.ts` | Total points |
| `server/api/rewards/index.get.ts` | List rewards |
| `server/api/rewards/index.post.ts` | Create reward |
| `server/api/rewards/[id].put.ts` | Update reward (optional initially) |
| `server/api/rewards/[id].delete.ts` | Delete reward (optional initially) |
| `composables/useRewards.ts` | New composable |
| `pages/rewards.vue` | New Rewards page |
| `layouts/default.vue` | Add Rewards nav link |

---

This plan covers the Rewards page with total available points at the top and Reward entities (Name, Description, Reward Points Required). We can implement in the order above and add edit/delete in a follow-up step if desired.

# Rewards Feature Implementation Plan

## Overview
This document outlines the plan for implementing a Rewards system where users earn Reward Points when completing activities, which can later be redeemed on a Rewards page.

## Feature Requirements

### 1. Activity Form Enhancement
- Add reward point configuration fields to the Activities form
- Fields should be conditional based on Unit Type:
  - **Minutes**: "Reward Points Earned Per Minute" (number input)
  - **Hours**: "Reward Points Earned Per Hour" (number input)
  - **Times**: "Reward Points Earned Per Times" (number input)
- Only show the relevant field based on selected `unitType`

### 2. Reward Points Calculation
- When an activity entry is created, calculate reward points based on:
  - The activity's reward points per unit (from activity configuration)
  - The entry's value (e.g., 30 minutes, 2 hours, 1 time)
  - Formula: `rewardPoints = entryValue * pointsPerUnit`

### 3. Data Storage
- Store reward point configuration in the `activities` table
- Store earned reward points in the `activity_entries` table
- Track total user reward points balance (for future redemption)

## Implementation Steps

### Phase 1: Database Schema Changes

#### 1.1 Update `activities` table
Add three new nullable columns:
- `rewardPointsPerMinute` (integer, nullable)
- `rewardPointsPerHour` (integer, nullable)
- `rewardPointsPerTimes` (integer, nullable)

**Rationale**: Only one field will be used per activity based on its `unitType`, but storing all three allows flexibility if unit types change in the future.

#### 1.2 Update `activity_entries` table
Add new column:
- `rewardPointsEarned` (integer, default 0)

**Rationale**: Store the calculated reward points for each entry to maintain historical accuracy and enable future analytics.

#### 1.3 Create `user_reward_points` table (optional, for future)
```sql
- id (primary key)
- userId (foreign key to users)
- totalPoints (integer, default 0)
- createdAt (timestamp)
- updatedAt (timestamp)
```

**Rationale**: For future redemption tracking, but can be calculated on-the-fly from entries for now.

### Phase 2: Backend API Changes

#### 2.1 Update Activity Creation API (`/api/activities/index.post.ts`)
- Accept new reward point fields in request body
- Store reward point values in database

#### 2.2 Update Activity Update API (`/api/activities/[id].put.ts`)
- Accept and update reward point fields
- Handle cases where unitType changes (may need to migrate reward point values)

#### 2.3 Update Activity GET API (`/api/activities/index.get.ts`)
- Return reward point fields in response

#### 2.4 Update Entry Creation API (`/api/entries/index.post.ts`)
- Calculate reward points when entry is created:
  ```typescript
  const activity = // fetch activity with reward point fields
  let rewardPoints = 0
  
  if (activity.unitType === 'minutes' && activity.rewardPointsPerMinute) {
    rewardPoints = entryValue * activity.rewardPointsPerMinute
  } else if (activity.unitType === 'hours' && activity.rewardPointsPerHour) {
    rewardPoints = entryValue * activity.rewardPointsPerHour
  } else if (activity.unitType === 'times' && activity.rewardPointsPerTimes) {
    rewardPoints = entryValue * activity.rewardPointsPerTimes
  }
  ```
- Store `rewardPointsEarned` in the entry record

#### 2.5 Update Entry Update API (`/api/entries/[id].put.ts`)
- Recalculate reward points when entry value is updated
- Update `rewardPointsEarned` field

#### 2.6 Update Entry Delete API (`/api/entries/[id].delete.ts`)
- No changes needed (points are stored per entry, deletion removes them)

### Phase 3: Frontend Changes

#### 3.1 Update Activities Page Form (`pages/activities.vue`)

**Form State Updates:**
- Add reward point fields to form ref:
  ```typescript
  form.value = {
    name: '',
    description: '',
    color: '#6366f1',
    unitType: 'times',
    rewardPointsPerMinute: null,
    rewardPointsPerHour: null,
    rewardPointsPerTimes: null,
  }
  ```

**Conditional Field Display:**
- Add computed property to determine which reward field to show:
  ```typescript
  const rewardPointsField = computed(() => {
    switch (form.value.unitType) {
      case 'minutes': return 'rewardPointsPerMinute'
      case 'hours': return 'rewardPointsPerHour'
      case 'times': return 'rewardPointsPerTimes'
      default: return null
    }
  })
  ```

- Add form group in modal template:
  ```vue
  <div class="form-group" v-if="rewardPointsField">
    <label :for="rewardPointsField">
      Reward Points Earned Per {{ unitLabel }}
    </label>
    <input
      :id="rewardPointsField"
      v-model.number="form[rewardPointsField]"
      type="number"
      min="0"
      step="1"
      placeholder="e.g., 10"
      :disabled="isSubmitting"
    />
  </div>
  ```

**Form Submission:**
- Update `handleSubmit` to include reward point fields
- Update `openEditModal` to populate reward point fields from activity

#### 3.2 Update Activities Composable (`composables/useActivities.ts`)

**Interface Updates:**
```typescript
interface Activity {
  id: number
  userId: number
  name: string
  description: string | null
  color: string
  unitType: string
  rewardPointsPerMinute: number | null
  rewardPointsPerHour: number | null
  rewardPointsPerTimes: number | null
  createdAt: string
}
```

**Function Updates:**
- Update `createActivity` to accept reward point parameters
- Update `updateActivity` to accept reward point parameters

#### 3.3 Update Entries Interface (`composables/useEntries.ts`)

**Interface Updates:**
```typescript
interface ActivityEntry {
  // ... existing fields
  rewardPointsEarned: number
}
```

#### 3.4 Update Index Page (Optional Display)
- Consider displaying reward points earned when entries are created
- Show total reward points balance (sum of all entry reward points)

### Phase 4: Database Migration

#### 4.1 Create Migration File
- Add new columns to `activities` table
- Add `rewardPointsEarned` column to `activity_entries` table
- Set default values appropriately

#### 4.2 Migration Considerations
- Existing activities will have `null` reward point values (acceptable)
- Existing entries will have `rewardPointsEarned = 0` (acceptable, historical data)
- Consider if retroactive calculation is needed (probably not for MVP)

## Future Enhancements (Phase 5+)

### Rewards Page
- Display total reward points balance
- List of available rewards to redeem
- Redemption history
- Points transaction log

### Additional Features
- Reward point multipliers for streaks
- Bonus points for completing multiple activities
- Reward categories/tiers
- Point expiration policies

## Testing Considerations

1. **Form Validation:**
   - Ensure reward points are non-negative numbers
   - Test conditional field display based on unitType
   - Test form submission with/without reward points

2. **Point Calculation:**
   - Test calculation for each unit type
   - Test with zero/null reward point values
   - Test with decimal entry values (should round appropriately)

3. **Edge Cases:**
   - Activity with no reward points configured
   - Changing unitType on existing activity
   - Updating entry value (recalculation)
   - Deleting entries (points should be removed)

## Database Schema Changes Summary

### activities table
```sql
ALTER TABLE activities ADD COLUMN reward_points_per_minute INTEGER;
ALTER TABLE activities ADD COLUMN reward_points_per_hour INTEGER;
ALTER TABLE activities ADD COLUMN reward_points_per_times INTEGER;
```

### activity_entries table
```sql
ALTER TABLE activity_entries ADD COLUMN reward_points_earned INTEGER DEFAULT 0;
```

## API Request/Response Examples

### Create Activity with Reward Points
```json
POST /api/activities
{
  "name": "Morning Run",
  "description": "Daily morning run",
  "color": "#22c55e",
  "unitType": "minutes",
  "rewardPointsPerMinute": 2
}
```

### Create Entry (with calculated points)
```json
POST /api/entries
{
  "activityId": 1,
  "completedDate": "2026-01-22",
  "value": 30
}
// Response includes: rewardPointsEarned: 60 (30 minutes * 2 points/minute)
```

## Notes

- Reward points are optional - activities can exist without reward point configuration
- Points are calculated at entry creation time, not retroactively
- If an activity's reward point configuration changes, existing entries keep their original points (historical accuracy)
- Future redemption system will need to track point balance and redemptions separately

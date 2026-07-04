# Refills Page Logic Explanation

## Overview

The Refills page (`src/pages/Refills/Refills.tsx`) is a complex component that handles different types of medication refill orders, check-ins, and payment flows. It displays different UI sections based on order characteristics like `bm` (billing months), `is_sub` (subscription status), `filled_checkins`, and `stage`.

---

## Key Order Properties

### 1. **BM (Billing Months)**

- `bm === 3`: 1-month plan
- `bm === 4`: 3-month plan
- `bm === 5`: (not commonly used)
- `bm === 12`: 12-month plan

### 2. **is_sub (Subscription Status)**

- `is_sub === 0`: Needs initial intake completion
- `is_sub === 1`: Subscription active, intake completed
- `is_sub === 2`: Subscription active (alternative status)

### 3. **Stage**

- `"RECORDED"` or `"NEW"`: Completed orders (past check-ins)
- `"TRACKED"`: Order is being tracked/shipped
- `null` or other: Pending/active orders

### 4. **Check-in Tracking**

- `filled_checkins`: Number of check-ins completed
- `max_checkins`: Total check-ins required (2 for 6-month, 4 for 12-month)
- `interval_days === 90`: Long-term orders (6-month or 12-month)

### 5. **Form URLs**

- `form_url`: Original form URL (for completed orders or initial intake)
- `form_url_new`: New check-in form URL (for ongoing check-ins)

---

## Main UI Sections

### 1. **"Start Your Plan" Purple Banner** (Lines 1754-1833)

**When it shows:**

- By default for most orders
- For `bm === 3`: Only shows after "Pay & Check-in" button is clicked
- For `bm === 3 && is_sub >= 1`: Shows by default (subscription active)

**Purpose:** Introduces the check-in process with "How it works" steps

---

### 2. **Check-in/Intake Progress Section** (Lines 1835-2590)

This is the main section that displays different views based on order type:

#### **A. BM-3 Orders (1-Month Plan)**

**Case 1: `bm === 3 && is_sub === 0`** (Initial Intake Needed)

- Shows 2-step timeline:
  - Step 1: "Initial Intake" or "Check-in" (if `form_url_new` exists)
  - Step 2: "Monthly Check-in" (locked)
- Button label depends on `form_url_new`:
  - Has `form_url_new`: "Start Check-in"
  - No `form_url_new`: "Start Intake"
- If `therapy_group === "CHECKIN" && form_url_new === ""`: Shows "Waiting for check-in" state

**Case 2: `bm === 3 && is_sub === 1`** (Intake Completed)

- Shows 2-step timeline:
  - Step 1: "Initial Intake" (completed, green checkmark)
  - Step 2: "Monthly Check-in" with "Pay & Check-in" button
- "Pay & Check-in" button:
  - Disabled if order date < 25 days old
  - When clicked: Shows plan selection section and hides progress section

**Case 3: `bm === 3 && is_sub >= 1`** (Subscription Active)

- Similar to Case 2, handles various subscription statuses

#### **B. BM-4 Orders (3-Month Plan)** (Lines 2286-2589)

- Shows 2-step timeline:
  - Step 1: "Initial Intake" (checkinIndex: 0)
  - Step 2: "3-Month Check-in" (checkinIndex: 1)
- Progress based on `filled_checkins`:
  - `filled_checkins === 0`: Step 1 active
  - `filled_checkins === 1`: Step 1 completed, Step 2 active
  - `filled_checkins >= 2`: Both completed
- When Step 2 is completed: Shows "Pay & Check-in" button (if order date >= 80 days old)

#### **C. 6-Month Orders** (`max_checkins === 2`)

- Shows 2-step timeline:
  - Step 1: "Initial Intake"
  - Step 2: "3-Month Check-in"

#### **D. 12-Month Orders** (`max_checkins === 4`)

- Shows 4-step timeline:
  - Step 1: "Initial Intake"
  - Step 2: "3-Month Check-in"
  - Step 3: "6-Month Check-in"
  - Step 4: "9-Month Check-in"

#### **E. 1-Month Plan** (`is_sub === 0` and product description contains "1 months")

- Shows 2-step timeline with progress bar
- Step 1: "Initial Intake"
- Step 2: "Monthly Check-in" with "Pay & Check-in" button

---

### 3. **Past Check-ins Section** (Lines 2610-2661)

- Shows completed orders (`stage === "RECORDED"` or `"NEW"`)
- Displays up to 5 most recent check-ins
- Shows completion date and product name

---

### 4. **Plan Selection & Payment Section** (Lines 2663-3756)

This section shows the workflow cards for weight loss products (Semaglutide/Tirzepatide).

**When it shows:**

- For `bm === 3`: Only after "Pay & Check-in" button is clicked
- For `bm === 4`: Only after "Pay & Check-in" button is clicked
- For other orders: Shows by default

**Workflow Steps:**

1. **Choose Your Plan**: Product selection with pricing
2. **Choose Payment Method**: Same card or new card
3. **Complete**: Process order

**Key Logic:**

- For weight loss products: Shows product selection
- For long-term orders (`interval_days === 90`): Skips product selection, goes directly to form
- For `is_sub === 0`: Skips product selection, goes directly to intake form

---

## Form Click Handler Logic (`handleFormClick`)

The `handleFormClick` function (lines 689-1047) determines what happens when a form/check-in button is clicked:

### Flow Decision Tree:

1. **Is it a long-term order?** (`interval_days === 90`)
   - ✅ Skip product selection → Go directly to form

2. **Does it need intake completion?** (`is_sub === 0`)
   - ✅ Skip product selection → Go directly to form

3. **Is it a BM-4 order with active check-in?** (`bm === 4 && form_url_new exists && filled_checkins >= 1`)
   - ✅ Skip product selection → Go directly to form_url_new

4. **Is it a weight loss product?** (Semaglutide/Tirzepatide)
   - ✅ Show product selection (if not skipped above)

5. **Otherwise:**
   - Go directly to form

### Form URL Selection Logic:

1. **Continuation Intake**: If `msg22` contains `continuation_stamp` AND `continuation_date_utc` is null
   - Use `form_url_new`

2. **Intake Completion** (`is_sub === 0`):
   - If `bm === 3` and `form_url_new` exists: Use `form_url_new`
   - Otherwise: Use `form_url`

3. **Completed Orders** (`stage === "RECORDED"` or `"NEW"`):
   - Use `form_url`

4. **Other Orders**:
   - Use `form_url_new`

### Special Redirects:

- **Onboarding URL**: If `form_url` is `https://www.vigmd.com/onboarding`, redirects with pre-filled parameters
- **BM-3 with form_url_new**: Direct redirect to `form_url_new` (no modal)
- **Continuation Intake**: Direct redirect to `form_url_new` (no modal)

### Prefill Functionality:

- If there are completed orders, attempts to prefill the form using:
  - Completed order's `intake_form_id`
  - Current order's `intake_form_id`
  - JotForm manager API

---

## Payment Flows

### 1. **Same Card Payment**

- Uses existing payment method
- Calls `processOrder` API directly

### 2. **New Card Payment**

- Two options:
  - **Stripe Payment Element**: Apple Pay, Google Pay, Klarna, Card
  - **Manual Card Form**: Traditional card input (currently commented out)
- After payment: Creates order via `createOrder_test_parent_order` API

### 3. **Stripe Return Flow**

- Handles return from Stripe redirect
- Creates order via `createOrder_test_parent_order` API
- Shows success modal with order ID

---

## State Management

### Key State Variables:

- `products`: Filtered products to display
- `allProducts`: All products from API (for prefill logic)
- `selectedRefillProducts`: Selected product per order for weight loss refills
- `selectedPaymentMethod`: Payment method choice per order
- `showPaymentForm`: Whether payment form is shown per order
- `processingOrder`: Loading state per order during processing
- `showPlanSelectionForBm3`: Controls plan selection visibility for bm-3
- `showPlanSelectionForBm4`: Controls plan selection visibility for bm-4
- `showStartYourPlanAfterPayCheckIn`: Controls "Start Your Plan" banner visibility

---

## API Calls

1. **`getUserCartProductsV5`**: Fetches user's cart products
   - Handles both single object and array responses
   - Filters products based on `therapy_group === "CHECKIN"`

2. **`getWeightLossProducts`**: Fetches available weight loss products for selection

3. **`processOrder`**: Processes refill order with existing payment method

4. **`createOrder_test_parent_order`**: Creates new order after Stripe payment

5. **`getOrderIntakeData`**: Gets intake form data for prefill

6. **`getPrefillData`**: Gets prefill URL from JotForm manager API

---

## Common Issues & Solutions

### Issue: Blank Page

**Cause**: Order doesn't match any rendering conditions
**Solution**: Ensure order has valid `bm`, `is_sub`, and `filled_checkins` values

### Issue: Check-in Button Not Working

**Cause**: Product selection logic intercepting the click
**Solution**: Added `isBm4WithCheckInForm` condition to skip product selection for active check-ins

### Issue: Form Not Opening

**Cause**: `form_url_new` is empty or null
**Solution**: Check order status and ensure form is available from backend

---

## Key Decision Points

1. **Product Selection vs Direct Form**:
   - Weight loss products → Product selection (unless long-term or intake needed)
   - Long-term orders → Direct form
   - Intake needed → Direct form
   - BM-4 with active check-in → Direct form

2. **Which Form URL to Use**:
   - Completed orders → `form_url`
   - Active check-ins → `form_url_new`
   - Intake needed → `form_url` or `form_url_new` (depends on bm)

3. **Modal vs Redirect**:
   - Most forms → Modal (FormModal component)
   - Onboarding URL → Redirect with parameters
   - Continuation intake → Direct redirect
   - BM-3 with form_url_new → Direct redirect

---

This page handles a complex workflow with multiple order types, payment methods, and form flows. The logic is designed to guide users through the appropriate path based on their order status and subscription state.

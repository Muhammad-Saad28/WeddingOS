# WeddingOS — PostgreSQL Database Schema

- **Primary Keys**: UUID (`gen_random_uuid()` / `auth.users.id`)
- **Monetary Columns**: `numeric(12,2)` / `numeric(14,2)` with `PKR` default currency
- **Timestamps**: `timestamptz`
- **Tables**:
  1. `profiles` (`id`, `full_name`, `email`, `phone`, `city`, `account_type`, `avatar_url`)
  2. `business_profiles` (`id`, `owner_id`, `business_name`, `category`, `city`, `status`, `category_metadata`)
  3. `business_services` & `business_packages`
  4. `weddings` & `wedding_functions`
  5. `booking_requests`, `quotations`, `quotation_items`, `bookings`
  6. `budgets`, `budget_items`, `expenses`, `payments`
  7. `tasks`, `reviews`, `notifications`

-- The last safety net behind the forms: no endless texts, no opening after closing.
-- The limits are roomier than the forms' own (src/lib/admin/form-limits.ts).
-- "not valid": rows that are there already are left alone, new and changed ones are checked.
alter table profiles add constraint profiles_text_limits check (char_length(full_name) <= 200 and char_length(phone) <= 30) not valid;
alter table bookings add constraint bookings_text_limits check (char_length(customer_name) <= 200 and char_length(customer_phone) <= 30 and char_length(customer_email) <= 320 and char_length(notes) <= 1000) not valid;
alter table services add constraint services_limits check (char_length(name) between 1 and 120 and char_length(description) <= 500 and price_lkr <= 10000000 and duration_min <= 1440) not valid;
alter table service_categories add constraint service_categories_note_limit check (char_length(note) <= 200) not valid;
alter table stylists add constraint stylists_text_limits check (char_length(name) between 1 and 120 and char_length(role) <= 80) not valid;
alter table gallery add constraint gallery_text_limits check (char_length(title) between 1 and 120 and char_length(category) <= 200 and char_length(tag) <= 60) not valid;
alter table holidays add constraint holidays_name_limit check (char_length(name) between 1 and 300) not valid;
alter table blocked_slots add constraint blocked_slots_reason_limit check (char_length(reason) <= 200) not valid;
alter table stylist_reviews add constraint stylist_reviews_comment_limit check (char_length(comment) <= 1000) not valid;
alter table business_hours add constraint business_hours_open_before_close check (is_closed or open_minute < close_minute) not valid;

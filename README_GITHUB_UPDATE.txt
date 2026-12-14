DLS v5.1.2 iPad / GameSir X5 Lite stability update

Upload the contents of this folder to GitHub main / root and replace existing files. Keep existing Supabase URL, anon key, table, and localStorage key unchanged. No SQL migration.

Changes: section-scoped directional focus; reduced accidental focus jumps; explicit LB/RB and LT/RT navigation; keyboard focus is never stolen by gamepad polling; removed forced scrollIntoView when opening cloud login; normal-flow auth panel with 16px+ inputs.

Actual iPad Safari + GameSir X5 Lite verification remains required. Button/axis indices can vary by controller mode/browser. If login still returns to the header, capture Safari Web Inspector console and device/browser details; this patch removes forced scrolling and fixed-overlay behavior but cannot prove an OS-level crash without device logs.

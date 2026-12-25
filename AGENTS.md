# Project Guidelines

- Keep survey questions and options in Supabase, with shared types and quiz selection logic in `src/lib/`; route components only coordinate the visible flow so question behaviour stays reusable and testable.
- Save validated visitor checks through TanStack server functions and expose only Supabase-computed category/city aggregates; individual answer rows stay private so public rankings do not leak submissions.
- Enforce anonymous participation with an HttpOnly browser cookie and atomic Supabase period claims; never trust a client-supplied browser identity or browser storage for submission limits.

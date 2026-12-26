# Synth Nova Universe Gateway

The Synth Nova Universe Gateway introduces the stories, factions, and connected
experiences of the Synth Nova universe.

[See it live](https://charitycp.github.io/Synth-Nova-U-Gateway/)

## Development

Install [Bun](https://bun.sh/), then run:

```sh
bun install
bun run dev
```

Run the UI tests, create a production build, and preview the build locally:

```sh
bun run test
bun run build
bun run preview
```

Vite is configured for the GitHub Pages repository path
`/Synth-Nova-U-Gateway/`. The production deployment workflow is unchanged.

## Secure Citizen access

Citizen authentication uses Supabase Auth. Until the Supabase client is
configured, the account page does not request account information. Public
registration is separately gated and remains disabled until approved legal
documents, the database migration and security policies, and the full
end-to-end authentication flow have been verified.

1. Copy `.env.example` to `.env.local`. Existing `.gitignore` rules exclude
   `.env` and `.env.*` while allowing `.env.example`.
2. Set `VITE_SUPABASE_URL` to the Supabase project URL.
3. Set `VITE_SUPABASE_ANON_KEY` to the project's public anon key or
   publishable key. These Vite-prefixed values are bundled into the browser.
   **Never use a service-role key, secret key, or database password here.**
4. After Terms of Use and Privacy Policy have been finalized and published,
   set their HTTPS URLs and version identifiers in the corresponding
   `VITE_CITIZEN_*` variables. Do not mark the policy documents approved until
   those links are reviewed.
5. In Supabase **Authentication → Providers → Email**, enable email/password
   sign-in and email confirmation. Configure production SMTP before opening
   registration to the public.
6. In **Authentication → URL Configuration**, set the Site URL and allow these
   exact confirmation and password-recovery redirect URLs:

   ```text
   https://charitycp.github.io/Synth-Nova-U-Gateway/account.html?mode=callback
   https://charitycp.github.io/Synth-Nova-U-Gateway/account.html?mode=reset
   http://127.0.0.1:5173/Synth-Nova-U-Gateway/account.html?mode=callback
   http://127.0.0.1:5173/Synth-Nova-U-Gateway/account.html?mode=reset
   ```

   The browser client uses PKCE and redirects through the repository Pages
   base path. Add localhost URLs only for local development.
7. Review `supabase/migrations/20261225000000_citizen_foundation.sql` and
   `supabase/tests/citizen_security.test.sql`. The migration has not been
   applied to a Supabase project. After approval, apply it only to a local or
   development project first, then publish the approved policy versions in
   `citizen_policy_documents`.
8. Run the Supabase database security tests and the complete email-confirmation,
   duplicate-registration, login, logout, recovery, dashboard, and RLS flow
   end-to-end. Only after these checks pass should the security-verification
   and registration feature flags be enabled in the intended deployment
   environment. They default to off.

The citizen profile and orientation tables grant authenticated clients
read-only access to their own rows. Profiles, initial Level 0 progression,
orientation records, and policy-consent receipts are created by a restricted
database trigger. The trigger rejects signups unless current Terms and Privacy
Policy versions are published and match the versions sent during registration.
Client roles cannot insert, update, or delete profile, consent, or progression
records; level, clearance, roles, and orientation progress are protected.

The dashboard is a Gateway-only protected view. The linked Archive, Ask Synth
Nova, and Ætherian Codexus are independent external applications; Gateway
sign-in does not share sessions with them or enforce their access controls.
The Pivotal Event Simulator remains coming soon. Orientation progress is
scaffolded, but no mission, quiz, or AI feature is implemented.

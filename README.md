# Homebrew Vault
1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Copy `.env.example` to `.env.local`, add the Supabase URL and anon key.
3. `npm install && npm run dev`
4. Sign up at /submit, then run: `update profiles set role='admin' where id=(select id from auth.users where email='YOU@EXAMPLE.COM');`
5. Deploy (e.g. Vercel). Set the site URL in Supabase Auth.

Ads: add the AdSense client and slot IDs after approval; add `public/ads.txt`, a privacy policy and any required cookie consent.
Uploads: Supabase plan limits may be lower than the 500 MB bucket limit; raise the plan or use external links.

Before launch: add malware scanning (not included; files are checked by extension and size only), rate limits and a takedown contact.

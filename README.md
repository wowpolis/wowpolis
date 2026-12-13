# Wowpolis

Wowpolis is a SvelteKit 3 website for Vercel. It reads projects from Supabase. Bonsai publishes them separately.

## Deploy from GitHub

Put the contents of this folder in the repository root. Check that `package.json`, `package-lock.json`, `vite.config.ts` and `vercel.json` sit beside `src/` and `static/`. Keep the repository’s existing `.git` directory.

Connect the repository to Vercel once. If it’s already connected, keep the existing project and domain. Check **Settings → Build and Deployment** before the next push.

| Setting | Value |
|---|---|
| Root Directory | Repository root, or the subfolder containing this package.json |
| Framework Preset | SvelteKit |
| Node.js | 24.x |
| Install Command | Override off. The repository specifies `npm ci`. |
| Build Command | Override off. The repository specifies `npm run build`. |
| Output Directory | Override off. Clear any old `public`, `build` or `dist` value. |

The official SvelteKit adapter generates Vercel functions and static assets together in `.vercel/output`. Let the adapter manage this directory. Generated output stays out of Git.

### Environment variables

In **Settings → Environment Variables**, set values for Production and any Preview environments where you want the catalog to appear.

| Name | Value |
|---|---|
| `SUPABASE_URL` | Project origin, for example `https://your-project.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | A publishable key from the same project, starting with `sb_publishable_` |
| `WOWPOLIS_EMAIL` | Optional public contact address shown in the contact dialog |

The website needs only read access. Keep the Supabase secret key out of Vercel and Git. Give it to Bonsai in a separate terminal. Use a new deployment after changing environment variables.

### Database

If the existing Wowpolis database is working, this deployment needs no SQL changes. For a fresh project, enable the Supabase Data API, expose the `public` schema and run [supabase/setup.sql](supabase/setup.sql) in the SQL Editor. Leave the `wowpolis` schema unexposed. The website reads through its five `wowpolis_*` functions in `public`.

Push to the connected production branch to deploy. Other branches normally create previews. Check the homepage, open a project and expand the changelog after deployment.

## Local development

Use Node.js 24 and npm. In PowerShell, run each command from this folder.

```powershell
npm.cmd ci
```

For live data, copy `.env.example` to `.env.local` and fill in the values. Both Supabase settings can be left blank to preview the landing artwork.

```powershell
npm.cmd run dev
```

### Optional checks before pushing

Stop the development server with Ctrl+C. Run the checks and build from the same folder.

```powershell
npm.cmd run check
```

```powershell
npm.cmd run build
```

To view the built site locally, use the preview server.

```powershell
npm.cmd run preview
```

The Vercel adapter creates symbolic links during a local build. If Windows reports a symlink permission error, enable Developer Mode or let Vercel run the build on push.

## Troubleshooting

- **Missing public directory** — Check the deployment’s commit and Root Directory. The build log should show `Using @sveltejs/adapter-vercel`. Clear old dashboard overrides and deploy the updated commit.
- **Landing artwork only** — Check the two Supabase variables for this deployment. The same artwork appears when no projects have been published.
- **Retry button** — Check the Vercel runtime logs for the failing database function and status. If the code is `PGRST202`, confirm that setup ran in the correct project and that `public` is exposed. To refresh the schema cache, use the Supabase SQL Editor.

```sql
NOTIFY pgrst, 'reload schema';
```

[Deploying SvelteKit on Vercel](https://svelte.dev/docs/kit/adapter-vercel) · [Vercel build settings](https://vercel.com/docs/builds/configure-a-build)

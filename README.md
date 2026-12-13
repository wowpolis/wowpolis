# Wowpolis

Wowpolis reads published projects from Supabase. Bonsai manages them. Use the same Supabase project for both and give each its own key.

## Connect the database

1. In the Supabase dashboard, check that the Data API is enabled and `public` is in **Exposed schemas**. The project tables live in `wowpolis`. Leave that schema unexposed.
2. Run the entire [setup script](supabase/setup.sql) in the SQL Editor for this project. Wait for the transaction to finish. It creates or updates the project tables, functions and permissions, then requests a schema cache refresh. Deploying the website alone does not run SQL.
3. Configure the website server with the values below. Restart it after changing them.

| Variable | Value |
|---|---|
| `SUPABASE_URL` | The project origin, such as `https://your-project.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | A publishable key from that project, starting with `sb_publishable_` |
| `WOWPOLIS_EMAIL` | Optional contact address |

Keep the Bonsai secret out of this deployment. In a separate terminal, Bonsai uses `URL` for the same origin and `KEY` for its secret. Run `bonsai doctor` there to check project lookup. The website reads through the five `wowpolis_*` functions. Only the administrative role needs the three `bonsai_*` functions.

## Run locally

Use Node.js 24.15 or a newer 24.x release. From the website folder, install dependencies, check the project and start the development server.

```sh
npm ci
```

```sh
npm run check
```

```sh
npm run dev
```

## Deploy

Build with development dependencies installed. Set the server environment in your hosting platform, including `ORIGIN` for the public site URL. Start the Node server from the project directory.

```sh
npm run build
```

```sh
npm start
```

An empty project list shows the landing artwork. A **Retry** button means the server couldn’t load the list. Check the server log for the function name and status. If the API reports `PGRST202`, confirm the setup ran in the correct project and that `public` is exposed. To refresh the schema cache manually, use the SQL Editor.

```sql
NOTIFY pgrst, 'reload schema';
```

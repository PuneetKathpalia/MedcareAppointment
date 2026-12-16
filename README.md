# MedCare Appointment Scheduler

MedCare has a Spring Boot API in `appointment-scheduler` and a React frontend in `appointment-scheduler-ui`. The API uses MongoDB Atlas. Use Java 21 and Node.js 24.

## Run locally

1. In Atlas, allow your machine's IP in Network Access and grant the application database user read/write access to `appointment_scheduler`.
2. Set `MONGODB_URI` in the PowerShell session that will run the backend. Use the full Atlas URI with `/appointment_scheduler` before the query string. URL-encode any reserved characters in the password. Set `JWT_SECRET` to a random secret at least 32 bytes long.
3. For initial admin setup, also set `ADMIN_BOOTSTRAP_ENABLED=true`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Turn bootstrap off after the account is created. Startup preserves the password of an existing user. If the old default administrator already exists, rotate its password before deploying.
4. Start the API from the repository root.

   ```powershell
   Set-Location appointment-scheduler
   .\mvnw.cmd spring-boot:run
   ```

5. In a second terminal at the repository root, start the UI.

   ```powershell
   Set-Location appointment-scheduler-ui
   npm ci
   npm run dev
   ```

Open `http://localhost:5175`. Vite forwards `/api` to port 8080. The OpenAPI document is available at `http://localhost:8080/v3/api-docs`.

The MySQL records require a separate data migration if you need them in Atlas. Keep numeric IDs and linked records consistent and initialize each MongoDB sequence at or above the largest imported ID.

## Push to GitHub

Use one GitHub repository for both folders. Your hosting platform can deploy them as two services using their respective root directories.

Create an empty GitHub repository. From the project root, initialize Git and connect the new repository. Review the staged files before committing.

```powershell
git init -b main
git add .
git status --short
git commit -m "Prepare MedCare for MongoDB Atlas and deployment"
git remote add origin <github-repository-url>
git push -u origin main
```

## Deploy

### Render API and Vercel frontend

1. On Render, create a Blueprint from this GitHub repository. The root `render.yaml` deploys the API from `appointment-scheduler`. Enter your rotated `MONGODB_URI` when prompted and allow Render's outbound IP ranges in Atlas Network Access. Open `/v3/api-docs` on the Render service URL to verify startup.
2. On Vercel, import the same GitHub repository. Set Root Directory to `appointment-scheduler-ui` and Node.js Version to 24.x. Set the production variable `VITE_API_BASE_URL` to your Render HTTPS URL followed by `/api`. The included `vercel.json` configures the build and supports refreshing routes like `/dashboard`.
3. In Render, set `CORS_ALLOWED_ORIGINS` to the deployed Vercel HTTPS origin, with no trailing slash. After Render redeploys, sign in from the Vercel URL to verify both services.

The Render Blueprint activates `hosted-demo` for the public MedCare demo. It uses the separate `appointment_scheduler_hosted_demo` database on Atlas and its own generated JWT secret. Sign in with `admin@medcare.com` and `Admin@123`. Use synthetic records in this deployment.

For a deployment with real records, remove the `hosted-demo` profile, use a strong admin password, and replace shared doctor passwords with per-account credentials.

### Other hosts

- Backend. Build the Dockerfile with `appointment-scheduler` as the build context, or run `sh ./mvnw -B package` in that folder and deploy the executable JAR. Configure `PORT` if the host assigns a port. Add `MONGODB_URI` and `JWT_SECRET` in the host's secret settings, and allow the backend service's outbound IPs in Atlas Network Access.
- Frontend. Run `npm ci && npm run build` in `appointment-scheduler-ui` and publish `dist`. Serve `index.html` for client-side routes like `/dashboard`. For separate hosts, set the build-time `VITE_API_BASE_URL` to the backend HTTPS origin plus `/api`, and set the backend's `CORS_ALLOWED_ORIGINS` to the frontend HTTPS origin. For a shared host, route `/api` to Spring Boot before applying the frontend fallback.
- Email. Set `SMTP_USERNAME`, `SMTP_PASSWORD`, and optionally `SMTP_HOST`, `SMTP_PORT`, and `MAIL_FROM`. The defaults target Gmail SMTP with STARTTLS on port 587.

GitHub Actions builds and checks both folders. Keep Atlas, JWT, admin, and SMTP credentials in local or hosting environment variables.

## Local demo admin

With MongoDB running locally on port 27017 and `JWT_SECRET` set, run `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local-demo"` from `appointment-scheduler`. On a fresh `appointment_scheduler_demo` database, sign in with `admin@medcare.com` and `Admin@123`. The demo profile binds the API to the loopback address and uses its own local database. Existing accounts keep their passwords.

New doctor accounts currently share the initial password `Doctor@123`. Replace this with per-account credentials before making the doctor portal publicly accessible.

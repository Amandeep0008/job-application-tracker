# Job Application Tracker

A MERN app for tracking applications from a wishlist to an offer or rejection. Each user sees their own applications and a count for every stage.

[Open the live tracker](https://job-application-tracker-frontend-uu66.onrender.com/)

Choose **Try the demo** to explore six sample applications without registering. Add a job, search by company or role, or click a stage to filter the list. Changes stay in memory and disappear on reset, exit or refresh. No demo data is sent to the API.

For a personal tracker, select **Create account**. The first API request after a period of inactivity may take up to a minute while the server starts.

## Try the main workflow with a registered account

1. Add an application for a sample employer, such as Northwind, and set its status to **Applied**.
2. Change its status to **Interviewing**. Check that the Applied count falls by one and Interviewing increases by one.
3. Refresh the page and check that the updated status is still there.
4. Delete the sample application and check that the dashboard counts update.

The six stages are Wishlist, Applied, Assessment, Interviewing, Offered and Rejected.

## How it works

- The React frontend uses Axios to call an Express REST API.
- The API uses bcrypt for password hashing and JWTs for authentication. It checks ownership before changing or deleting an application.
- MongoDB filters applications by the signed-in user with `$match`, then groups them by status with `$group`. This lets the dashboard show counts for one person without mixing in another user's applications.

## Run locally

Use a recent Node.js LTS release, npm, Git and a running MongoDB instance. The example below uses Node.js 24 and a local MongoDB instance on port 27017. A MongoDB Atlas connection string also works.

### 1. Clone the repository

```sh
git clone https://github.com/Amandeep0008/job-application-tracker.git
cd job-application-tracker
```

### 2. Configure the API

From the repository root, run the command below to generate a local signing secret.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Create `backend/.env`. Replace the text after `JWT_SECRET=` with the generated value. For Atlas, replace the local MongoDB URI with your own connection string.

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/job_tracker
JWT_SECRET=replace_with_your_generated_value
```

Keep the environment file private. Only the backend needs the signing secret and database connection string.

### 3. Start the backend in terminal 1

From the repository root, run

```sh
cd backend
npm ci
npm start
```

Open [the API health check](http://localhost:5000/api/health) to check that Express is responding. Leave the backend running.

### 4. Start the frontend in terminal 2

Open a second terminal at the repository root and run

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173).

The frontend uses `http://localhost:5000/api` by default. If you change the backend port, set `VITE_API_URL` in `frontend/.env` to the matching URL, including `/api`, and restart Vite.

## Automated checks

Run `npm test` in `frontend` for the filter and demo checks, then in `backend` for HTTP checks of the Express routes. These tests use Node's test runner and replace database operations with test doubles. They do not need MongoDB or a personal account.

## Manual checks

| Check | Expected result |
| --- | --- |
| Change one application's stage | The old count decreases and the new count increases. The total stays the same. |
| Reload after changing an application | The last saved status is visible. |
| Log in with a second local test account | The first account's records and totals stay private. |
| Delete the last application in a stage | That stage returns to zero. |

## Project structure

- [React client](./frontend/src) and [API calls](./frontend/src/services/api.js)
- [Express routes](./backend/routes) and [job controller](./backend/controllers/jobController.js)
- [Database models](./backend/models)

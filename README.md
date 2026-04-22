# Smart Task Manager Web App

## 1. Short Explanation of Project
The Smart Task Manager is a full-stack web application designed for a college mini-project. It allows users to register, log in, and manage their daily tasks securely. The application features a clean, responsive user interface to add, edit, delete, and view tasks. It uses session-based authentication to ensure that each user's dashboard is private and secure.

## 2. Folder Structure
```text
smart-task-manager/
├── database.js          # SQLite connection and schema setup
├── package.json         # Project metadata and dependencies
├── server.js            # Main Node.js/Express backend server
└── public/              # Frontend files served statically
    ├── dashboard.html   # Main task management UI
    ├── index.html       # Landing page (Login/Register)
    ├── css/
    │   └── style.css    # Custom responsive CSS styles
    └── js/
        ├── auth.js      # Frontend authentication logic
        └── dashboard.js # Frontend task management logic
```

## 3. & 4. Complete Frontend & Backend Code
All frontend files (`index.html`, `dashboard.html`, `style.css`, `auth.js`, `dashboard.js`) and backend files (`server.js`, `database.js`) have been fully implemented in the respective directories in this workspace.

## 5. Database Schema
The project uses a lightweight SQLite database with the following schema:

**`users` Table:**
*   `id` (INTEGER, PRIMARY KEY, AUTOINCREMENT)
*   `username` (TEXT, UNIQUE)
*   `email` (TEXT, UNIQUE)
*   `password` (TEXT) - Stores securely hashed passwords using bcrypt.

**`tasks` Table:**
*   `id` (INTEGER, PRIMARY KEY, AUTOINCREMENT)
*   `user_id` (INTEGER, FOREIGN KEY referencing `users(id)`)
*   `title` (TEXT)
*   `description` (TEXT)
*   `deadline` (TEXT)
*   `status` (TEXT) - Defaults to 'pending' (can be updated to 'completed')

## 6. Steps to Run the Project Locally
1. Ensure you have [Node.js](https://nodejs.org/) installed on your computer.
2. Open your terminal and navigate to the project directory:
   ```bash
   cd smart-task-manager
   ```
3. Install the required dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   node server.js
   ```
5. Open your web browser and go to:
   ```
   http://localhost:3000
   ```

## 7. How to Share the Project (Temporary Local Network)
If you want to share your running application with a friend or a teacher on the same Wi-Fi network:
1. Run the server using `node server.js`.
2. Find your computer's local IP address (e.g., `192.168.x.x`).
3. Your friends can access the app by going to `http://<your-ip-address>:3000` on their browser.

Alternatively, you can use a tool like **ngrok** to create a temporary public link:
1. Install [ngrok](https://ngrok.com/).
2. Run `ngrok http 3000` in your terminal.
3. Share the generated `Forwarding` URL (e.g., `https://random-string.ngrok.io`) with anyone.

## 8. How to Deploy the Project (Free Online Hosting)
For a permanent public link, you can deploy the app using a free platform like [Render](https://render.com/).

### Steps for Render:
1. Create a [GitHub](https://github.com/) account and upload this project folder as a new repository.
2. Sign up on [Render.com](https://render.com/) and click **New -> Web Service**.
3. Connect your GitHub account and select your project repository.
4. Render will auto-detect the Node.js environment. Configure the following:
   *   **Build Command:** `npm install`
   *   **Start Command:** `node server.js`
5. Click **Create Web Service**. 
6. Within a few minutes, Render will provide you with a live, shareable URL (e.g., `https://smart-task-manager.onrender.com`).

*(Note: Free hosting tiers on platforms like Render have ephemeral file systems, meaning your SQLite database will reset on every server restart. For a college project presentation, this is completely fine, but for production, you would upgrade to PostgreSQL).*

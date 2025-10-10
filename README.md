# Autohandel-PRO

**A full-stack, AI-powered dashboard for managing, analyzing, and marketing vehicle inventory for the Swiss car market.**

Autohandel-PRO is a modern application designed to revolutionize the workflow of car dealerships. By integrating the powerful Google Gemini API through a secure backend, it automates and optimizes time-consuming tasks like creating listings, market analysis, and social media marketing.

---

### ✨ Key Features

-   **🤖 AI-Powered Content Creation:** Generate and optimize compelling vehicle titles, descriptions, and features with a single click.
-   **📈 Intelligent Market Analysis:** Get data-driven price estimates and sales strategies through AI analysis of live market data.
-   **📣 Automated Social Media Campaigns:** Design multi-stage social media campaigns, edit vehicle images with text prompts, and generate engaging videos.
-   **🗂️ Comprehensive Inventory Management:** Manage your entire vehicle inventory through an intuitive and responsive UI with persistent database storage.
-   **📂 Smart Data Import:** Effortlessly import vehicle data from local folder structures, registration documents, or listing screenshots. The AI automatically extracts all relevant information.
-   **🎨 Customizable Branding:** Tailor the application's look and feel with your own logo and color scheme to match your corporate identity.
-   **💬 Integrated Inbox:** Manage customer inquiries and your purchase offers to sellers centrally in one place.

---

### 🚀 Tech Stack

-   **Frontend:** [React 19](https://react.dev/) with TypeScript
-   **Backend:** [Node.js](https://nodejs.org/) with [Express.js](https://expressjs.com/)
-   **Database:** [SQLite](https://www.sqlite.org/) via [Prisma ORM](https://www.prisma.io/)
-   **Styling:** [TailwindCSS](https://tailwindcss.com/)
-   **AI Model:** [Google Gemini API](https://ai.google.dev/) (securely accessed via the backend)
-   **Containerization:** [Docker](https://www.docker.com/)

---

### 🏁 Getting Started

The fastest way to get the application running locally is with Docker.

#### Prerequisites

-   [Docker Desktop](https://www.docker.com/products/docker-desktop/) must be installed and running.
-   [Git](https://git-scm.com/) for cloning the repository.
-   A **Google Gemini API Key**. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

#### 1. Clone the Repository

```bash
git clone https://github.com/your-repo/autohandel-pro.git
cd autohandel-pro
```

#### 2. Configure Environment Variables

The application requires your Google Gemini API key.

-   Make a copy of the example environment file:
    ```bash
    cp .env.example .env
    ```
-   Open the newly created `.env` file and add your API key:
    ```
    API_KEY=YOUR_GEMINI_API_KEY_HERE
    ```

#### 3. Build and Run with Docker

This single command will build the necessary Docker images, initialize the database, and start both the frontend and backend services.

```bash
docker-compose up --build
```

The first time you run this command, it might take a few minutes to download and build everything. Subsequent starts will be much faster.

#### 4. Access the Application

Once the containers are running, open your web browser and navigate to:

**➡️ [http://localhost:3000](http://localhost:3000)**

---

### 🔧 Development

#### Running the Application

-   **Start:** `docker-compose up`
-   **Stop:** Press `Ctrl+C` in the terminal where Docker is running.
-   **Run in background:** `docker-compose up -d`
-   **Stop background services:** `docker-compose down`

#### Database Management (Prisma)

The backend uses Prisma to manage the SQLite database. You can run Prisma commands directly inside the `backend` container.

-   **Open Prisma Studio (GUI for your database):**
    ```bash
    docker-compose exec backend npx prisma studio
    ```
    Then open [http://localhost:5555](http://localhost:5555) in your browser.

-   **Create a new migration:**
    After changing the schema in `backend/prisma/schema.prisma`, create a new migration file:
    ```bash
    docker-compose exec backend npx prisma migrate dev --name your-migration-name
    ```

---

### 📂 Project Structure

```
.
├── backend/                # Node.js, Express, Prisma Backend
│   ├── prisma/             # Database schema and migrations
│   ├── src/                # Backend source code
│   │   ├── routes/         # API route definitions
│   │   ├── services/       # Gemini API service logic
│   │   ├── db.ts           # Prisma client initialization
│   │   └── index.ts        # Express server entry point
│   ├── Dockerfile          # Backend Docker configuration
│   └── package.json
├── src/                    # React Frontend
│   ├── components/         # Reusable React components
│   │   └── ui/             # Unstyled UI primitives (shadcn-like)
│   ├── context/            # Global state management (AppContext)
│   ├── services/           # Frontend API clients (apiService, etc.)
│   ├── lib/                # Utility functions
│   ├── App.tsx             # Main application component and routing
│   └── index.tsx           # React entry point
├── .env.example            # Environment variable template
├── docker-compose.yml      # Docker service definitions
├── Dockerfile              # Frontend Docker configuration
└── README.md               # This file
```

---

### 🤝 Contributing

We welcome contributions! Please read our **[CONTRIBUTING.md](CONTRIBUTING.md)** to learn how you can get involved.

---

### 🛠️ Troubleshooting

-   **Error: "Port is already allocated"**
    -   Another service on your machine is using port `3000` or `3001`. Open `docker-compose.yml` and change the port mapping (e.g., change `"3000:3000"` to `"3002:3000"`).

-   **Error: "API Key not valid" or other AI-related errors**
    -   Ensure your `.env` file is correctly created and contains a valid Gemini API key.
    -   Restart the Docker containers (`docker-compose down && docker-compose up --build`) to ensure the backend picks up the new environment variable.

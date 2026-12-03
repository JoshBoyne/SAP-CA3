GameHub Forum (SAP-CA3)

#### **Branches**
| Branch | Purpose |
|---|---|
| `main` | Base application, no deliberate vulnerabilities and no security hardening|
| `insecure` | Base application with deliberate vulnerabilities (SQL injection, XSS, sensitive data exposure|
| `secure` | Base application hardened with Spring Security, BCrypt, CSRF protection, security headers, session hardening, account lockout and security logging|

#### **Tech Stack**
- **Backend:** Java 21, Spring Boot 4.2 (Spring Web, Spring Data JPA, Bean Validation), Maven
- **Frontend:** React (Vite)
- **Database:** MySQL 8

#### **Prerequisites**
- Java 21 (Temurin)
- Node.js and npm
- MySQL 8 (Workbench)
-----
#### **1. Database setup**
Run the following script in MySQL to create the database and the application user:
```sql
-- in MySQL Workbench or the mysql CLI
SOURCE database/setup.sql;
```
This creates the `forum` database and a `forum_user` account. The tables are created automatically with Hibernate the first time the backend is ran and the sample data is created by the seeder.

#### **2. Environment variables**
The database credentials are read from a `.env` file in the project root. Copy the example file and keep the default values that match `database/setup.sql`

```bash
cp .env.example .env
```

`.env` contains:

```
MYSQL_DATABASE=forum
MYSQL_USER=forum_user
MYSQL_PASSWORD=change-me
MYSQL_PORT=3306
```

#### **3. Run the backend**
From the project root:
- Run `BackendApplication.java`. It will start on `localhost:8080`

#### **4. Run the frontend**
```bash
cd frontend
npm install
npm run dev
```
The frontend starts on `localhost:5173` and proxies the API calls to the backend
Open `localhost:5173` in the browser

---
#### **Seeded Accounts**
| Username | Password | Role |
|---|---|---|
| `member1` | `Member123!` | Member |
| `mod1` | `Moderator123!` | Moderator |

- On the `secure` branch, passwords are stored as BCrypt hashes
- On the `insecure` branch they are stored in plaintext
- If you drop and recreate the `forum` database so the seeder repopulates it in the correct format

----
#### **Running the tests (secure branch)**
The end-to-end tests are written with Playwright and are in the `e2e` folder 
With the frontend and backend running:
```bash
cd e2e
npm install
npx playwright test
```
You can view the report with: `npx playwright show-report`

----
```
backend/     Spring Boot application (controllers, services, repositories, model)
frontend/    React (Vite) single-page application
database/    setup.sql
e2e/         Playwright end-to-end tests
```

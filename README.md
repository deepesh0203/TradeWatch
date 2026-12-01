
# TradeWatch
### A Full-Stack Trading Platform

TradeWatch is a full-stack trading application built to make portfolio management and stock trading easier. It brings together trading, portfolio tracking, transaction history, and a Robo-Advisor that suggests investments based on users' risk preferences and portfolio performance.

## Features

- **User Authentication:** Secure login and user management.
- **Portfolio Dashboard:** Track holdings, balances, and portfolio performance.
- **Buy/Sell Trading:** Place trades and manage transactions.
- **Trade History:** Keep track of previous orders and transactions.
- **Robo-Advisor:** Get investment suggestions based on risk appetite and portfolio performance.
- **Activity Tracking:** Record user actions such as logins, trades, and preference updates.

## Tech Stack

- **Frontend:** Angular, TypeScript
- **Middleware:** Node.js
- **Backend:** Java, Spring Boot
- **Database:** Oracle, JDBC, MyBatis
- **Testing:** JUnit, Mockito, Jasmine, Karma
- **Deployment:** AWS, Jenkins CI/CD

## Project Structure

```text
TradeWatch/
├── RoboAdvisor/
├── backend/
├── trade-middleware/
├── tradewatch/
├── data.sql
├── tables.sql
└── setup.txt
```

## Getting Started

### Prerequisites

Node.js, npm, Java 21, Maven, Angular CLI, and Oracle Database.

### 1. Clone the repository

```bash
git clone https://github.com/deepesh0203/TradeWatch.git
cd TradeWatch
```

### 2. Set up the database

Configure your Oracle database and update the connection details in the backend configuration.

Run the following SQL scripts to create and populate the tables:

```sql
@tables.sql
@data.sql
```

### 3. Run the backend

```bash
cd backend
./mvnw spring-boot:run
```

### 4. Run the frontend

Open another terminal:

```bash
cd tradewatch
npm install
ng serve
```

Open `http://localhost:4200` in your browser.

### 5. Run other modules

Set up and start the `trade-middleware` and `RoboAdvisor` modules using their respective configurations.

## Testing

- **JUnit & Mockito:** Backend testing.
- **Jasmine & Karma:** Frontend testing.

## Project Goal

The goal of TradeWatch was to bring trading, portfolio management, and personalized investment suggestions into one application while gaining hands-on experience with full-stack development, multi-tier architecture, testing, and deployment.

---

# TradeWatch Backend

This document provides an overview of the TradeWatch backend application, its architecture, and how to set it up and run it.

## Table of Contents
1. [Overview](#1-overview)
2. [Technologies Used](#2-technologies-used)
3. [Project Structure](#3-project-structure)
4. [API Endpoints](#4-api-endpoints)
5. [Setup and Running](#5-setup-and-running)

## 1. Overview
The TradeWatch backend is a Spring Boot application responsible for managing client data, investment preferences, trade activities, and integration with an external Financial Market Trading System (FMTS). It provides RESTful APIs for the frontend application to interact with.

## 2. Technologies Used
*   **Framework:** Spring Boot
*   **Language:** Java 21
*   **Database:** H2 (in-memory for development/testing), Oracle (for production)
*   **ORM:** MyBatis
*   **Security:** Spring Security (for authentication and authorization)
*   **Logging:** SLF4J with Logback
*   **Testing:** Spring Boot Starter Test, MockWebServer, Jacoco (for code coverage)
*   **Other Libraries:**
    *   Lombok (for reducing boilerplate code)
    *   Jackson (for JSON processing)
    *   RestTemplate, WebClient (for HTTP client operations)

## 3. Project Structure

The core logic of the application resides in `src/main/java/com/tradewatch/backend`.

*   **`config`**: Contains configuration classes for the Spring application, including:
    *   `AppConfig.java`: General application configurations, such as `RestTemplate` bean.
    *   `CorsConfig.java`: Cross-Origin Resource Sharing (CORS) configuration.
    *   `SecurityConfig.java`: Spring Security configuration, including password encoder and security filter chain.
*   **`controllers`**: Handles incoming HTTP requests and delegates to service layer.
    *   `ClientActivityController.java`: Manages client activity logging.
    *   `ClientController.java`: Handles client registration, user lookup, and balance updates.
    *   `ClientPreferenceController.java`: Manages client investment preferences.
    *   `HistoryController.java`: Provides client order history with status.
    *   `LandingPageController.java`: Provides profile statistics for the landing page.
    *   `PortfolioController.java`: Manages client portfolio summary and holdings.
    *   `SignInController.java`: Handles user sign-in and sign-out.
    *   `TradeController.java`: Manages trade execution and watchlist operations.
    *   `TradeExecutionException.java`: Custom exception for trade execution errors.
*   **`dtos`**: Data Transfer Objects used for communication between the client and server.
    *   `ClientActivityDto.java`: DTO for client activity.
    *   `FmtsRequest.java`, `FmtsResponse.java`: DTOs for communication with the FMTS service.
    *   `HoldingDTO.java`: DTO for client holdings.
    *   `InvestmentPreferencesDTO.java`: DTO for client investment preferences.
    *   `LogoutRequest.java`, `RegistrationRequest.java`, `SignInRequest.java`, `SignInResponse.java`: DTOs for authentication and registration.
    *   `WatchlistRequest.java`: DTO for watchlist operations.
*   **`exceptions`**: Custom exception classes.
    *   `InvalidCredentialsException.java`: Exception for invalid sign-in credentials.
    *   `InvalidRegistrationRequestException.java`: Exception for invalid registration requests.
*   **`mappers`**: MyBatis mappers for interacting with the database. These interfaces define SQL queries for CRUD operations.
    *   `AppUserMapper.java`: Maps `AppUser` objects to database operations.
    *   `ClientActivityMapper.java`: Maps `ClientActivity` objects to database operations.
    *   `ClientMapper.java`: Maps `Client` objects to database operations.
    *   `ClientPreferenceMapper.java`: Maps `InvestmentPreferences` objects to database operations.
    *   `HistoryMapper.java`: Maps order history data.
    *   `InvestmentPreferencesMapper.java`: Manual mapper between `InvestmentPreferences` entity and DTO.
    *   `LandingPageMapper.java`: Maps landing page related data.
    *   `OrderMapper.java`: Maps `Order` objects to database operations.
    *   `PortfolioMapper.java`: Maps portfolio related data.
    *   `TradeMapper.java`: Maps `Trade` objects and watchlist operations to database operations.
*   **`models`**: Represents the domain entities and their relationships.
    *   `AppUser.java`: Represents an application user with balance, net worth, etc.
    *   `Client.java`: Represents client details.
    *   `ClientActivity.java`: Represents a client activity log entry.
    *   `Instruments.java`: Represents financial instruments.
    *   `InvestmentPreferences.java`: Represents client investment preferences.
    *   `Order.java`, `OrderFMTS.java`, `OrderWithStatus.java`: Represents trade orders and their status.
    *   `Price.java`: Represents instrument prices.
    *   `Trade.java`: Represents a executed trade.
    *   `User.java`: A simplified user model (used in LandingPageController).
*   **`services`**: Contains the business logic of the application.
    *   `ClientActivityService.java`: Business logic for client activity logging.
    *   `ClientPreferenceService.java`: Business logic for managing client investment preferences.
    *   `ClientService.java`: Business logic for client registration and user management.
    *   `HistoryService.java`: Business logic for retrieving order history.
    *   `LandingPageService.java`: Business logic for landing page data.
    *   `PortfolioService.java`: Business logic for computing and updating client portfolios.
    *   `SignInService.java`: Business logic for user authentication.
    *   `TokenManager.java`: Manages authentication tokens.
    *   `TradeService.java`: Business logic for executing trades and managing watchlists.
*   **`BackendApplication.java`**: The main entry point for the Spring Boot application.

## 4. API Endpoints

The backend exposes various RESTful API endpoints. Here's a summary:

*   **`/api/register` (POST)**: Registers a new client.
*   **`/api/signin` (POST)**: Authenticates a user and returns a sign-in response.
*   **`/api/logout` (POST)**: Logs out a user and records the activity.
*   **`/api/activity` (POST)**: Logs a client activity.
*   **`/api/activity/{clientId}` (GET)**: Retrieves client activity for a given client ID.
*   **`/api/preferences/{clientId}` (GET)**: Fetches client investment preferences.
*   **`/api/preferences` (POST)**: Saves or updates client investment preferences.
*   **`/api/history/orders/{clientId}` (GET)**: Retrieves order history with status for a given client ID.
*   **`/api/landing/profile/{clientId}` (GET)**: Retrieves profile statistics for the landing page.
*   **`/api/portfolio/summary/{clientId}` (GET)**: Computes and updates client portfolio summary.
*   **`/api/portfolio/holdings/{clientId}` (GET)**: Retrieves client holdings with descriptions.
*   **`/api/trades/prices` (GET)**: Fetches instrument prices from the FMTS service.
*   **`/api/trades/trade` (POST)**: Executes a trade.
*   **`/api/trades/watchlist` (POST)**: Adds an instrument to a client's watchlist.
*   **`/api/trades/watchlist/{clientId}` (GET)**: Retrieves a client's watchlist.
*   **`/api/trades/watchlist/{clientId}/{instrumentId}` (DELETE)**: Removes an instrument from a client's watchlist.
*   **`/api/users` (GET)**: Finds users by email (optional query parameter).
*   **`/api/users/{clientId}/balance` (PATCH)**: Updates the wallet balance for a user.

## 5. Setup and Running

### Prerequisites
*   Java 21
*   Maven

### Build
To build the application, navigate to the `backend` directory and run:
```bash
./mvnw clean install
```

### Run
To run the application, navigate to the `backend` directory and run:
```bash
./mvnw spring-boot:run
```
The application will start on `http://localhost:8080` (or the port configured in `application.properties`).

### Database
The application uses an H2 in-memory database by default for development. You can configure it to use an Oracle database by modifying `src/main/resources/application.properties`.

### FMTS Integration
The backend integrates with an external Financial Market Trading System (FMTS). The URL for the FMTS service is configured in `application.properties` (default: `http://localhost:3000/fmts/client`). Ensure the FMTS service is running if you intend to use features that interact with it.
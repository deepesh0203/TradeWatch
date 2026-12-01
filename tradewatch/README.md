# TradeWatch Frontend

This document provides an overview of the TradeWatch frontend application, its architecture, and how to set it up and run it.

## Table of Contents
1. [Overview](#1-overview)
2. [Technologies Used](#2-technologies-used)
3. [Project Structure](#3-project-structure)
4. [Components](#4-components)
5. [Services](#5-services)
6. [Models](#6-models)
7. [Guards](#7-guards)
8. [Routing](#8-routing)
9. [Setup and Running](#9-setup-and-running)

## 1. Overview
The TradeWatch frontend is an Angular application that provides a user interface for interacting with the TradeWatch backend. It allows users to register, log in, view their portfolio, manage investment preferences, execute trades, and view historical data.

## 2. Technologies Used
*   **Framework:** Angular 18.2.0
*   **Languages:** TypeScript, HTML, CSS
*   **UI Library:** Angular Material
*   **Charting:** Chart.js, ng2-charts, chartjs-plugin-datalabels
*   **Grid:** ag-grid-angular, ag-grid-community
*   **Build Tool:** Angular CLI
*   **Testing:** Karma, Jasmine
*   **Other Libraries:**
    *   RxJS (for reactive programming)
    *   uuid (for generating unique IDs)
    *   express (for Server-Side Rendering - SSR)

## 3. Project Structure

The core logic of the application resides in `src/app`.

*   **`app-routing.module.ts`**: Defines the application's routes.
*   **`app.component.ts`**: The root component of the application.
*   **`app.module.ts`**: The main module of the application, importing and declaring all necessary components, modules, and services.
*   **`chatbot`**: Contains the chatbot component and its related files.
*   **`components`**: Contains all the UI components of the application.
*   **`guards`**: Contains route guards for protecting routes.
*   **`models`**: Defines data models (interfaces and classes) used throughout the application.
*   **`services`**: Provides services for data fetching, state management, and business logic.

## 4. Components

*   **`BuyComponent`**: Handles the buying and selling of instruments, displays instrument data, and manages the user's watchlist.
*   **`ClientLoginComponent`**: Manages user login, including form validation and authentication with the backend.
*   **`ClientRegistrationComponent`**: Handles new client registration, including form validation, real-time email checking, and communication with the backend.
*   **`FirstPageComponent`**: The initial landing page of the application, with navigation to login.
*   **`HistoryComponent`**: Displays the user's order history with status, using ag-Grid for data presentation.
*   **`HomeComponent`**: The main dashboard after login, displaying user data, and providing access to other features like preferences and profile.
*   **`LandingPageComponent`**: Displays market data, news articles, user's profile statistics, and watchlist.
*   **`PortfolioComponent`**: Visualizes the user's investment portfolio, including holdings and overall performance using charts and ag-Grid.
*   **`PreferenceComponent`**: Allows users to set and update their investment preferences.
*   **`ProfilePopupComponent`**: Displays user profile information and allows for balance top-ups.
*   **`ReportComponent`**: Generates and displays various reports like trade summaries, holdings, and client activities.
*   **`ChatbotComponent`**: Provides an interactive chatbot for user assistance and investment recommendations.

## 5. Services

*   **`ActivityService`**: Notifies when an activity has been updated.
*   **`ClientService`**: Manages client-related operations, including login status, user data fetching, registration, and balance updates, interacting with the backend.
*   **`DataService`**: Centralized service for fetching and posting data to the backend (Spring Boot) and Flask (for recommendations), including instruments, orders, trades, preferences, and client activities.
*   **`PreferenceService`**: Notifies when a preference has been updated.
*   **`ChatbotService`**: Provides responses for the chatbot based on user input.

## 6. Models

*   **`Client`**: Represents client details, including `clientId`, `email`, `dateOfBirth`, `country`, `postalCode`, and `identification`.
*   **`Identification`**: Represents the type and value of a client's identification document.
*   **`Instruments`**: Represents financial instruments with properties like `instrumentId`, `instrumentDescription`, `maxQuantity`, and `minQuantity`.
*   **`InvestmentPreferences`**: Defines a client's investment preferences, including `investmentPurpose`, `riskTolerance`, `incomeCategory`, `investmentLength`, and `acceptedTerms`.
*   **`Order`**: Represents a trade order with `instrumentId`, `quantity`, `targetPrice`, `direction`, `clientId`, and `orderId`.
*   **`OrderWithStatus`**: Extends `Order` with a `status` field to indicate the outcome of an order.
*   **`Price`**: Represents the price of an instrument, including `askPrice`, `bidPrice`, `priceTimestamp`, and the `instrument` details.
*   **`Trade`**: Represents an executed trade with details like `instrumentId`, `quantity`, `executionPrice`, `direction`, `clientId`, `order`, `tradeId`, and `cashValue`.
*   **`User`**: Represents a simplified user with `email`, `password`, and `balance`.

## 7. Guards

*   **`authGuard`**: An Angular route guard that checks if a user is logged in before allowing access to certain routes. If not logged in, it redirects to the login page.

## 8. Routing

The application uses Angular Router for navigation:

*   **`/`**: `FirstPageComponent` (initial landing page)
*   **`/login`**: `ClientLoginComponent`
*   **`/register`**: `ClientRegistrationComponent`
*   **`/home`**: `HomeComponent` (protected by `authGuard`)
*   **`**`**: Redirects to `/` (wildcard route for unknown paths)

## 9. Setup and Running

### Prerequisites
*   Node.js (LTS version recommended)
*   npm (Node Package Manager)
*   Angular CLI (install globally: `npm install -g @angular/cli`)

### Installation
1.  Navigate to the `tradewatch` directory:
    ```bash
    cd tradewatch
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```

### Development Server
To run the development server:
```bash
ng serve
```
Open your browser to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

### Build
To build the project for production:
```bash
ng build
```
The build artifacts will be stored in the `dist/` directory.

### Running with SSR
To serve the application with Server-Side Rendering (SSR):
```bash
npm run serve:ssr:tradewatch
```

### Running Tests
To execute the unit tests via Karma:
```bash
ng test
```
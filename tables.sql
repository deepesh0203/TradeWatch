
DROP TABLE ClientActivity CASCADE CONSTRAINTS;
DROP TABLE InvestmentPreferences CASCADE CONSTRAINTS;
DROP TABLE Trade CASCADE CONSTRAINTS;
DROP TABLE Orders CASCADE CONSTRAINTS;
DROP TABLE APP_USER CASCADE CONSTRAINTS;
DROP TABLE Client CASCADE CONSTRAINTS;

CREATE TABLE Client (
    clientId             VARCHAR2(50) PRIMARY KEY,  -- unique client id
    country              CHAR(2) CHECK (country IN ('US', 'IE', 'IN', 'CN')), -- ISO code
    dateOfBirth          CHAR(8) CHECK (REGEXP_LIKE(dateOfBirth, '^[0-9]{8}$')), -- YYYYMMDD
    postalCode           VARCHAR2(15), -- zip/postal
    email                VARCHAR2(100) UNIQUE, -- email address, must be unique
    identificationType   VARCHAR2(20), -- SSN, Passport, etc.
    identificationValue  VARCHAR2(50)  -- value of the identification
);

CREATE TABLE APP_USER (
    clientId     VARCHAR2(50) PRIMARY KEY,       -- link to Client table, or standalone id
    email        VARCHAR2(100) UNIQUE NOT NULL,  -- must be unique
    passwordHash VARCHAR2(255) NOT NULL,         -- hashed password
    balance      NUMBER(18,2) DEFAULT 0,         -- money values, 2 decimals
    netWorth     NUMBER(18,2) DEFAULT 0,         -- total assets/liabilities
    overallGains NUMBER(18,2) DEFAULT 0,
    name VARCHAR2(100) NOT NULL                   -- investment gains
);

CREATE TABLE Orders (
    orderId       VARCHAR2(50) PRIMARY KEY,  -- unique order identifier
    instrumentId  VARCHAR2(50) NOT NULL,     -- must exist in FMTS Test system
    quantity      NUMBER(18,4) NOT NULL,     -- trade amount, supports fractional
    targetPrice   NUMBER(18,4) NOT NULL,     -- trade price
    direction     CHAR(1) CHECK (direction IN ('B','S')), -- B=Buy, S=Sell
    clientId      VARCHAR2(50) NOT NULL, 
    orderdatetime TIMESTAMP DEFAULT SYSTIMESTAMP, -- links to Client table
    CONSTRAINT fk_orders_client FOREIGN KEY (clientId)
        REFERENCES Client(clientId)
);

CREATE TABLE Trade (
    tradeId         VARCHAR2(50) PRIMARY KEY,    -- unique identifier
    instrumentId    VARCHAR2(50) NOT NULL,       -- instrument being traded
    quantity        NUMBER(18,4) NOT NULL,       -- trade amount
    executionPrice  NUMBER(18,4) NOT NULL,       -- executed price
    direction       CHAR(1) CHECK (direction IN ('B','S')), -- B=Buy, S=Sell
    clientId        VARCHAR2(50) NOT NULL,       -- client who owns this trade
    orderId         VARCHAR2(50),                -- optional link to originating order
    cashValue       NUMBER(18,4) NOT NULL,       -- total cash value
    tradeDateTime   TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- when trade was executed
    CONSTRAINT fk_trade_client FOREIGN KEY (clientId)
        REFERENCES Client(clientId),
    CONSTRAINT fk_trade_order FOREIGN KEY (orderId)
        REFERENCES Orders(orderId)
);

CREATE TABLE InvestmentPreferences (
    clientId          VARCHAR2(50) PRIMARY KEY,       -- one set of preferences per client
    investmentPurpose VARCHAR2(100),                  -- free text
    riskTolerance     VARCHAR2(20) NOT NULL,          -- enum values
    incomeCategory    VARCHAR2(20) NOT NULL,          -- enum values
    investmentLength  VARCHAR2(20) NOT NULL,          -- enum values
    acceptedTerms     VARCHAR2(10) CHECK (acceptedTerms IN ('YES','NO')), -- simple flag
    CONSTRAINT fk_invpref_client FOREIGN KEY (clientId)
        REFERENCES Client(clientId),
    CONSTRAINT chk_riskTolerance CHECK (riskTolerance IN (
        'CONSERVATIVE','BELOW AVERAGE','AVERAGE','ABOVE AVERAGE','AGGRESSIVE'
    )),
    CONSTRAINT chk_incomeCategory CHECK (incomeCategory IN (
        '0 - 20,000','20,001 - 40,000','40,001 - 60,000',
        '60,001 - 80,000','80,001 - 100,000',
        '100,001 - 150,000','150,000+'
    )),
    CONSTRAINT chk_investmentLength CHECK (investmentLength IN (
        '0-5 years','5-7 years','7-10 years','10-15 years'
    ))
);

CREATE TABLE ClientActivity (
    clientId     VARCHAR2(50) NOT NULL,                          -- link to Client
    activity     VARCHAR2(100) NOT NULL,                         -- short activity name
    description  VARCHAR2(255),                                  -- optional details
    activityDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,   -- when it happened
    CONSTRAINT fk_client_activity FOREIGN KEY (clientId)
        REFERENCES Client(clientId),
    CONSTRAINT pk_client_activity PRIMARY KEY (clientId, activity, activityDate)
);

CREATE TABLE CLIENT_WATCHLIST (
    CLIENTID     VARCHAR2(50 BYTE)   NOT NULL,
    INSTRUMENTID VARCHAR2(50 BYTE)   NOT NULL,
    ADDEDDATE    TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT PK_CLIENT_WATCHLIST PRIMARY KEY (CLIENTID, INSTRUMENTID)
);

COMMIT;
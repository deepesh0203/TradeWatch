-- Insert into CLIENT
INSERT INTO Client (clientId, country, dateOfBirth, postalCode, email, identificationType, identificationValue) VALUES
('1655292141', 'IN', '19930531', '678932', 'aarav.mehta@example.com', 'Aadhar', '123456789067');


-- Insert into APP_USER
INSERT INTO APP_USER (clientId, email, passwordHash, balance, netWorth, overallGains) VALUES
('1655292141', 'aarav.mehta@example.com', '$2a$10$9gS9YTaiDSXrmfprmoga3OAxgJWkNTPZIvu8vpqRxvkUone8obOTO', 9277.76, 9950, 140.19);


-- Insert into CLIENT_ACTIVITY (Oracle: one row per statement)
INSERT INTO ClientActivity (clientId, activity, description, activityDate) VALUES
('1655292141', 'LOGIN', 'User logged in successfully.', TO_TIMESTAMP('06-SEP-25 04.47.46.872670000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO ClientActivity (clientId, activity, description, activityDate) VALUES
('1655292141', 'LOGOUT', 'User logged out successfully.', TO_TIMESTAMP('06-SEP-25 04.52.54.093686000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO ClientActivity (clientId, activity, description, activityDate) VALUES
('1655292141', 'LOGOUT', 'User logged out successfully.', TO_TIMESTAMP('06-SEP-25 04.53.03.074630000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO ClientActivity (clientId, activity, description, activityDate) VALUES
('1655292141', 'LOGIN', 'User logged in successfully.', TO_TIMESTAMP('18-SEP-25 12.01.37.498842000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO ClientActivity (clientId, activity, description, activityDate) VALUES
('1655292141', 'LOGIN', 'User logged in successfully.', TO_TIMESTAMP('18-SEP-25 12.09.07.148935000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO ClientActivity (clientId, activity, description, activityDate) VALUES
('1655292141', 'LOGIN', 'User logged in successfully.', TO_TIMESTAMP('18-SEP-25 12.14.42.172641000 PM','DD-MON-RR HH.MI.SSXFF AM'));

-- Insert into INVESTMENTPREFERENCES
INSERT INTO InvestmentPreferences (clientId, investmentPurpose, riskTolerance, incomeCategory, investmentLength, acceptedTerms) VALUES
('1655292141', 'retirement', 'AGGRESSIVE', '20,001 - 40,000', '5-7 years', 'YES');


INSERT INTO Orders (orderId, instrumentId, quantity, targetPrice, direction, clientId) VALUES
('ORD-1757157611697', 'C100', 100, 97, 'B', '1655292141');
INSERT INTO Orders (orderId, instrumentId, quantity, targetPrice, direction, clientId) VALUES
('ORD-1757157650853', 'C100', 90, 95, 'S', '1655292141');
INSERT INTO Orders (orderId, instrumentId, quantity, targetPrice, direction, clientId) VALUES
('ORD-1758177930498', 'T67890', 112, 1.02, 'B', '1655292141');
INSERT INTO Orders (orderId, instrumentId, quantity, targetPrice, direction, clientId) VALUES
('ORD-1758177341092', 'N123456', 2, 104, 'B', '1655292141');
INSERT INTO Orders (orderId, instrumentId, quantity, targetPrice, direction, clientId) VALUES
('ORD-1757312483946', 'T67890', 200, 1, 'B', '1655292141');
INSERT INTO Orders (orderId, instrumentId, quantity, targetPrice, direction, clientId) VALUES
('ORD-1757157773963', 'N123456', 45, 6, 'B', '1655292141');
INSERT INTO Orders (orderId, instrumentId, quantity, targetPrice, direction, clientId) VALUES
('ORD-1757312443473', 'C100', 10, 95, 'S', '1655292141');


INSERT INTO Trade (tradeId, instrumentId, quantity, executionPrice, direction, clientId, orderId, cashValue, tradeDateTime) VALUES
('frn8j0huym-2jfq68huf8a-j53igfkcli', 'C100', 100, 95.92, 'B', '1655292141', 'ORD-1757157611697', 9687.92, TO_TIMESTAMP('06-SEP-25 04.50.11.783000000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO Trade (tradeId, instrumentId, quantity, executionPrice, direction, clientId, orderId, cashValue, tradeDateTime) VALUES
('5j88ysy02li-d05mi9ho1mc-9f8dicr93vh', 'C100', 90, 95.42, 'S', '1655292141', 'ORD-1757157650853', 8673.678, TO_TIMESTAMP('06-SEP-25 04.50.50.901000000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO Trade (tradeId, instrumentId, quantity, executionPrice, direction, clientId, orderId, cashValue, tradeDateTime) VALUES
('vh567ngixe-ze58ozm5xj-2nekwcz4dyu', 'T67890', 112, 1.0338, 'B', '1655292141', 'ORD-1758177930498', 116.9378, TO_TIMESTAMP('18-SEP-25 12.15.30.553000000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO Trade (tradeId, instrumentId, quantity, executionPrice, direction, clientId, orderId, cashValue, tradeDateTime) VALUES
('f4yu8nr7gj8-lwrfcqtnv9p-345vj5kui5u', 'N123456', 2, 104.75, 'B', '1655292141', 'ORD-1758177341092', 211.595, TO_TIMESTAMP('18-SEP-25 12.05.41.173000000 PM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO Trade (tradeId, instrumentId, quantity, executionPrice, direction, clientId, orderId, cashValue, tradeDateTime) VALUES
('pcblx4l6nks-ndd1ux3c8ed-oks8nu03oui', 'T67890', 200, 1.0338, 'B', '1655292141', 'ORD-1757312483946', 208.8175, TO_TIMESTAMP('08-SEP-25 11.51.24.044000000 AM','DD-MON-RR HH.MI.SSXFF AM'));
INSERT INTO Trade (tradeId, instrumentId, quantity, executionPrice, direction, clientId, orderId, cashValue, tradeDateTime) VALUES
('yjo99v6oteh-gpmdna066qp-08asu1o2btfd', 'C100', 10, 95.42, 'S', '1655292141', 'ORD-1757312443473', 963.742, TO_TIMESTAMP('08-SEP-25 11.50.43.628000000 AM','DD-MON-RR HH.MI.SSXFF AM'));

COMMIT;
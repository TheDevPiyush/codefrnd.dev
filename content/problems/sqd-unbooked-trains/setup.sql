CREATE TABLE trains (id INTEGER PRIMARY KEY, name TEXT, source TEXT, destination TEXT);
CREATE TABLE bookings (id INTEGER PRIMARY KEY, train_id INTEGER, passenger TEXT, travel_date TEXT, seats INTEGER, fare INTEGER);

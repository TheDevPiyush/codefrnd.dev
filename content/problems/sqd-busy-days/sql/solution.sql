SELECT travel_date, SUM(seats) AS seats FROM bookings GROUP BY travel_date HAVING SUM(seats) >= 10 ORDER BY travel_date;

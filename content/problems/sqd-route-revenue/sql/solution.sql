SELECT t.source || ' - ' || t.destination AS route, SUM(b.seats * b.fare) AS revenue
FROM bookings b
JOIN trains t ON b.train_id = t.id
GROUP BY route
ORDER BY revenue DESC, route;

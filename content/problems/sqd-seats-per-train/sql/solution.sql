SELECT t.name, IFNULL(SUM(b.seats), 0) AS seats
FROM trains t
LEFT JOIN bookings b ON b.train_id = t.id
GROUP BY t.id, t.name
ORDER BY seats DESC, t.name;

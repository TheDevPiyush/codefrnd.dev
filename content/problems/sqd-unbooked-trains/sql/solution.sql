SELECT t.name FROM trains t LEFT JOIN bookings b ON b.train_id = t.id WHERE b.id IS NULL ORDER BY t.name;

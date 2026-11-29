SELECT c.name, SUM(o.qty * o.price) AS spent
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY spent DESC, c.name;

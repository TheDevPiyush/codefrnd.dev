SELECT c.city, SUM(o.amount) AS revenue
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.city
ORDER BY revenue DESC, c.city
LIMIT 1;

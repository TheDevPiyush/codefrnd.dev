SELECT o.id, c.name, o.item, o.qty
FROM orders o
JOIN customers c ON o.customer_id = c.id;

SELECT
  SUM(qty * price) AS revenue,
  ROUND(AVG(qty * price), 2) AS average_order,
  MIN(qty * price) AS smallest,
  MAX(qty * price) AS largest
FROM orders;

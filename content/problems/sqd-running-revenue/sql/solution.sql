SELECT month, revenue, SUM(revenue) OVER (ORDER BY month) AS running_total
FROM (SELECT SUBSTR(order_date, 1, 7) AS month, SUM(amount) AS revenue FROM orders GROUP BY month)
ORDER BY month;

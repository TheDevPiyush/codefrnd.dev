SELECT month, revenue, revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM (SELECT SUBSTR(order_date, 1, 7) AS month, SUM(amount) AS revenue FROM orders GROUP BY month)
ORDER BY month;

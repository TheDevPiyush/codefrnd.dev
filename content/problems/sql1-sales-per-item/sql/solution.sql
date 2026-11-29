SELECT item, SUM(qty) AS sold, SUM(qty * price) AS revenue FROM orders GROUP BY item;

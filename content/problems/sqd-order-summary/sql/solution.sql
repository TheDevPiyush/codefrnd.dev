SELECT COUNT(*) AS orders, IFNULL(SUM(amount), 0) AS total FROM orders;

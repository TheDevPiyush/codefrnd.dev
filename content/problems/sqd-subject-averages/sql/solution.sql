SELECT subject, ROUND(AVG(marks), 2) AS average FROM results GROUP BY subject ORDER BY average DESC, subject;

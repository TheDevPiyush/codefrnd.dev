SELECT d.name AS department, COUNT(*) AS students, ROUND(AVG(s.marks), 2) AS average
FROM students s
JOIN departments d ON s.dept_id = d.id
GROUP BY d.id, d.name
HAVING COUNT(*) >= 2
ORDER BY average DESC, d.name;

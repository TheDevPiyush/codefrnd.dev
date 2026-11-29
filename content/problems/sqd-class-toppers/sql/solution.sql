SELECT s.name, SUM(r.marks) AS total
FROM students s
JOIN results r ON r.student_id = s.id
GROUP BY s.id, s.name
HAVING SUM(r.marks) = (SELECT MAX(total) FROM (SELECT SUM(marks) AS total FROM results GROUP BY student_id))
ORDER BY s.name;

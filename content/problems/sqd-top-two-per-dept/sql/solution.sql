SELECT dept, name, total
FROM (
  SELECT s.dept, s.name, SUM(r.marks) AS total,
         DENSE_RANK() OVER (PARTITION BY s.dept ORDER BY SUM(r.marks) DESC) AS place
  FROM students s
  JOIN results r ON r.student_id = s.id
  GROUP BY s.id, s.dept, s.name
)
WHERE place <= 2
ORDER BY dept, total DESC, name;

SELECT dept, name, total, RANK() OVER (PARTITION BY dept ORDER BY total DESC) AS rank
FROM (
  SELECT s.dept, s.name, SUM(r.marks) AS total
  FROM students s
  JOIN results r ON r.student_id = s.id
  GROUP BY s.id, s.dept, s.name
)
ORDER BY dept, rank, name;

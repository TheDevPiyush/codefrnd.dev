SELECT dept, COUNT(*) AS students FROM students GROUP BY dept ORDER BY students DESC, dept;

SELECT s.name FROM students s LEFT JOIN results r ON r.student_id = s.id WHERE r.student_id IS NULL ORDER BY s.name;

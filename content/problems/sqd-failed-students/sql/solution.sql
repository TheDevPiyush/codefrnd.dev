SELECT DISTINCT s.name FROM students s JOIN results r ON r.student_id = s.id WHERE r.marks < 35 ORDER BY s.name;

SELECT DISTINCT s.name AS student_name, e.grade
FROM students s
INNER JOIN enrollments e ON s.id = e.student_id
WHERE e.grade > 8.0;
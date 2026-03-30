SELECT *
FROM students
ORDER BY name ASC;

SELECT *
FROM students
WHERE name LIKE '%García%';

SELECT name, email
FROM students
ORDER BY created_at DESC;
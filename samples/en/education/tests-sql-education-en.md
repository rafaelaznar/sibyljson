# SQL tests · Education (8 tables, 308 queries, 39 scripts)

Document generated from `tests-sql-education.json`.

**Contents:** 8 tables · 308 queries · 39 scripts.

> Load `tests-sql-education.json` with the **Data** button in sibylmarkdown so that the embeds in this document run each query and script and show their result.

## Queries

### A · Basics and aggregation

#### A01 · All campuses

SELECT * over campuses: the columns in table order and the 4 rows by identifier.

Keywords: `education`, `basics`, `campuses`, `select-star`

```sql
SELECT * FROM campuses ORDER BY id_campus
```

{{query:A01 · All campuses}}

#### A02 · Projection with aliases and arithmetic

Divides the capacity by 1000 and sorts by capacity descending: the 4 campuses from largest to smallest.

Keywords: `education`, `basics`, `campuses`

```sql
SELECT name AS campus, city, max_capacity / 1000 AS capacity_thousands, founded_year FROM campuses ORDER BY max_capacity DESC
```

{{query:A02 · Projection with aliases and arithmetic}}

#### A03 · Large classrooms (>= 55 seats)

Numeric filter with >= and order by capacity descending and code: 5 classrooms.

Keywords: `education`, `basics`, `classrooms`

```sql
SELECT code, capacity, floor FROM classrooms WHERE capacity >= 55 ORDER BY capacity DESC, code
```

{{query:A03 · Large classrooms (>= 55 seats)}}

#### A04 · Classrooms with a projector

Boolean filter (has_projector = true): 10 classrooms sorted by capacity.

Keywords: `education`, `basics`, `classrooms`

```sql
SELECT code, capacity FROM classrooms WHERE has_projector = true ORDER BY capacity DESC, code
```

{{query:A04 · Classrooms with a projector}}

#### A05 · Teachers who do not research and have a heavy load

AND of a boolean (false) and a range (>= 10 h): 3 teachers.

Keywords: `education`, `basics`, `teachers`

```sql
SELECT name, last_name, category, weekly_hours FROM teachers WHERE is_researcher = false AND weekly_hours >= 10 ORDER BY weekly_hours DESC, last_name
```

{{query:A05 · Teachers who do not research and have a heavy load}}

#### A06 · Students with no phone

IS NULL over a field with gaps: 8 students.

Keywords: `education`, `basics`, `students`, `null`

```sql
SELECT name, last_name FROM students WHERE phone IS NULL ORDER BY last_name
```

{{query:A06 · Students with no phone}}

#### A07 · Teachers with an office (IS NOT NULL) in upper case

IS NOT NULL plus UPPER over two columns: 9 teachers with an office, the 3 associates without one are left out.

Keywords: `education`, `basics`, `teachers`, `null`

```sql
SELECT id_teacher, UPPER(name) AS name, UPPER(last_name) AS last_name, office FROM teachers WHERE office IS NOT NULL ORDER BY id_teacher
```

{{query:A07 · Teachers with an office (IS NOT NULL) in upper case}}

#### A08 · Last names that start with G

LIKE with a trailing wildcard: 3 students called García, Gómez and Guerrero.

Keywords: `education`, `basics`, `students`, `like`

```sql
SELECT name, last_name FROM students WHERE last_name LIKE 'G%' ORDER BY id_student
```

{{query:A08 · Last names that start with G}}

#### A09 · Institutional addresses that do not start with a

LIKE and NOT LIKE combined with LIMIT 5 over the sorted address.

Keywords: `education`, `basics`, `students`, `like`

```sql
SELECT name, last_name, email FROM students WHERE email LIKE '%@alu.es' AND email NOT LIKE 'a%' ORDER BY email LIMIT 5
```

{{query:A09 · Institutional addresses that do not start with a}}

#### A10 · Three given classrooms (IN) and the remainder of the division

IN with a list of codes and the remainder operator (%): the remainder of dividing the capacity by 10.

Keywords: `education`, `basics`, `classrooms`, `in`

```sql
SELECT code, capacity, capacity % 10 AS remainder FROM classrooms WHERE code IN ('K-101', 'B-SALA', 'M-001') ORDER BY code
```

{{query:A10 · Three given classrooms (IN) and the remainder of the division}}

#### A11 · Degrees that are neither computing nor education (NOT IN)

NOT IN with three codes: Data Science, Software Engineering and Law are left.

Keywords: `education`, `basics`, `degrees`, `in`

```sql
SELECT code, name, level FROM degrees WHERE code NOT IN ('GINF', 'GMED', 'GEDU') ORDER BY code
```

{{query:A11 · Degrees that are neither computing nor education (NOT IN)}}

#### A12 · Enrollments passed with a grade between 7 and 8 (BETWEEN)

BETWEEN includes the ends: 12 enrollments with a grade of 7, 7.5 or 8, sorted by grade.

Keywords: `education`, `basics`, `enrollments`, `between`

```sql
SELECT id_enrollment, grade FROM enrollments WHERE grade BETWEEN 7 AND 8 ORDER BY grade, id_enrollment
```

{{query:A12 · Enrollments passed with a grade between 7 and 8 (BETWEEN)}}

#### A13 · First and second year subjects with few credits

Parentheses with OR, a boolean and NOT BETWEEN: 9 compulsory subjects of years 1 and 2 with fewer than 7 credits.

Keywords: `education`, `basics`, `subjects`, `between`

```sql
SELECT name, year, credits FROM subjects WHERE (year = 1 OR year = 2) AND is_compulsory = true AND credits NOT BETWEEN 7 AND 10 ORDER BY name
```

{{query:A13 · First and second year subjects with few credits}}

#### A14 · Teacher categories (DISTINCT)

DISTINCT over a text column: 4 professional categories.

Keywords: `education`, `basics`, `teachers`, `distinct`

```sql
SELECT DISTINCT category FROM teachers ORDER BY category
```

{{query:A14 · Teacher categories (DISTINCT)}}

#### A15 · Level/officialness combinations (DISTINCT of two columns)

DISTINCT over two columns, a boolean included: 3 combinations.

Keywords: `education`, `basics`, `degrees`, `distinct`

```sql
SELECT DISTINCT level, is_official FROM degrees ORDER BY level, is_official
```

{{query:A15 · Level/officialness combinations (DISTINCT of two columns)}}

#### A16 · Totals of the records (COUNT, DISTINCT, MIN, MAX, SUM)

Aggregates with no GROUP BY: 48 enrollments, 32 graded, 21 students and 14 subjects with enrollments.

Keywords: `education`, `basics`, `enrollments`, `aggregate`, `distinct`

```sql
SELECT COUNT(*) AS enrollments, COUNT(grade) AS with_grade, COUNT(DISTINCT id_student) AS students, COUNT(DISTINCT id_subject) AS subjects, MIN(grade) AS min_grade, MAX(grade) AS max_grade, SUM(grade) AS grade_sum FROM enrollments
```

{{query:A16 · Totals of the records (COUNT, DISTINCT, MIN, MAX, SUM)}}

#### A17 · Enrollments by status

GROUP BY with two aggregates: the 13 active and the 3 cancelled have no grade, the 32 passed do.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `aggregate`

```sql
SELECT status, COUNT(*) AS total, COUNT(grade) AS graded FROM enrollments GROUP BY status ORDER BY total DESC, status
```

{{query:A17 · Enrollments by status}}

#### A18 · Enrollments by academic year (HAVING)

GROUP BY with HAVING COUNT(*) > 20: both years go over the threshold.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `having`, `aggregate`

```sql
SELECT academic_year, COUNT(*) AS total FROM enrollments GROUP BY academic_year HAVING COUNT(*) > 20 ORDER BY academic_year
```

{{query:A18 · Enrollments by academic year (HAVING)}}

#### A19 · Students with three or more enrollments

GROUP BY over the M:M plus HAVING >= 3: 10 students, one of them with 4 enrollments.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `having`, `aggregate`

```sql
SELECT id_student, COUNT(*) AS enrollments FROM enrollments GROUP BY id_student HAVING COUNT(*) >= 3 ORDER BY enrollments DESC, id_student
```

{{query:A19 · Students with three or more enrollments}}

#### A20 · Classrooms by the first letter of the code (GROUP BY with an expression)

GROUP BY over SUBSTR: 7 different initials with their number of classrooms and added seats.

Keywords: `education`, `basics`, `classrooms`, `group-by`, `aggregate`

```sql
SELECT SUBSTR(code, 1, 1) AS initial, COUNT(*) AS classrooms, SUM(capacity) AS seats FROM classrooms GROUP BY SUBSTR(code, 1, 1) ORDER BY initial
```

{{query:A20 · Classrooms by the first letter of the code (GROUP BY with an expression)}}

#### A21 · Grades of subject 6, from highest to lowest (NULLS LAST)

ORDER BY ... DESC NULLS LAST: the cancelled enrollment with no grade goes last.

Keywords: `education`, `basics`, `enrollments`

```sql
SELECT id_enrollment, grade FROM enrollments WHERE id_subject = 6 ORDER BY grade DESC NULLS LAST, id_enrollment
```

{{query:A21 · Grades of subject 6, from highest to lowest (NULLS LAST)}}

#### A22 · Grades of subject 6, from lowest to highest (nulls first)

In ASC the nulls go first by default: the enrollment with no grade heads the result.

Keywords: `education`, `basics`, `enrollments`

```sql
SELECT id_enrollment, grade FROM enrollments WHERE id_subject = 6 ORDER BY grade ASC, id_enrollment
```

{{query:A22 · Grades of subject 6, from lowest to highest (nulls first)}}

#### A23 · Oldest students, page 2 (LIMIT/OFFSET)

It sorts by date of birth and skips the first two rows: 4 rows from the third one on.

Keywords: `education`, `basics`, `students`

```sql
SELECT name, last_name, birth_date FROM students ORDER BY birth_date LIMIT 4 OFFSET 2
```

{{query:A23 · Oldest students, page 2 (LIMIT/OFFSET)}}

#### A24 · Four students starting at the fourth (MySQL style LIMIT)

LIMIT 3, 4 is the same as OFFSET 3 LIMIT 4: it returns identifiers 4 to 7.

Keywords: `education`, `basics`, `students`

```sql
SELECT id_student, name FROM students ORDER BY id_student LIMIT 3, 4
```

{{query:A24 · Four students starting at the fourth (MySQL style LIMIT)}}

#### A25 · Record of three students (concatenation and text functions)

|| concatenates, LENGTH counts characters and SUBSTR trims: last names in upper case and three initials.

Keywords: `education`, `basics`, `students`, `in`

```sql
SELECT UPPER(last_name) || ', ' || name AS record, LENGTH(name) AS letters, SUBSTR(name, 1, 3) AS initials FROM students WHERE id_student IN (1, 9, 14) ORDER BY id_student
```

{{query:A25 · Record of three students (concatenation and text functions)}}

#### A26 · Missing grades: COALESCE, IFNULL, NULLIF and ROUND

The null values are replaced by -1 and 0; NULLIF turns «cancelled» into null and the distance to 7.5 spreads the null.

Keywords: `education`, `basics`, `enrollments`, `in`

```sql
SELECT id_enrollment, COALESCE(grade, -1) AS grade_coalesce, IFNULL(grade, 0) AS grade_ifnull, NULLIF(status, 'cancelled') AS status_or_null, ROUND(ABS(grade - 7.5), 2) AS distance FROM enrollments WHERE id_enrollment IN (2, 6, 28, 30, 48) ORDER BY id_enrollment
```

{{query:A26 · Missing grades: COALESCE, IFNULL, NULLIF and ROUND}}

#### A27 · Campus phone normalised

IFNULL + TRIM + NULLIF: the campus with no phone returns null instead of an empty string.

Keywords: `education`, `basics`, `campuses`

```sql
SELECT id_campus, NULLIF(TRIM(IFNULL(phone, '')), '') AS phone, name FROM campuses ORDER BY id_campus
```

{{query:A27 · Campus phone normalised}}

#### A28 · Boards that are not digital (comment and brackets)

The -- comment is ignored, [code] is the same as code and <> also discards the nulls.

Keywords: `education`, `basics`, `classrooms`

```sql
-- Classrooms with a chalk board (those with an unknown board do not count)
SELECT [code] AS classroom, [board_type] AS board, capacity FROM classrooms WHERE board_type <> 'digital' ORDER BY code
```

{{query:A28 · Boards that are not digital (comment and brackets)}}

#### A29 · Teachers who are not associates (NOT)

NOT over an equality: 9 of the 12 teachers are left.

Keywords: `education`, `basics`, `teachers`

```sql
SELECT name, category FROM teachers WHERE NOT (category = 'Associate') ORDER BY id_teacher
```

{{query:A29 · Teachers who are not associates (NOT)}}

#### A30 · A query with no results

No classroom goes over 200 seats: the result has the columns and zero rows (rowCount 0).

Keywords: `education`, `basics`, `classrooms`

```sql
SELECT code FROM classrooms WHERE capacity > 200
```

{{query:A30 · A query with no results}}

#### A31 · Average grade per subject (HAVING and ORDER BY by alias)

Only subjects with two or more grades; it sorts by the average and a tie is broken by identifier.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `having`, `aggregate`

```sql
SELECT id_subject, COUNT(*) AS enrollments, COUNT(grade) AS graded, ROUND(AVG(grade), 2) AS average_grade FROM enrollments GROUP BY id_subject HAVING COUNT(grade) >= 2 ORDER BY average_grade DESC, id_subject
```

{{query:A31 · Average grade per subject (HAVING and ORDER BY by alias)}}

#### A32 · Students and addresses per campus

GROUP BY id_campus with COUNT(*) and COUNT(email): 18 of the 24 students have an address.

Keywords: `education`, `basics`, `students`, `group-by`, `aggregate`

```sql
SELECT id_campus, COUNT(*) AS students, COUNT(email) AS with_email FROM students GROUP BY id_campus ORDER BY id_campus
```

{{query:A32 · Students and addresses per campus}}

#### A33 · Records with CONCAT (text and numbers)

Joins name and surname with CONCAT, and the degree code with the identifier: the first 7 students by identifier. The contact is null when there is no email.

Keywords: `education`, `basics`, `students`

```sql
SELECT CONCAT(name, ' ', last_name) AS student, CONCAT(degree_code, '-', id_student) AS enrollment_code, CONCAT(degree_code, ' · ', email) AS contact FROM students ORDER BY id_student LIMIT 7
```

{{query:A33 · Records with CONCAT (text and numbers)}}

#### A34 · Global totals with every aggregate (no GROUP BY)

Aggregates without GROUP BY, one of each kind: 48 enrollments, 32 graded, 21 students and 3 different statuses; total 234, minimum 5, maximum 10 and rounded average 7.31.

Keywords: `education`, `basics`, `enrollments`, `aggregate`, `distinct`

```sql
SELECT COUNT(*) AS enrollments, COUNT(grade) AS graded, COUNT(DISTINCT id_student) AS students, COUNT(DISTINCT status) AS statuses, SUM(grade) AS total_grade, MIN(grade) AS minimum, MAX(grade) AS maximum, ROUND(AVG(grade), 2) AS average FROM enrollments
```

{{query:A34 · Global totals with every aggregate (no GROUP BY)}}

#### A35 · Every aggregate by status (GROUP BY)

GROUP BY status with COUNT(*), COUNT(DISTINCT), SUM, MIN, MAX and AVG: only the 32 passed have grades; active and cancelled give NULL in the grade aggregates.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `aggregate`, `distinct`

```sql
SELECT status, COUNT(*) AS total, COUNT(DISTINCT id_student) AS students, SUM(grade) AS total_grade, MIN(grade) AS minimum, MAX(grade) AS maximum, ROUND(AVG(grade), 2) AS average FROM enrollments GROUP BY status ORDER BY total DESC, status
```

{{query:A35 · Every aggregate by status (GROUP BY)}}

#### A36 · Subjects with four enrollments and a high average (double HAVING)

HAVING with two aggregates at once: subjects with at least 4 enrollments and an average of 7 or more; four subjects meet both thresholds.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `having`, `aggregate`

```sql
SELECT id_subject, COUNT(*) AS enrollments, COUNT(grade) AS graded, ROUND(AVG(grade), 2) AS average FROM enrollments GROUP BY id_subject HAVING COUNT(*) >= 4 AND AVG(grade) >= 7 ORDER BY average DESC, id_subject
```

{{query:A36 · Subjects with four enrollments and a high average (double HAVING)}}

#### A37 · Students and contact details per campus (COUNT of columns with NULL)

COUNT(*) counts rows and COUNT(column) only the non-null values: campus 2 has 6 students but fewer e-mails and phones. HAVING keeps the campuses with 5 students or more.

Keywords: `education`, `basics`, `students`, `group-by`, `having`, `aggregate`

```sql
SELECT id_campus, COUNT(*) AS students, COUNT(email) AS with_email, COUNT(phone) AS with_phone FROM students GROUP BY id_campus HAVING COUNT(*) >= 5 ORDER BY students DESC, id_campus
```

{{query:A37 · Students and contact details per campus (COUNT of columns with NULL)}}

#### A38 · Teachers by category with distinct offices (HAVING COUNT DISTINCT)

COUNT(office) ignores nulls and COUNT(DISTINCT office) counts distinct offices: the three assistant teachers have no office and are filtered out by the HAVING.

Keywords: `education`, `basics`, `teachers`, `group-by`, `having`, `aggregate`, `distinct`

```sql
SELECT category, COUNT(*) AS teachers, COUNT(office) AS with_office, COUNT(DISTINCT office) AS offices FROM teachers GROUP BY category HAVING COUNT(DISTINCT office) >= 2 ORDER BY offices DESC, category
```

{{query:A38 · Teachers by category with distinct offices (HAVING COUNT DISTINCT)}}

#### A39 · Enrollments by academic year and status (GROUP BY of two columns)

Grouping by two columns with HAVING: only two combinations reach 10 enrollments; the active one has no grades and its total is NULL.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `having`, `aggregate`

```sql
SELECT academic_year, status, COUNT(*) AS total, SUM(grade) AS total_grade FROM enrollments GROUP BY academic_year, status HAVING COUNT(*) >= 10 ORDER BY academic_year, status
```

{{query:A39 · Enrollments by academic year and status (GROUP BY of two columns)}}

#### A40 · Subjects averaging above 7.5 among graded enrollments (WHERE and HAVING)

WHERE removes enrollments without a grade before grouping and HAVING filters the groups by their average: four subjects remain, one of them with a single grade.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `having`, `aggregate`, `null`

```sql
SELECT id_subject, COUNT(*) AS enrollments, ROUND(AVG(grade), 2) AS average FROM enrollments WHERE grade IS NOT NULL GROUP BY id_subject HAVING AVG(grade) > 7.5 ORDER BY average DESC, id_subject
```

{{query:A40 · Subjects averaging above 7.5 among graded enrollments (WHERE and HAVING)}}

#### A41 · Classrooms per floor with SUM, MIN and MAX (HAVING SUM)

Per floor, COUNT(*), SUM, MIN and MAX of the capacity; HAVING keeps the floors adding up to 100 seats or more.

Keywords: `education`, `basics`, `classrooms`, `group-by`, `having`, `aggregate`

```sql
SELECT floor, COUNT(*) AS classrooms, SUM(capacity) AS seats, MIN(capacity) AS minimum, MAX(capacity) AS maximum FROM classrooms GROUP BY floor HAVING SUM(capacity) >= 100 ORDER BY seats DESC
```

{{query:A41 · Classrooms per floor with SUM, MIN and MAX (HAVING SUM)}}

#### A42 · Weekly teacher hours by category with MIN, MAX and AVG (HAVING AVG)

MIN, MAX and rounded AVG of the weekly hours by category; the HAVING requires an average of 10 hours or more.

Keywords: `education`, `basics`, `teachers`, `group-by`, `having`, `aggregate`

```sql
SELECT category, COUNT(*) AS teachers, MIN(weekly_hours) AS min_hours, MAX(weekly_hours) AS max_hours, ROUND(AVG(weekly_hours), 1) AS average_hours FROM teachers GROUP BY category HAVING AVG(weekly_hours) >= 10 ORDER BY average_hours DESC
```

{{query:A42 · Weekly teacher hours by category with MIN, MAX and AVG (HAVING AVG)}}

#### A43 · Students by birth year (GROUP BY with an expression and HAVING)

GROUP BY on the year of the date (SUBSTR) with COUNT(*) and COUNT(phone); HAVING requires at least two students per year.

Keywords: `education`, `basics`, `students`, `group-by`, `having`, `aggregate`

```sql
SELECT SUBSTR(birth_date, 1, 4) AS year, COUNT(*) AS students, COUNT(phone) AS with_phone FROM students GROUP BY SUBSTR(birth_date, 1, 4) HAVING COUNT(*) >= 2 ORDER BY year
```

{{query:A43 · Students by birth year (GROUP BY with an expression and HAVING)}}

#### A44 · Aggregates over the grouped column itself (COUNT of status)

Aggregates over the grouped column and over others: COUNT(status) matches COUNT(*) and COUNT(DISTINCT status) is 1; graded only shows up in the passed rows.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `aggregate`, `distinct`

```sql
SELECT status, COUNT(*) AS total, COUNT(status) AS with_status, COUNT(DISTINCT status) AS statuses, MAX(id_enrollment) AS last_id, COUNT(grade) AS graded FROM enrollments GROUP BY status ORDER BY total DESC, status
```

{{query:A44 · Aggregates over the grouped column itself (COUNT of status)}}

#### A45 · HAVING with aggregates that are not in the SELECT

The HAVING uses COUNT(*) and SUM(grade), which do not appear in the SELECT: only the passed enrollments meet both thresholds.

Keywords: `education`, `basics`, `enrollments`, `group-by`, `having`, `aggregate`

```sql
SELECT status FROM enrollments GROUP BY status HAVING COUNT(*) >= 13 AND SUM(grade) > 200 ORDER BY status
```

{{query:A45 · HAVING with aggregates that are not in the SELECT}}

#### A46 · Students with an e-mail per campus (WHERE, GROUP BY and HAVING)

WHERE filters before grouping: per campus, COUNT(*) of students with an institutional e-mail and COUNT(phone) of those with a phone; HAVING requires 4 or more.

Keywords: `education`, `basics`, `students`, `group-by`, `having`, `aggregate`, `like`

```sql
SELECT id_campus, COUNT(*) AS students, COUNT(phone) AS with_phone FROM students WHERE email LIKE '%@alu.es' GROUP BY id_campus HAVING COUNT(*) >= 4 ORDER BY students DESC, id_campus
```

{{query:A46 · Students with an e-mail per campus (WHERE, GROUP BY and HAVING)}}

#### A47 · REGEXPR_REPLACE: spaces, groups and global replacement

Normalizes spaces, reorders a comma-separated name with a group and rewrites every code with a global regular expression.

Keywords: `education`, `basics`, `regexpr-replace`, `groups`, `global`

```sql
SELECT TRIM(REGEXPR_REPLACE('  North   Campus  ', '[ ]+', ' ')) AS normalized,
       REGEXPR_REPLACE('Campus, North', '([^,]+), (.+)', '$2 $1') AS reordered,
       REGEXPR_REPLACE('A-01 / B-02', '[A-Z]-([0-9]+)', 'code-$1') AS codes
FROM campuses
WHERE id_campus = 1
```

{{query:A47 · REGEXPR_REPLACE: spaces, groups and global replacement}}

#### A48 · REGEXPR_INSTR: first match position and flags

The three examples: 123 starts at 4, no digit gives 0 and the ^ anchor matches at 1. It also checks the i flag, the alias REGEXP_INSTR and a NULL text.

Keywords: `education`, `regex`, `functions`, `position`

```sql
SELECT REGEXPR_INSTR('abc123def', '[0-9]+') AS digits, REGEXPR_INSTR('hola', '[0-9]+') AS no_match, REGEXPR_INSTR('404 Not Found', '^[0-9]+') AS at_start, REGEXPR_INSTR('xxABCyy', 'abc', 'i') AS with_flag, REGEXPR_INSTR('xxABCyy', 'abc') AS without_flag, REGEXP_INSTR('abc123def', '[0-9]+') AS alias, REGEXPR_INSTR(NULL, '[0-9]+') AS null_text FROM campuses LIMIT 1
```

{{query:A48 · REGEXPR_INSTR: first match position and flags}}

#### A49 · REGEXPR_INSTR over classroom codes

Finds the first digit of each code: B-SALA has none, while C-LAB1 and K-101 start their digits at 6 and 3.

Keywords: `education`, `regex`, `functions`, `classrooms`

```sql
SELECT code, REGEXPR_INSTR(code, '[0-9]+') AS first_digit FROM classrooms WHERE code IN ('K-101', 'B-SALA', 'C-LAB1') ORDER BY code
```

{{query:A49 · REGEXPR_INSTR over classroom codes}}

#### A50 · All campuses on one line

GROUP_CONCAT over the names of the 4 campuses: default «, » separator and no separator after the last value.

Keywords: `education`, `aggregation`, `campuses`, `group_concat`

```sql
SELECT GROUP_CONCAT(name SEPARATOR ', ') AS campuses FROM campuses
```

{{query:A50 · All campuses on one line}}

#### A51 · Campuses by country, sorted inside the group

Groups by country and sorts the names with ORDER BY inside GROUP_CONCAT: each group comes out as a single row.

Keywords: `education`, `aggregation`, `campuses`, `country`, `group_concat`, `order-by`

```sql
SELECT country, GROUP_CONCAT(name ORDER BY name ASC SEPARATOR '; ') AS campuses FROM campuses GROUP BY country ORDER BY country
```

{{query:A51 · Campuses by country, sorted inside the group}}

#### A52 · Distinct categories of teachers

GROUP_CONCAT with DISTINCT and ORDER BY: removes the repeated categories and sorts them alphabetically.

Keywords: `education`, `aggregation`, `teachers`, `category`, `group_concat`, `distinct`

```sql
SELECT GROUP_CONCAT(DISTINCT category ORDER BY category ASC SEPARATOR ' · ') AS categories FROM teachers
```

{{query:A52 · Distinct categories of teachers}}

#### A53 · Five students’ last names (TOP 5)

TOP 5 applied after ORDER BY: concatenates only the first five last names in alphabetical order.

Keywords: `education`, `aggregation`, `students`, `last-name`, `group_concat`, `top`, `order-by`

```sql
SELECT GROUP_CONCAT(last_name TOP 5 ORDER BY last_name ASC SEPARATOR ', ') AS last_names FROM students
```

{{query:A53 · Five students’ last names (TOP 5)}}

#### A54 · Classroom capacities, from largest to smallest

The numbers are converted to text and sorted with ORDER BY DESC; the «/» separator is not left after the last capacity.

Keywords: `education`, `aggregation`, `classrooms`, `capacity`, `group_concat`, `order-by`

```sql
SELECT GROUP_CONCAT(capacity ORDER BY capacity DESC SEPARATOR '/') AS capacities FROM classrooms
```

{{query:A54 · Classroom capacities, from largest to smallest}}

#### A55 · Two distinct last names per category

Combines GROUP BY, DISTINCT, TOP 2, ORDER BY and SEPARATOR in the same call.

Keywords: `education`, `aggregation`, `teachers`, `category`, `last-name`, `group_concat`, `distinct`, `top`, `order-by`

```sql
SELECT category, GROUP_CONCAT(DISTINCT last_name TOP 2 ORDER BY last_name ASC SEPARATOR '; ') AS last_names FROM teachers GROUP BY category ORDER BY category
```

{{query:A55 · Two distinct last names per category}}

#### A56 · Subjects of each degree

GROUP_CONCAT over a join: gathers the names of the subjects of each degree, without repeats and in order.

Keywords: `education`, `aggregation`, `degrees`, `subjects`, `join`, `group_concat`, `distinct`, `order-by`

```sql
SELECT d.name AS degree, GROUP_CONCAT(DISTINCT sub.name ORDER BY sub.name ASC SEPARATOR ', ') AS subjects FROM degrees AS d JOIN subjects AS sub ON sub.degree_code = d.code GROUP BY d.name ORDER BY d.name
```

{{query:A56 · Subjects of each degree}}

#### A57 · Campus phones (nulls are ignored)

GROUP_CONCAT ignores the null phone of one campus: it concatenates only the three phones that exist.

Keywords: `education`, `aggregation`, `campuses`, `phone`, `group_concat`, `null`

```sql
SELECT GROUP_CONCAT(phone SEPARATOR ' | ') AS phones FROM campuses
```

{{query:A57 · Campus phones (nulls are ignored)}}

### B · Joins

#### B01 · Campuses with their buildings (INNER JOIN)

1:M join by id_campus: the 8 buildings with the name of their campus, sorted by campus and building.

Keywords: `education`, `joins`, `campuses`, `buildings`, `join`

```sql
SELECT s.name AS campus, e.name AS building, e.floors, e.has_lift FROM campuses AS s INNER JOIN buildings AS e ON e.id_campus = s.id_campus ORDER BY s.id_campus, e.id_building
```

{{query:B01 · Campuses with their buildings (INNER JOIN)}}

#### B02 · Three tables: large classrooms of campus 1

campuses → buildings → classrooms with a filter by campus and capacity: 3 classrooms, from largest to smallest.

Keywords: `education`, `joins`, `campuses`, `buildings`, `classrooms`, `join`

```sql
SELECT s.name AS campus, e.name AS building, a.code, a.capacity FROM campuses AS s INNER JOIN buildings AS e ON e.id_campus = s.id_campus INNER JOIN classrooms AS a ON a.id_building = e.id_building WHERE s.id_campus = 1 AND a.capacity >= 45 ORDER BY a.capacity DESC, a.code
```

{{query:B02 · Three tables: large classrooms of campus 1}}

#### B03 · Campuses with no buildings (LEFT JOIN with no pair)

LEFT JOIN plus IS NULL: the 4 campuses have buildings, so the result is empty.

Keywords: `education`, `joins`, `campuses`, `buildings`, `join`, `null`

```sql
SELECT s.name AS campus FROM campuses AS s LEFT JOIN buildings AS e ON e.id_campus = s.id_campus WHERE e.id_building IS NULL ORDER BY s.id_campus
```

{{query:B03 · Campuses with no buildings (LEFT JOIN with no pair)}}

#### B03b · Buildings with no classrooms

LEFT JOIN with IS NULL: only the Sports Pavilion is left with no classrooms.

Keywords: `education`, `joins`, `buildings`, `classrooms`, `join`, `null`

```sql
SELECT e.id_building, e.name FROM buildings AS e LEFT JOIN classrooms AS a ON a.id_building = e.id_building WHERE a.id_classroom IS NULL ORDER BY e.id_building
```

{{query:B03b · Buildings with no classrooms}}

#### B04 · Teachers with no subjects

LEFT JOIN teachers → subjects with IS NULL: 3 associates teach no subject.

Keywords: `education`, `joins`, `teachers`, `subjects`, `join`, `null`

```sql
SELECT d.id_teacher, d.name, d.last_name FROM teachers AS d LEFT JOIN subjects AS a ON a.id_teacher = d.id_teacher WHERE a.id_subject IS NULL ORDER BY d.id_teacher
```

{{query:B04 · Teachers with no subjects}}

#### B05 · Implicit join with commas (classrooms of campus 2)

FROM classrooms, buildings with the equality in the WHERE: the engine resolves it as a join.

Keywords: `education`, `joins`, `classrooms`

```sql
SELECT a.code, a.capacity, e.name AS building FROM classrooms AS a, buildings AS e WHERE a.id_building = e.id_building AND e.id_campus = 2 ORDER BY a.id_classroom
```

{{query:B05 · Implicit join with commas (classrooms of campus 2)}}

#### B06 · Subjects and credits per degree (join by a text code)

Join by degrees.code = subjects.degree_code, with COUNT and SUM per degree.

Keywords: `education`, `joins`, `degrees`, `subjects`, `join`, `group-by`, `aggregate`

```sql
SELECT e.code, e.name AS degree, COUNT(a.id_subject) AS subjects, SUM(a.credits) AS credits FROM degrees AS e INNER JOIN subjects AS a ON a.degree_code = e.code GROUP BY e.code, e.name ORDER BY credits DESC, e.code
```

{{query:B06 · Subjects and credits per degree (join by a text code)}}

#### B07 · Degrees with at least three subjects (LEFT JOIN + HAVING)

LEFT JOIN with HAVING COUNT >= 3: Computer Engineering, Primary Education and Medicine.

Keywords: `education`, `joins`, `degrees`, `subjects`, `join`, `group-by`, `having`, `aggregate`

```sql
SELECT e.code, e.name AS degree, COUNT(a.id_subject) AS subjects FROM degrees AS e LEFT JOIN subjects AS a ON a.degree_code = e.code GROUP BY e.code, e.name HAVING COUNT(a.id_subject) >= 3 ORDER BY subjects DESC, e.code
```

{{query:B07 · Degrees with at least three subjects (LEFT JOIN + HAVING)}}

#### B08 · Classrooms and seats per building

Grouping by building with COUNT and SUM: the Pythagoras Lecture Hall heads it with 150 seats.

Keywords: `education`, `joins`, `buildings`, `classrooms`, `join`, `group-by`, `aggregate`

```sql
SELECT e.id_building, e.name AS building, COUNT(a.id_classroom) AS classrooms, SUM(a.capacity) AS seats FROM buildings AS e INNER JOIN classrooms AS a ON a.id_building = e.id_building GROUP BY e.id_building, e.name ORDER BY seats DESC, e.id_building
```

{{query:B08 · Classrooms and seats per building}}

#### B09 · Classrooms per building, including those with none (LEFT JOIN)

LEFT JOIN with COUNT: the Sports Pavilion appears with 0 classrooms.

Keywords: `education`, `joins`, `buildings`, `classrooms`, `join`, `group-by`, `aggregate`

```sql
SELECT e.id_building, e.name AS building, COUNT(a.id_classroom) AS classrooms FROM buildings AS e LEFT JOIN classrooms AS a ON a.id_building = e.id_building GROUP BY e.id_building, e.name ORDER BY classrooms ASC, e.id_building
```

{{query:B09 · Classrooms per building, including those with none (LEFT JOIN)}}

#### B10 · Teaching load: subjects and classroom hours

teachers → subjects with COUNT and SUM: Elena and Carmen go over 145 hours.

Keywords: `education`, `joins`, `teachers`, `subjects`, `join`, `group-by`, `aggregate`

```sql
SELECT d.id_teacher, d.name, COUNT(a.id_subject) AS subjects, SUM(a.classroom_hours) AS hours FROM teachers AS d INNER JOIN subjects AS a ON a.id_teacher = d.id_teacher GROUP BY d.id_teacher, d.name ORDER BY hours DESC, d.id_teacher
```

{{query:B10 · Teaching load: subjects and classroom hours}}

#### B11 · Teachers with two subjects and 12 credits or more (double HAVING)

HAVING with COUNT and SUM at once: only Carmen, Elena and Marc make the cut.

Keywords: `education`, `joins`, `teachers`, `subjects`, `join`, `group-by`, `having`, `aggregate`

```sql
SELECT d.id_teacher, d.last_name, COUNT(*) AS subjects, SUM(a.credits) AS credits FROM teachers AS d INNER JOIN subjects AS a ON a.id_teacher = d.id_teacher GROUP BY d.id_teacher, d.last_name HAVING COUNT(*) >= 2 AND SUM(a.credits) >= 12 ORDER BY credits DESC, d.id_teacher
```

{{query:B11 · Teachers with two subjects and 12 credits or more (double HAVING)}}

#### B12 · Subjects with no language set, with their degree and teacher

Three tables (subjects + degrees + teachers) and IS NULL over the language.

Keywords: `education`, `joins`, `subjects`, `degrees`, `teachers`, `join`, `null`

```sql
SELECT a.id_subject, a.name AS subject, e.name AS degree, d.last_name AS teacher, a.credits FROM subjects AS a INNER JOIN degrees AS e ON e.code = a.degree_code INNER JOIN teachers AS d ON d.id_teacher = a.id_teacher WHERE a.language IS NULL ORDER BY a.id_subject
```

{{query:B12 · Subjects with no language set, with their degree and teacher}}

#### B13 · Students, addresses and phones per campus

LEFT JOIN campuses → students with three counts: 18 addresses and 16 phones in all.

Keywords: `education`, `joins`, `campuses`, `students`, `join`, `group-by`, `aggregate`

```sql
SELECT s.id_campus, s.name AS campus, COUNT(e.id_student) AS students, COUNT(e.email) AS with_email, COUNT(e.phone) AS with_phone FROM campuses AS s LEFT JOIN students AS e ON e.id_campus = s.id_campus GROUP BY s.id_campus, s.name ORDER BY students DESC, s.id_campus
```

{{query:B13 · Students, addresses and phones per campus}}

#### B14 · Cartesian product (6 degrees × 4 campuses)

With no join condition you get every combination; LIMIT 6 shows the first ones.

Keywords: `education`, `joins`, `degrees`

```sql
SELECT e.code, s.name AS campus FROM degrees AS e, campuses AS s ORDER BY e.code, s.id_campus LIMIT 6
```

{{query:B14 · Cartesian product (6 degrees × 4 campuses)}}

#### B15 · The five largest classrooms (JOIN + ORDER BY alias + LIMIT)

It sorts by the alias of a column and by the classroom code; the tie at 55 seats is decided by the classroom.

Keywords: `education`, `joins`, `classrooms`, `buildings`, `join`

```sql
SELECT a.code AS classroom, a.capacity AS seats, e.name AS building FROM classrooms AS a INNER JOIN buildings AS e ON e.id_building = a.id_building ORDER BY seats DESC, classroom LIMIT 5
```

{{query:B15 · The five largest classrooms (JOIN + ORDER BY alias + LIMIT)}}

#### B16 · Distinct teachers per degree (COUNT DISTINCT)

COUNT(DISTINCT id_teacher) per degree: Computer Engineering is the one that spreads its teaching over more teachers.

Keywords: `education`, `joins`, `degrees`, `subjects`, `join`, `group-by`, `aggregate`, `distinct`

```sql
SELECT e.code, COUNT(DISTINCT a.id_teacher) AS distinct_teachers, COUNT(*) AS subjects FROM degrees AS e INNER JOIN subjects AS a ON a.degree_code = e.code GROUP BY e.code ORDER BY distinct_teachers DESC, e.code
```

{{query:B16 · Distinct teachers per degree (COUNT DISTINCT)}}

#### B17 · Teaching hours per category (MIN and MAX)

GROUP BY category with a count and the extremes: senior lecturers are the most numerous.

Keywords: `education`, `joins`, `teachers`, `group-by`, `aggregate`

```sql
SELECT category, COUNT(*) AS teachers, MIN(weekly_hours) AS min_hours, MAX(weekly_hours) AS max_hours FROM teachers GROUP BY category ORDER BY teachers DESC, category
```

{{query:B17 · Teaching hours per category (MIN and MAX)}}

#### B18 · Basic subjects of years one and two with their teacher

Join teachers → subjects with BETWEEN, >= and a boolean in the WHERE: 8 subjects.

Keywords: `education`, `joins`, `teachers`, `subjects`, `join`, `between`

```sql
SELECT d.name, d.last_name, a.name AS subject, a.year FROM teachers AS d INNER JOIN subjects AS a ON a.id_teacher = d.id_teacher WHERE a.year BETWEEN 1 AND 2 AND a.credits >= 6 AND a.is_compulsory = true ORDER BY a.id_subject
```

{{query:B18 · Basic subjects of years one and two with their teacher}}

#### B19 · Enrollments and average grade per level (Bachelor / Master)

Four tables and ROUND(AVG()): masters raise the average of the bachelor (43 enrollments against 5).

Keywords: `education`, `joins`, `degrees`, `subjects`, `enrollments`, `join`, `group-by`, `aggregate`, `distinct`

```sql
SELECT e.level, COUNT(DISTINCT m.id_enrollment) AS enrollments, ROUND(AVG(m.grade), 2) AS average_grade FROM degrees AS e INNER JOIN subjects AS a ON a.degree_code = e.code INNER JOIN enrollments AS m ON m.id_subject = a.id_subject GROUP BY e.level ORDER BY average_grade DESC
```

{{query:B19 · Enrollments and average grade per level (Bachelor / Master)}}

#### B20 · Optional subjects and their degree

Boolean filter (is_compulsory = false) over the join degrees ↔ subjects: 5 optional subjects.

Keywords: `education`, `joins`, `subjects`, `degrees`, `join`

```sql
SELECT a.id_subject, a.name, e.name AS degree, a.language FROM subjects AS a INNER JOIN degrees AS e ON e.code = a.degree_code WHERE a.is_compulsory = false ORDER BY a.id_subject
```

{{query:B20 · Optional subjects and their degree}}

#### B21 · Master students with their degree

Join students → degrees by the text code, filtering by level Master: 4 students.

Keywords: `education`, `joins`, `students`, `degrees`, `join`

```sql
SELECT st.id_student, st.name, st.last_name, e.name AS degree, e.level FROM students AS st INNER JOIN degrees AS e ON e.code = st.degree_code WHERE e.level = 'Master' ORDER BY st.id_student
```

{{query:B21 · Master students with their degree}}

#### B22 · Daily schedule of the research staff

Boolean filter and ROUND over a division, sorted by weekly hours: 6 researchers.

Keywords: `education`, `joins`, `teachers`

```sql
SELECT d.name, d.weekly_hours, ROUND(d.weekly_hours / 5, 1) AS hours_per_day FROM teachers AS d WHERE d.is_researcher = true ORDER BY d.weekly_hours DESC, d.id_teacher
```

{{query:B22 · Daily schedule of the research staff}}

#### B23 · All teachers and their subject count (RIGHT JOIN)

RIGHT JOIN keeps every teacher: the 16 subjects are paired with their teacher and the 3 teachers without a subject get a count of 0.

Keywords: `education`, `joins`, `teachers`, `subjects`, `join`, `group-by`, `aggregate`

```sql
SELECT d.last_name AS teacher, COUNT(a.id_subject) AS subjects FROM subjects AS a RIGHT JOIN teachers AS d ON a.id_teacher = d.id_teacher GROUP BY d.last_name ORDER BY subjects DESC, teacher
```

{{query:B23 · All teachers and their subject count (RIGHT JOIN)}}

#### B24 · Teachers without subjects (RIGHT JOIN + IS NULL)

The RIGHT JOIN keeps every teacher and the IS NULL filter leaves the 3 without a subject, with their category.

Keywords: `education`, `joins`, `teachers`, `subjects`, `join`, `null`

```sql
SELECT d.last_name AS teacher, d.category FROM subjects AS a RIGHT JOIN teachers AS d ON a.id_teacher = d.id_teacher WHERE a.id_subject IS NULL ORDER BY d.last_name
```

{{query:B24 · Teachers without subjects (RIGHT JOIN + IS NULL)}}

#### B25 · Two passes over teachers and their subjects (comma + LEFT JOIN)

The comma source is crossed after the LEFT JOIN: the 3 teachers without a subject appear once per pass (6 rows).

Keywords: `education`, `joins`, `teachers`, `subjects`, `comma`, `join`, `null`

```sql
SELECT p.label AS phase, d.last_name AS teacher, a.name AS subject FROM (VALUES ('first'), ('second')) AS p(label), teachers AS d LEFT JOIN subjects AS a ON a.id_teacher = d.id_teacher WHERE a.id_subject IS NULL ORDER BY phase, teacher
```

{{query:B25 · Two passes over teachers and their subjects (comma + LEFT JOIN)}}

#### B26 · Two passes over teachers and their subjects (comma + RIGHT JOIN)

The comma source is crossed after the RIGHT JOIN: the 3 teachers without a subject keep both passes (6 rows) instead of losing the comma row.

Keywords: `education`, `joins`, `teachers`, `subjects`, `comma`, `join`, `null`

```sql
SELECT p.label AS phase, d.last_name AS teacher, a.name AS subject FROM (VALUES ('first'), ('second')) AS p(label), subjects AS a RIGHT JOIN teachers AS d ON a.id_teacher = d.id_teacher WHERE a.id_subject IS NULL ORDER BY phase, teacher
```

{{query:B26 · Two passes over teachers and their subjects (comma + RIGHT JOIN)}}

### Queries and analysis

#### Relations and sets

##### C · Related queries

###### C01 · Full record of one student (M:M resolved)

Three tables over the M:M: the 4 subjects of Ana, with grade and status.

Keywords: `education`, `related-queries`, `enrollments`, `students`, `subjects`, `join`

```sql
SELECT m.id_enrollment, st.last_name AS student, a.name AS subject, m.grade, m.status FROM enrollments AS m INNER JOIN students AS st ON st.id_student = m.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject WHERE m.id_student = 1 ORDER BY m.id_enrollment
```

{{query:C01 · Full record of one student (M:M resolved)}}

###### C02 · Subjects with four or more students (large group)

It walks the M:M from subject → enrollments and groups with HAVING >= 4: 8 subjects.

Keywords: `education`, `related-queries`, `subjects`, `enrollments`, `join`, `group-by`, `having`, `aggregate`

```sql
SELECT a.id_subject, a.name AS subject, COUNT(DISTINCT m.id_student) AS students FROM subjects AS a INNER JOIN enrollments AS m ON m.id_subject = a.id_subject GROUP BY a.id_subject, a.name HAVING COUNT(DISTINCT m.id_student) >= 4 ORDER BY students DESC, a.id_subject
```

{{query:C02 · Subjects with four or more students (large group)}}

###### C03 · Load of every student (subjects and credits)

The other side of the M:M: 21 students with enrollments, sorted by credits and breaking ties by identifier.

Keywords: `education`, `related-queries`, `students`, `enrollments`, `subjects`, `join`, `group-by`, `aggregate`

```sql
SELECT st.id_student, st.name, st.last_name, COUNT(*) AS subjects, SUM(a.credits) AS credits FROM students AS st INNER JOIN enrollments AS m ON m.id_student = st.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject GROUP BY st.id_student, st.name, st.last_name ORDER BY credits DESC, st.id_student
```

{{query:C03 · Load of every student (subjects and credits)}}

###### C04 · Grades of one student with COALESCE

COALESCE turns the null of the active subject into 0 instead of leaving it empty.

Keywords: `education`, `related-queries`, `enrollments`, `subjects`, `join`

```sql
SELECT a.name AS subject, m.status, COALESCE(m.grade, 0) AS grade FROM enrollments AS m INNER JOIN subjects AS a ON a.id_subject = m.id_subject WHERE m.id_student = 4 ORDER BY a.id_subject
```

{{query:C04 · Grades of one student with COALESCE}}

###### C05 · Enrollments not graded yet (IS NULL)

The first six enrollments with no grade, with student and subject.

Keywords: `education`, `related-queries`, `enrollments`, `students`, `subjects`, `join`, `null`

```sql
SELECT m.id_enrollment, st.last_name AS student, a.name AS subject, m.status FROM enrollments AS m INNER JOIN students AS st ON st.id_student = m.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject WHERE m.grade IS NULL ORDER BY m.id_enrollment LIMIT 6
```

{{query:C05 · Enrollments not graded yet (IS NULL)}}

###### C06 · Enrollments with distinction (grade >= 9)

Six enrollments of 9 or more, from the highest grade down and breaking ties by student.

Keywords: `education`, `related-queries`, `enrollments`, `students`, `subjects`, `join`

```sql
SELECT st.last_name AS student, a.name AS subject, m.grade FROM enrollments AS m INNER JOIN students AS st ON st.id_student = m.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject WHERE m.grade >= 9 ORDER BY m.grade DESC, st.id_student
```

{{query:C06 · Enrollments with distinction (grade >= 9)}}

###### C07 · Students with no enrollment (LEFT JOIN and null average)

Three students have no enrollments: COUNT is 0 and ROUND(AVG()) is null.

Keywords: `education`, `related-queries`, `students`, `enrollments`, `join`, `group-by`, `having`, `aggregate`

```sql
SELECT st.id_student, st.name, st.last_name, COUNT(m.id_enrollment) AS enrollments, ROUND(AVG(m.grade), 2) AS average_grade FROM students AS st LEFT JOIN enrollments AS m ON m.id_student = st.id_student GROUP BY st.id_student, st.name, st.last_name HAVING COUNT(m.id_enrollment) = 0 ORDER BY st.id_student
```

{{query:C07 · Students with no enrollment (LEFT JOIN and null average)}}

###### C08 · Subjects with no enrollment

LEFT JOIN with IS NULL: Testing and Quality and Business Law are left with no students.

Keywords: `education`, `related-queries`, `subjects`, `enrollments`, `join`, `null`

```sql
SELECT a.id_subject, a.name, a.degree_code FROM subjects AS a LEFT JOIN enrollments AS m ON m.id_subject = a.id_subject WHERE m.id_enrollment IS NULL ORDER BY a.id_subject
```

{{query:C08 · Subjects with no enrollment}}

###### C09 · Coverage: students with enrollments per degree

Four tables (degrees → subjects → enrollments → students) to count the real students of every degree.

Keywords: `education`, `related-queries`, `degrees`, `subjects`, `enrollments`, `join`, `group-by`, `aggregate`, `distinct`

```sql
SELECT e.code, COUNT(DISTINCT st.id_student) AS students FROM degrees AS e INNER JOIN subjects AS a ON a.degree_code = e.code INNER JOIN enrollments AS m ON m.id_subject = a.id_subject INNER JOIN students AS st ON st.id_student = m.id_student GROUP BY e.code ORDER BY students DESC, e.code
```

{{query:C09 · Coverage: students with enrollments per degree}}

###### C10 · Nobody takes subjects of two degrees (only rowCount)

An assert with no expected rows: it is enough to check that the result is empty (rowCount 0).

Keywords: `education`, `related-queries`, `students`, `enrollments`, `subjects`, `join`, `group-by`, `having`, `aggregate`

```sql
SELECT st.id_student, COUNT(DISTINCT a.degree_code) AS degrees FROM students AS st INNER JOIN enrollments AS m ON m.id_student = st.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject GROUP BY st.id_student HAVING COUNT(DISTINCT a.degree_code) >= 2 ORDER BY st.id_student
```

{{query:C10 · Nobody takes subjects of two degrees (only rowCount)}}

###### C11 · Recognised enrollments

Boolean is_recognised = true over the M:M: 6 enrollments, one per student.

Keywords: `education`, `related-queries`, `enrollments`, `students`, `subjects`, `join`

```sql
SELECT m.id_enrollment, st.last_name AS student, a.name AS subject, e.code AS degree FROM enrollments AS m INNER JOIN students AS st ON st.id_student = m.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject INNER JOIN degrees AS e ON e.code = a.degree_code WHERE m.is_recognised = true ORDER BY m.id_enrollment
```

{{query:C11 · Recognised enrollments}}

###### C12 · Subjects of one student whatever the order (ignoreOrder)

The assert does not sort: it checks that the set of rows matches, with ignoreOrder true.

Keywords: `education`, `related-queries`, `subjects`, `enrollments`, `join`

```sql
SELECT a.name AS subject FROM subjects AS a INNER JOIN enrollments AS m ON m.id_subject = a.id_subject WHERE m.id_student = 4
```

{{query:C12 · Subjects of one student whatever the order (ignoreOrder)}}

###### C13 · Subjects with more enrollments (ORDER BY of an aggregate)

It sorts by COUNT(*) descending and cuts the first five: three subjects tie at 5 enrollments.

Keywords: `education`, `related-queries`, `subjects`, `enrollments`, `join`, `group-by`, `aggregate`

```sql
SELECT a.name AS subject, COUNT(*) AS enrollments FROM subjects AS a INNER JOIN enrollments AS m ON m.id_subject = a.id_subject GROUP BY a.name ORDER BY COUNT(*) DESC, a.name LIMIT 5
```

{{query:C13 · Subjects with more enrollments (ORDER BY of an aggregate)}}

###### C14 · Longest subject names (ORDER BY of a function)

It sorts by LENGTH(name) descending, not by the text: 5 rows.

Keywords: `education`, `related-queries`, `subjects`

```sql
SELECT a.name AS subject, LENGTH(a.name) AS letters FROM subjects AS a ORDER BY LENGTH(a.name) DESC, a.name LIMIT 5
```

{{query:C14 · Longest subject names (ORDER BY of a function)}}

###### C15 · Students with more credits enrolled (ORDER BY alias + LIMIT)

It sorts by the alias credits: Ana heads it with 24 credits and the rest tie at 19.

Keywords: `education`, `related-queries`, `students`, `enrollments`, `subjects`, `join`, `group-by`, `aggregate`

```sql
SELECT st.id_student, st.last_name, COUNT(*) AS subjects, SUM(a.credits) AS credits FROM students AS st INNER JOIN enrollments AS m ON m.id_student = st.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject GROUP BY st.id_student, st.last_name ORDER BY credits DESC, st.id_student LIMIT 4
```

{{query:C15 · Students with more credits enrolled (ORDER BY alias + LIMIT)}}

###### C16 · Average grade of the Computing subjects

Filter by degree code, aggregates and NULLS LAST: the subject with no grade goes last.

Keywords: `education`, `related-queries`, `subjects`, `enrollments`, `join`, `group-by`, `aggregate`

```sql
SELECT a.name AS subject, COUNT(m.id_enrollment) AS enrollments, COUNT(m.grade) AS graded, ROUND(AVG(m.grade), 2) AS average_grade FROM subjects AS a INNER JOIN enrollments AS m ON m.id_subject = a.id_subject WHERE a.degree_code = 'GINF' GROUP BY a.id_subject, a.name ORDER BY average_grade DESC NULLS LAST, a.id_subject
```

{{query:C16 · Average grade of the Computing subjects}}

###### C17 · Scholarship holders in Human Anatomy

A student boolean and a subject filter over the M:M: 2 of the 4 enrolled have a scholarship.

Keywords: `education`, `related-queries`, `students`, `enrollments`, `subjects`, `join`

```sql
SELECT st.last_name AS student, st.has_scholarship, a.name AS subject FROM students AS st INNER JOIN enrollments AS m ON m.id_student = st.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject WHERE st.has_scholarship = true AND m.id_subject = 5 ORDER BY st.id_student
```

{{query:C17 · Scholarship holders in Human Anatomy}}

###### C18 · Enrollments per degree and academic year

GROUP BY with two text keys: 12 combinations, in degree + year order.

Keywords: `education`, `related-queries`, `enrollments`, `subjects`, `join`, `group-by`, `aggregate`

```sql
SELECT a.degree_code, m.academic_year, COUNT(*) AS enrollments FROM enrollments AS m INNER JOIN subjects AS a ON a.id_subject = m.id_subject GROUP BY a.degree_code, m.academic_year ORDER BY a.degree_code, m.academic_year
```

{{query:C18 · Enrollments per degree and academic year}}

###### C19 · Subjects with distinctions

Grade filter and GROUP BY: Data Structures is the only one with two distinctions.

Keywords: `education`, `related-queries`, `enrollments`, `subjects`, `join`, `group-by`, `aggregate`

```sql
SELECT a.name AS subject, COUNT(*) AS outstanding FROM enrollments AS m INNER JOIN subjects AS a ON a.id_subject = m.id_subject WHERE m.grade >= 9 GROUP BY a.name ORDER BY outstanding DESC, a.name
```

{{query:C19 · Subjects with distinctions}}

###### C20 · Average per Computing student with two or more grades

Four tables, IS NOT NULL and HAVING COUNT >= 2: Ana and Sara go over 7.

Keywords: `education`, `related-queries`, `students`, `enrollments`, `subjects`, `join`, `group-by`, `having`, `aggregate`

```sql
SELECT st.id_student, st.last_name, ROUND(AVG(m.grade), 2) AS average_grade FROM students AS st INNER JOIN enrollments AS m ON m.id_student = st.id_student INNER JOIN subjects AS a ON a.id_subject = m.id_subject INNER JOIN degrees AS e ON e.code = a.degree_code WHERE e.code = 'GINF' AND m.grade IS NOT NULL GROUP BY st.id_student, st.last_name HAVING COUNT(*) >= 2 ORDER BY average_grade DESC, st.id_student
```

{{query:C20 · Average per Computing student with two or more grades}}

##### F · Subqueries

###### F01 · Students with an active enrollment (IN with a subquery)

IN with a subquery: the students whose identifier shows up in the inner SELECT.

Keywords: `education`, `subqueries`, `students`, `enrollments`, `subquery`, `in`

```sql
SELECT id_student, last_name FROM students WHERE id_student IN (SELECT id_student FROM enrollments WHERE status = 'active') ORDER BY id_student
```

{{query:F01 · Students with an active enrollment (IN with a subquery)}}

###### F02 · Students with no enrollment (NOT IN with a subquery)

NOT IN with a subquery: only the students nobody enrolled anywhere.

Keywords: `education`, `subqueries`, `students`, `enrollments`, `subquery`, `in`

```sql
SELECT id_student, last_name FROM students WHERE id_student NOT IN (SELECT id_student FROM enrollments) ORDER BY id_student
```

{{query:F02 · Students with no enrollment (NOT IN with a subquery)}}

###### F03 · Subjects with no enrollment (NOT IN with a subquery)

The subjects that do not appear in any enrollment.

Keywords: `education`, `subqueries`, `subjects`, `enrollments`, `subquery`, `in`

```sql
SELECT id_subject, name FROM subjects WHERE id_subject NOT IN (SELECT id_subject FROM enrollments) ORDER BY id_subject
```

{{query:F03 · Subjects with no enrollment (NOT IN with a subquery)}}

###### F04 · Campuses with a building of more than four floors (EXISTS)

EXISTS with a correlated subquery: it is checked again for every campus.

Keywords: `education`, `subqueries`, `campuses`, `buildings`, `subquery`, `exists`

```sql
SELECT c.id_campus, c.name FROM campuses AS c WHERE EXISTS (SELECT 1 FROM buildings AS b WHERE b.id_campus = c.id_campus AND b.floors > 4) ORDER BY c.id_campus
```

{{query:F04 · Campuses with a building of more than four floors (EXISTS)}}

###### F05 · Campuses with no building of more than four floors (NOT EXISTS)

The other side of the previous example: NOT EXISTS keeps the campuses with no match.

Keywords: `education`, `subqueries`, `campuses`, `buildings`, `subquery`, `exists`

```sql
SELECT c.id_campus, c.name FROM campuses AS c WHERE NOT EXISTS (SELECT 1 FROM buildings AS b WHERE b.id_campus = c.id_campus AND b.floors > 4) ORDER BY c.id_campus
```

{{query:F05 · Campuses with no building of more than four floors (NOT EXISTS)}}

###### F06 · Degrees with a scholarship student (EXISTS, correlated)

The subquery points at the outer degree (d.code): a correlated EXISTS.

Keywords: `education`, `subqueries`, `degrees`, `students`, `subquery`, `exists`

```sql
SELECT d.code, d.name FROM degrees AS d WHERE EXISTS (SELECT 1 FROM students AS s WHERE s.degree_code = d.code AND s.has_scholarship = TRUE) ORDER BY d.code
```

{{query:F06 · Degrees with a scholarship student (EXISTS, correlated)}}

###### F07 · Databases enrollments better than some Data Structures grade (> ANY)

x > ANY (…) is true when the grade beats at least one of the inner values.

Keywords: `education`, `subqueries`, `enrollments`, `subquery`

```sql
SELECT id_enrollment, grade FROM enrollments WHERE id_subject = 2 AND grade > ANY (SELECT grade FROM enrollments WHERE id_subject = 1) ORDER BY id_enrollment
```

{{query:F07 · Databases enrollments better than some Data Structures grade (> ANY)}}

###### F08 · The highest credits of the first year (>= ALL)

x >= ALL (…) needs the comparison to hold for every inner value: only the top credits pass.

Keywords: `education`, `subqueries`, `subjects`, `subquery`

```sql
SELECT id_subject, name, credits FROM subjects WHERE credits >= ALL (SELECT credits FROM subjects WHERE year = 1) ORDER BY id_subject
```

{{query:F08 · The highest credits of the first year (>= ALL)}}

###### F09 · Subjects with no researcher teacher (<> ALL)

x <> ALL (…) is the same as x NOT IN (…): it keeps the values that differ from every one of them.

Keywords: `education`, `subqueries`, `subjects`, `teachers`, `subquery`

```sql
SELECT id_subject, name FROM subjects WHERE id_teacher <> ALL (SELECT id_teacher FROM teachers WHERE is_researcher = TRUE) ORDER BY id_subject
```

{{query:F09 · Subjects with no researcher teacher (<> ALL)}}

###### F10 · Students with a scholarship

This query is not a test by itself: it is the view the next examples read inside a subquery.

Keywords: `education`, `subqueries`, `students`

```sql
SELECT id_student, last_name, degree_code FROM students WHERE has_scholarship = TRUE
```

{{query:F10 · Students with a scholarship}}

###### F11 · Scholarship students read from the view (subquery over a view)

The subquery reads the view F10 as if it were a table: [F10 · …] inside the IN.

Keywords: `education`, `subqueries`, `students`, `subquery`, `in`

```sql
SELECT s.id_student, s.last_name FROM students AS s WHERE s.id_student IN (SELECT id_student FROM [F10 · Students with a scholarship]) ORDER BY s.id_student
```

{{query:F11 · Scholarship students read from the view (subquery over a view)}}

###### F12 · Average grade per subject of 8 or more (derived table)

A subquery in the FROM with an alias (t) is a derived table: it is queried like any other table.

Keywords: `education`, `subqueries`, `enrollments`, `subquery`, `group-by`, `aggregate`, `null`

```sql
SELECT t.id_subject, t.avg_grade FROM (SELECT id_subject, AVG(grade) AS avg_grade FROM enrollments WHERE grade IS NOT NULL GROUP BY id_subject) AS t WHERE t.avg_grade >= 8 ORDER BY t.id_subject
```

{{query:F12 · Average grade per subject of 8 or more (derived table)}}

###### F13 · Subjects with four or more enrollments (derived table and JOIN)

The derived table is joined to the subjects table and its column total is filtered.

Keywords: `education`, `subqueries`, `enrollments`, `subjects`, `subquery`, `join`, `group-by`, `aggregate`

```sql
SELECT t.id_subject, a.name, t.total FROM (SELECT id_subject, COUNT(*) AS total FROM enrollments GROUP BY id_subject) AS t INNER JOIN subjects AS a ON a.id_subject = t.id_subject WHERE t.total >= 4 ORDER BY t.total DESC, t.id_subject
```

{{query:F13 · Subjects with four or more enrollments (derived table and JOIN)}}

###### F14 · Enrollments of every student of a campus (scalar subquery in SELECT)

The subquery in the column list returns one value per row: the enrollments of that student.

Keywords: `education`, `subqueries`, `enrollments`, `students`, `subquery`, `aggregate`

```sql
SELECT s.id_student, s.last_name, (SELECT COUNT(*) FROM enrollments AS m WHERE m.id_student = s.id_student) AS enrollments FROM students AS s WHERE s.id_campus = 4 ORDER BY s.id_student
```

{{query:F14 · Enrollments of every student of a campus (scalar subquery in SELECT)}}

###### F15 · Subjects above the average credits (scalar subquery in WHERE)

The subquery returns a single value (the average) that the WHERE compares with.

Keywords: `education`, `subqueries`, `subjects`, `subquery`, `aggregate`

```sql
SELECT id_subject, name, credits FROM subjects WHERE credits > (SELECT AVG(credits) FROM subjects) ORDER BY id_subject
```

{{query:F15 · Subjects above the average credits (scalar subquery in WHERE)}}

###### F16 · Degrees with five or more students

A query whose SQL carries a subquery also works as a view: this one uses a correlated EXISTS with HAVING.

Keywords: `education`, `subqueries`, `degrees`, `students`, `subquery`, `having`, `aggregate`, `exists`

```sql
SELECT d.code, d.name FROM degrees AS d WHERE EXISTS (SELECT 1 FROM students AS s WHERE s.degree_code = d.code HAVING COUNT(*) >= 5) ORDER BY d.code
```

{{query:F16 · Degrees with five or more students}}

###### F17 · The previous view read as a table

F16 is read from the FROM like a table, even though inside it there is a subquery.

Keywords: `education`, `subqueries`

```sql
SELECT code, name FROM [F16 · Degrees with five or more students] ORDER BY code
```

{{query:F17 · The previous view read as a table}}

###### F18 · Subjects of degrees with a scholarship student (nested subqueries)

One subquery inside another: the inner one picks the degrees and the outer one the subjects.

Keywords: `education`, `subqueries`, `subjects`, `students`, `subquery`, `distinct`, `in`

```sql
SELECT DISTINCT a.id_subject, a.name FROM subjects AS a WHERE a.degree_code IN (SELECT s.degree_code FROM students AS s WHERE s.has_scholarship = TRUE) ORDER BY a.id_subject
```

{{query:F18 · Subjects of degrees with a scholarship student (nested subqueries)}}

###### F19 · Subjects that do not reach the top credits (NOT with ALL)

NOT (… >= ALL (…)) is the negation of the ALL predicate: everything but the top ones.

Keywords: `education`, `subqueries`, `subjects`, `subquery`

```sql
SELECT id_subject, name FROM subjects WHERE NOT (credits >= ALL (SELECT credits FROM subjects WHERE year = 1)) ORDER BY id_subject
```

{{query:F19 · Subjects that do not reach the top credits (NOT with ALL)}}

###### F20 · Buildings of the main campus (= ANY)

x = ANY (…) is the same as x IN (…): it is kept for completeness of the quantifiers.

Keywords: `education`, `subqueries`, `buildings`, `campuses`, `subquery`, `distinct`

```sql
SELECT DISTINCT b.id_campus FROM buildings AS b WHERE b.id_campus = ANY (SELECT id_campus FROM campuses WHERE is_main = TRUE) ORDER BY b.id_campus
```

{{query:F20 · Buildings of the main campus (= ANY)}}

###### F21 · Subjects with more credits than some Primary Education one (> SOME)

SOME is a synonym of ANY: the comparison has to hold for at least one inner value.

Keywords: `education`, `subqueries`, `subjects`, `subquery`

```sql
SELECT id_subject, name FROM subjects WHERE credits > SOME (SELECT credits FROM subjects WHERE degree_code = 'GEDU') ORDER BY id_subject
```

{{query:F21 · Subjects with more credits than some Primary Education one (> SOME)}}

##### G · Set operations

###### G01 · Campus and degree names, without repeats

UNION of two tables with one column each: the campus names and the degree names, every one once and sorted by name.

Keywords: `education`, `unions`, `campuses`, `degrees`, `union`

```sql
SELECT name FROM campuses UNION SELECT name FROM degrees ORDER BY name
```

{{query:G01 · Campus and degree names, without repeats}}

###### G02 · The country of every campus, twice (UNION ALL)

The same SELECT on both sides of UNION ALL: the rows are stacked without removing repeats, so there are 8 of them.

Keywords: `education`, `unions`, `campuses`, `union`

```sql
SELECT country FROM campuses UNION ALL SELECT country FROM campuses ORDER BY country
```

{{query:G02 · The country of every campus, twice (UNION ALL)}}

###### G03 · Every country once (UNION)

The same union without ALL: UNION removes the repeated rows, so each country comes out once.

Keywords: `education`, `unions`, `campuses`, `union`

```sql
SELECT country FROM campuses UNION SELECT country FROM campuses ORDER BY country
```

{{query:G03 · Every country once (UNION)}}

###### G04 · A union read as a table

The union goes in the FROM with an alias (derived table): the subject identifiers of the catalogue and of the enrollments, without repeats, are counted.

Keywords: `education`, `unions`, `subjects`, `enrollments`, `subquery`, `union`, `aggregate`

```sql
SELECT COUNT(*) AS n FROM (SELECT id_subject FROM subjects UNION SELECT id_subject FROM enrollments) AS t
```

{{query:G04 · A union read as a table}}

###### G05 · Union with output alias, ORDER BY and LIMIT

Both sides name their column item: the ORDER BY of the union sorts the combined result by that name and the LIMIT keeps the first 5.

Keywords: `education`, `unions`, `buildings`, `classrooms`, `union`

```sql
SELECT name AS item FROM buildings UNION SELECT code AS item FROM classrooms ORDER BY item LIMIT 5
```

{{query:G05 · Union with output alias, ORDER BY and LIMIT}}

###### G06 · Names shared by teachers and students (INTERSECT)

INTERSECT of two name columns: the names that are both a teacher name and a student name, each one once and sorted by name.

Keywords: `education`, `set-operations`, `intersect`, `teachers`, `students`

```sql
SELECT name FROM teachers INTERSECT SELECT name FROM students ORDER BY name
```

{{query:G06 · Names shared by teachers and students (INTERSECT)}}

###### G07 · The country of the campuses, repeated as on one side (INTERSECT ALL)

INTERSECT ALL against the Spanish campuses: Spain appears three times, the count of the smaller side. Plain INTERSECT would leave it once.

Keywords: `education`, `set-operations`, `intersect-all`, `campuses`, `country`

```sql
SELECT country FROM campuses INTERSECT ALL SELECT country FROM campuses WHERE country = 'Spain' ORDER BY country
```

{{query:G07 · The country of the campuses, repeated as on one side (INTERSECT ALL)}}

###### G08 · Teacher names that no student has (EXCEPT)

EXCEPT of two name columns: the teacher names that do not appear among the students, each one once and sorted by name.

Keywords: `education`, `set-operations`, `except`, `teachers`, `students`

```sql
SELECT name FROM teachers EXCEPT SELECT name FROM students ORDER BY name
```

{{query:G08 · Teacher names that no student has (EXCEPT)}}

###### G09 · Countries left after subtracting one campus (EXCEPT ALL)

EXCEPT ALL subtracts occurrences one by one: the four campuses minus the Spanish one leave Colombia and Spain twice, so Spain is not collapsed to one row.

Keywords: `education`, `set-operations`, `except-all`, `campuses`, `country`

```sql
SELECT country FROM campuses EXCEPT ALL SELECT country FROM campuses WHERE id_campus = 1 ORDER BY country
```

{{query:G09 · Countries left after subtracting one campus (EXCEPT ALL)}}

###### G10 · INTERSECT before UNION

INTERSECT binds tighter than UNION: the result is the six degree names plus the campus «North Campus», not just that campus (the left-associative reading).

Keywords: `education`, `set-operations`, `precedence`, `degrees`, `campuses`

```sql
SELECT name AS item FROM degrees UNION SELECT name FROM campuses INTERSECT SELECT DISTINCT 'North Campus' AS name FROM campuses ORDER BY item
```

{{query:G10 · INTERSECT before UNION}}

#### Calculations and expressions

##### J · PIVOT

###### P01 · Enrollments by status and year

PIVOT with status rows, academic-year columns and COUNT(*), plus row and column totals.

Keywords: `pivot`, `dynamic table`, `count`, `average`, `subtotal`

```sql
PIVOT FROM enrollments
ROWS    status
COLUMNS academic_year
VALUES  COUNT(*) AS enrollments
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:P01 · Enrollments by status and year}}

###### P02 · Seats and rooms by floor and projector

Two measures on columns (seats and rooms) by floor and projector, with totals.

Keywords: `pivot`, `dynamic table`, `count`, `average`, `subtotal`

```sql
PIVOT FROM classrooms
ROWS    floor
COLUMNS has_projector,
        MEASURES
VALUES  SUM(capacity) AS seats,
        COUNT(*) AS rooms
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:P02 · Seats and rooms by floor and projector}}

###### P03 · Average grade by status and year

AVG(grade) by status and year; an empty cell is filled with “–” and a null aggregate with “n/d”.

Keywords: `pivot`, `dynamic table`, `count`, `average`, `subtotal`

```sql
PIVOT FROM enrollments
ROWS    status
COLUMNS academic_year
VALUES  AVG(grade) AS average_grade
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE
DEFAULT FILL NO_DATA '–' NULL_RESULT 'n/d';
```

{{query:P03 · Average grade by status and year}}

###### P04 · Teacher load by category and research

AVG(weekly_hours) and COUNT(*) of teachers by category and research profile.

Keywords: `pivot`, `dynamic table`, `count`, `average`, `subtotal`

```sql
PIVOT FROM teachers
ROWS    category
COLUMNS is_researcher
VALUES  AVG(weekly_hours) AS average_hours,
        COUNT(*) AS teachers
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:P04 · Teacher load by category and research}}

###### P05 · Classrooms by floor, projector and board

Hierarchical columns (projector and board type) with a subtotal by the first column level.

Keywords: `pivot`, `dynamic table`, `count`, `average`, `subtotal`

```sql
PIVOT FROM classrooms
ROWS    floor
COLUMNS has_projector,
        board_type
VALUES  COUNT(*) AS rooms
TOTALS ON ROWS GRAND
       ON COLUMNS SUBTOTAL BY has_projector GRAND COMPUTE FROM SOURCE;
```

{{query:P05 · Classrooms by floor, projector and board}}

###### P06 · A dimension with CASE

Any scalar expression can be a dimension: here CASE turns the grade into a band. Dimensions cannot aggregate, but they can use CASE, arithmetic or text functions. The AS calificacion alias is the visible name of the row.

Palabras clave: `pivot`, `pivot table`, `expression`, `case`

```sql
-- A dimension can be an expression, not just a column.
-- CASE turns the grade into four bands; the alias names the row.
-- a column of the source
-- base filter: null grades do not count
PIVOT FROM enrollments
WHERE grade IS NOT NULL
ROWS    CASE
            WHEN grade >= 9 THEN 'Excellent'
            WHEN grade >= 7 THEN 'Good'
            WHEN grade >= 5 THEN 'Pass'
            ELSE 'Fail'
          END AS grade_band
COLUMNS academic_year
VALUES  COUNT(*) AS enrollments;
```

{{query:P06 · A dimension with CASE}}

###### P07 · Three column levels and subtotals

The BY axis accepts several dimensions and TOTALS COLUMNS can ask for a SUBTOTAL BY at every level but the last. POSITION BEFORE puts the subtotal before its columns and AS accepts {value} and {dim} in the label.

Palabras clave: `pivot`, `pivot table`, `columnas`, `subtotal`

```sql
-- Three column dimensions: projector, board and large classroom.
-- SUBTOTAL BY can be asked for any level except the last one.
PIVOT FROM classrooms
ROWS    floor
COLUMNS has_projector,
        board_type,
        capacity >= 50 AS large_room
VALUES  COUNT(*) AS classrooms
TOTALS ON COLUMNS SUBTOTAL BY has_projector POSITION BEFORE AS 'Projector {value}' SUBTOTAL BY board_type AS 'Board {value}' GRAND AS 'All classrooms' COMPUTE FROM SOURCE;
```

{{query:P07 · Three column levels and subtotals}}

###### P08 · Labelled nulls on both axes

NULLS AS 'text' gives a readable name to the null member of a dimension. It can be used on rows and columns at once; without NULLS the member appears as (null).

Palabras clave: `pivot`, `pivot table`, `nulos`, `etiqueta`

```sql
-- The null member can be labelled on both axes.
PIVOT FROM classrooms
ROWS    board_type NULLS AS '(no board)'
COLUMNS CASE WHEN has_projector THEN 'with projector' END AS projector NULLS AS '(no projector)'
VALUES  COUNT(*) AS classrooms;
```

{{query:P08 · Labelled nulls on both axes}}

###### P09 · Hide the null member

NULLS HIDE hides the null member from the presentation. By default totals use COMPUTE FROM VISIBLE, so they add up only the visible members; with COMPUTE FROM SOURCE they would include the hidden ones. Compare the grand total with the sum of the visible rows.

Palabras clave: `pivot`, `pivot table`, `nulos`, `ocultar`

```sql
-- NULLS HIDE hides the null language, but it stays in the calculation.
-- the total includes the 4 hidden rows
PIVOT FROM subjects
ROWS    language NULLS HIDE
COLUMNS is_compulsory
VALUES  COUNT(*) AS subjects
TOTALS ON ROWS GRAND COMPUTE FROM SOURCE;
```

{{query:P09 · Hide the null member}}

###### P10 · Exclude null rows

To remove from the source the rows with NULL in a dimension, use WHERE expr IS NOT NULL. NULLS HIDE only hides the member. The WHERE is global, so it affects values, totals and members of both axes.

Palabras clave: `pivot`, `pivot table`, `nulos`, `excluir`

```sql
-- WHERE expr IS NOT NULL removes null rows from the source, not just from the view.
-- only the 12 classrooms with a board remain
PIVOT FROM classrooms
WHERE (board_type) IS NOT NULL
  AND (has_projector) IS NOT NULL
ROWS    board_type
COLUMNS has_projector
VALUES  COUNT(*) AS classrooms
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:P10 · Exclude null rows}}

###### P11 · LIMIT with its own ranking

LIMIT n RANKED BY aggregate DESC keeps the n best members of the last dimension of its axis. The ORDER BY of the axis decides how the chosen members are displayed. The measures in VALUES may differ from the aggregate that ranks.

Palabras clave: `pivot`, `pivot table`, `limit`, `ranking`

```sql
-- LIMIT 5 buildings by seats; the ranking uses SUM, though we also show COUNT.
PIVOT FROM classrooms AS a
INNER JOIN buildings AS e ON e.id_building = a.id_building
ROWS    e.name AS building
        LIMIT 5 RANKED BY SUM(a.capacity) DESC
COLUMNS a.has_projector
VALUES  SUM(a.capacity) AS seats,
        COUNT(*) AS classrooms
TOTALS ON ROWS GRAND COMPUTE FROM VISIBLE;
```

{{query:P11 · LIMIT with its own ranking}}

###### P12 · LIMIT without RANKED BY

If LIMIT has no RANKED BY, the ORDER BY of the axis is used; with neither of them it is an error. Here RANKED BY COUNT(*) ASC picks the two boards with the fewest classrooms and the axis ORDER BY displays them by value.

Palabras clave: `pivot`, `pivot table`, `limit`, `ranking`

```sql
-- LIMIT without RANKED BY: it uses the axis ORDER BY, the first measure here.
PIVOT FROM classrooms
ROWS    floor
COLUMNS board_type
        LIMIT 2 RANKED BY COUNT(*) ASC
VALUES  COUNT(*) AS classrooms,
        SUM(capacity) AS seats;
```

{{query:P12 · LIMIT without RANKED BY}}

###### P13 · WITHIN PARENT: rank by group

WITHIN PARENT runs LIMIT inside each group of the previous level. Here it asks for the two statuses with the most enrollments in each campus, not the two of the whole table.

Palabras clave: `pivot`, `pivot table`, `within parent`, `ranking`

```sql
-- LIMIT 2 statuses INSIDE each campus (WITHIN PARENT).
PIVOT FROM enrollments AS en
INNER JOIN students AS st ON st.id_student = en.id_student
INNER JOIN campuses AS c ON c.id_campus = st.id_campus
ROWS    c.name AS campus,
        en.status AS status
        LIMIT 2 RANKED BY COUNT(*) DESC WITHIN PARENT
COLUMNS en.academic_year
VALUES  COUNT(*) AS enrollments;
```

{{query:P13 · WITHIN PARENT: rank by group}}

###### P14 · OTHERS AS on columns

OTHERS AS 'text' groups every member left out of LIMIT into one synthetic member. That member goes last and its cells are computed from the source. It is how the rest of the data is kept.

Palabras clave: `pivot`, `pivot table`, `others`, `columnas`

```sql
-- LIMIT 2 boards by number of classrooms; the rest is grouped in one column.
PIVOT FROM classrooms
ROWS    floor
COLUMNS board_type
        LIMIT 2 RANKED BY COUNT(*) DESC OTHERS AS 'Other boards'
VALUES  COUNT(*) AS classrooms,
        SUM(capacity) AS seats;
```

{{query:P14 · OTHERS AS on columns}}

###### P15 · LIMIT without OTHERS on rows

Without OTHERS, members outside LIMIT simply do not appear: OTHERS HIDE is no longer needed. With OTHERS AS they are shown grouped in a member at the end of the axis or of its parent.

Palabras clave: `pivot`, `pivot table`, `others`, `filas`

```sql
-- LIMIT 3 buildings by seats; the rest is computed but not shown.
PIVOT FROM classrooms AS a
INNER JOIN buildings AS e ON e.id_building = a.id_building
ROWS    e.name AS building
        LIMIT 3 RANKED BY SUM(a.capacity) DESC
COLUMNS a.has_projector
VALUES  SUM(a.capacity) AS seats;
```

{{query:P15 · LIMIT without OTHERS on rows}}

###### P16 · ORDER BY on each axis

Each axis has its own ORDER BY, applied after aggregation. It accepts measures, aliases and NULLS FIRST/LAST. Without ORDER BY the axis goes ascending with NULLS LAST; with LIMIT the ranking chooses and ORDER BY displays.

Palabras clave: `pivot`, `pivot table`, `order by`, `orden`

```sql
-- ORDER BY after aggregating: a measure for rows and the dimension with NULLS FIRST for columns.
PIVOT FROM classrooms AS a
INNER JOIN buildings AS e ON e.id_building = a.id_building
ROWS    e.name AS building
        ORDER BY SUM(a.capacity) DESC, e.name ASC
COLUMNS board_type
        ORDER BY board_type ASC NULLS FIRST
VALUES  SUM(a.capacity) AS seats,
        COUNT(*) AS classrooms;
```

{{query:P16 · ORDER BY on each axis}}

###### P17 · Global WHERE and per-axis KEEP

The WHERE of the PIVOT axis is the base filter: it removes source rows and affects values, totals and members of both axes. The WHERE of the BY axis only chooses which columns are shown and does not change the cells. KEEP filters row members after aggregating; a row can therefore pass KEEP and still show an empty cell in the chosen column.

Palabras clave: `pivot`, `pivot table`, `where`, `having`

```sql
-- The PIVOT WHERE filters the source; the BY WHERE only chooses columns.
-- hides subjects with a single grade
PIVOT FROM enrollments
WHERE (grade IS NOT NULL)
ROWS    id_subject AS subject
        KEEP COUNT(*) >= 2
COLUMNS academic_year
        KEEP academic_year = '2024-2025'
VALUES  COUNT(*) AS graded,
        AVG(grade) AS average_grade;
```

{{query:P17 · Global WHERE and per-axis KEEP}}

###### P18 · Every aggregate function

VALUES accepts SUM, COUNT, AVG, MIN, MAX, MEDIAN and STDDEV, with COUNT(*) and with DISTINCT inside the aggregate. Each measure can have its alias; COUNT(*) counts rows and COUNT(expr) counts non-null values.

Palabras clave: `pivot`, `pivot table`, `agregados`, `distinct`

```sql
-- One measure per aggregate function; DISTINCT removes repeated values.
PIVOT FROM enrollments
ROWS    status
COLUMNS is_recognised
VALUES  COUNT(*) AS [rows],
        COUNT(grade) AS with_grade,
        COUNT(DISTINCT id_student) AS students,
        SUM(grade) AS grade_sum,
        AVG(grade) AS average_grade,
        MIN(grade) AS min_grade,
        MAX(grade) AS max_grade,
        MEDIAN(grade) AS median_grade,
        STDDEV(grade) AS stddev_grade,
        SUM(DISTINCT grade) AS sum_without_repeats;
```

{{query:P18 · Every aggregate function}}

###### P19 · Row, column and grand percentages

SHOW PCT_OF_ROW_TOTAL, PCT_OF_COLUMN_TOTAL and PCT_OF_GRAND_TOTAL return a proportion between 0 and 1, not a text with %. Each percentage is an independent measure.

Palabras clave: `pivot`, `pivot table`, `porcentaje`, `pct_of`

```sql
-- Three kinds of percentage in the same table.
PIVOT FROM enrollments
ROWS    status
COLUMNS academic_year
VALUES  COUNT(*) AS total,
        COUNT(*) SHOW PCT_OF_ROW_TOTAL AS pct_row,
        COUNT(*) SHOW PCT_OF_COLUMN_TOTAL AS pct_column,
        COUNT(*) SHOW PCT_OF_GRAND_TOTAL AS pct_total;
```

{{query:P19 · Row, column and grand percentages}}

###### P20 · Percentages of the parent

PCT_OF_ROW_PARENT divides each cell by the total of its parent group on the rows; PCT_OF_COLUMN_PARENT does the same on the columns. The parent is the SUBTOTAL BY configured in TOTALS for that axis, so it must be declared; without a subtotal the grand total is used.

Palabras clave: `pivot`, `pivot table`, `porcentaje`, `parent`

```sql
-- PARENT_ROW and PARENT_COLUMN need a subtotal to define the parent.
PIVOT FROM enrollments AS en
INNER JOIN students AS st ON st.id_student = en.id_student
INNER JOIN campuses AS c ON c.id_campus = st.id_campus
ROWS    c.name AS campus,
        en.status AS status
COLUMNS en.academic_year AS year,
        en.is_recognised AS recognised
VALUES  COUNT(*) AS enrollments,
        COUNT(*) SHOW PCT_OF_ROW_PARENT AS pct_parent_row,
        COUNT(*) SHOW PCT_OF_COLUMN_PARENT AS pct_parent_column
TOTALS ON ROWS SUBTOTAL BY campus
       ON COLUMNS SUBTOTAL BY year COMPUTE FROM SOURCE;
```

{{query:P20 · Percentages of the parent}}

###### P21 · TOTALS ALL with options

TOTALS ALL creates one subtotal per level and the grand total on both axes. POSITION and ONLY apply to all those totals; COMPUTE FROM VISIBLE|SOURCE decides whether totals are recomputed from the visible source rows or from the whole source.

Palabras clave: `pivot`, `pivot table`, `totales`, `compute cells`

```sql
-- TOTALS ALL applies the same options to every total.
-- ONLY limits the totals to the «classrooms» measure and COMPUTE FROM VISIBLE
-- builds them from the visible source rows; POSITION BEFORE puts them first.
PIVOT FROM classrooms
ROWS    floor,
        board_type
COLUMNS has_projector
VALUES  COUNT(*) AS classrooms,
        SUM(capacity) AS seats
TOTALS ALL POSITION BEFORE ONLY classrooms COMPUTE FROM VISIBLE;
```

{{query:P21 · TOTALS ALL with options}}

###### P22 · Per-axis totals with labels

In the per-axis form you choose ROWS or COLUMNS and add GRAND or SUBTOTAL BY. Each total accepts POSITION, AS (with {value} and {dim}) and ONLY. Here the totals exclude hidden members.

Palabras clave: `pivot`, `pivot table`, `totales`, `subtotal`

```sql
-- A row subtotal before its group and a column grand total.
PIVOT FROM classrooms
ROWS    floor,
        board_type
COLUMNS has_projector,
        capacity >= 50 AS large_room
VALUES  COUNT(*) AS classrooms,
        SUM(capacity) AS seats
TOTALS ON ROWS SUBTOTAL BY floor POSITION BEFORE AS 'Subtotal {value}' GRAND AS 'Row total'
       ON COLUMNS SUBTOTAL BY has_projector AS 'Projector {value}' GRAND AS 'Column total' COMPUTE FROM VISIBLE;
```

{{query:P22 · Per-axis totals with labels}}

###### P23 · No totals

To have no totals, omit TOTALS: no TOTALS and the empty TOTALS are gone.

Palabras clave: `pivot`, `pivot table`, `totales`, `none`

```sql
-- no TOTALS leaves the table without totals, just like omitting TOTALS.
PIVOT FROM enrollments
ROWS    status
COLUMNS academic_year
VALUES  COUNT(*) AS enrollments;
```

{{query:P23 · No totals}}

###### P24 · Per-measure and global fill

NO_DATA fills a cell with no rows; NULL_RESULT fills a cell with rows but a null aggregate. A FILL inside a measure wins over DEFAULT FILL, and that wins over the default value. Here SUM and AVG show the difference between empty and null, COUNT(grade) has its own FILL 0 and SUM(1) has FILL NULL to leave the cell empty.

Palabras clave: `pivot`, `pivot table`, `relleno`, `fill`

```sql
-- SUM and AVG show empty against null; COUNT(grade) has its own FILL.
PIVOT FROM enrollments
ROWS    status
COLUMNS academic_year
VALUES  SUM(grade) AS grade_sum,
        AVG(grade) AS average_grade,
        COUNT(grade) AS graded FILL 0,
        SUM(1) AS [rows] FILL NULL
DEFAULT FILL NO_DATA '–' NULL_RESULT 'n/a';
```

{{query:P24 · Per-measure and global fill}}

###### P25 · A single fill value

DEFAULT FILL 'text' fills both no-data and null-result cells at once. It is the short form of DEFAULT FILL NO_DATA 'text' NULL_RESULT 'text'.

Palabras clave: `pivot`, `pivot table`, `relleno`, `fill`

```sql
-- A single FILL value covers empty and null cells.
PIVOT FROM enrollments
ROWS    status
COLUMNS academic_year
VALUES  AVG(grade) AS average_grade
DEFAULT FILL 'no data';
```

{{query:P25 · A single fill value}}

###### P26 · MEASURES on the rows

MEASURES is a pseudo-dimension: ROWS ..., MEASURES puts it on the row axis and each measure takes a row. With several measures and no MEASURES, it goes in the innermost level of COLUMNS.

Palabras clave: `pivot`, `pivot table`, `medidas`, `rows`

```sql
-- Measures move to the row axis; columns are the academic years.
PIVOT FROM enrollments
ROWS    status,
        MEASURES
COLUMNS academic_year
VALUES  COUNT(*) AS enrollments,
        AVG(grade) AS average_grade
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:P26 · MEASURES on the rows}}

###### P27 · PIVOT from a derived table

The FROM of a PIVOT is a normal FROM: it accepts a derived table with an alias. Here the source is filtered and prepared before pivoting, so the filter affects the whole PIVOT without repeating it.

Palabras clave: `pivot`, `pivot table`, `tabla derivada`, `origen`

```sql
-- The source can be a derived table (a subquery in FROM).
PIVOT FROM (SELECT enrollment_date, status
      FROM enrollments
      WHERE grade IS NOT NULL) AS t
ROWS    SUBSTR(enrollment_date, 1, 7) AS month
COLUMNS status
VALUES  COUNT(*) AS enrollments;
```

{{query:P27 · PIVOT from a derived table}}

###### P28 · PIVOT from a saved query

A saved query can be read as a table (a view). PIVOT uses its result as the source, just like a table: the query runs first and is materialised.

Palabras clave: `pivot`, `pivot table`, `vista`, `consulta`

```sql
-- A saved query (view) also works as a source.
PIVOT FROM [A03 · Large classrooms (>= 55 seats)]
ROWS    floor
COLUMNS capacity >= 60 AS very_large_room
VALUES  COUNT(*) AS classrooms,
        SUM(capacity) AS seats;
```

{{query:P28 · PIVOT from a saved query}}

###### P29 · Parameters inside PIVOT

The {{ … }} parameters are resolved on the PIVOT text before its internal SELECTs are generated. Each drop-down keeps its value even though the PIVOT runs as several queries; here there is a range and a list.

Palabras clave: `pivot`, `pivot table`, `parameters`, `pivot`

```sql
-- Two parameters: a range and a labelled list.
PIVOT FROM enrollments AS en
INNER JOIN students AS st ON st.id_student = en.id_student
WHERE (id_campus = {{ 1..4 | Campus }}
     AND academic_year IN {{ SELECT academic_year FROM enrollments GROUP BY academic_year ORDER BY academic_year | Academic year }})
ROWS    status
COLUMNS is_recognised
VALUES  COUNT(*) AS enrollments;
```

{{query:P29 · Parameters inside PIVOT}}

###### P30 · KEEP on a measure

KEEP filters the members of the axis after aggregating: it does not remove source rows, it only hides the groups that fail the condition. Write the expressions (SUM(grade) > 100), not the measure aliases.

Palabras clave: `pivot`, `pivot table`, `having`, `filtro`

```sql
-- KEEP hides groups that are already aggregated; it is not a WHERE.
-- cancelled (3 enrollments) disappears
PIVOT FROM enrollments
ROWS    status
        KEEP COUNT(*) > 5
COLUMNS academic_year
VALUES  COUNT(*) AS enrollments,
        SUM(grade) AS grade_sum;
```

{{query:P30 · KEEP on a measure}}

###### P31 · Phrase with CONCAT, COUNT and SUM

CONCAT builds a text measure: each argument may be a quoted text or an aggregate expression, and the result is the phrase of the intersection. Here it counts classrooms and sums their seats; totals aggregate from the source again.

Keywords: `pivot`, `pivot table`, `concat`, `count`, `sum`

```sql
-- CONCAT builds a text with COUNT(*) and SUM(capacity).
PIVOT FROM classrooms
ROWS    floor
COLUMNS has_projector
VALUES  CONCAT('there are ', COUNT(*), ' classrooms and ', SUM(capacity), ' seats') AS frase
TOTALS  ON ROWS GRAND
        ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:P31 · Phrase with CONCAT, COUNT and SUM}}

##### K · CASE and IF

###### K01 · Classrooms by size (searched CASE)

Searched CASE with overlapping conditions: below 25 is small, 25–55 medium and the rest large. The boundary 55 is medium and 60 is large.

Keywords: `education`, `case`, `functions`, `classrooms`

```sql
SELECT code, capacity, CASE WHEN capacity < 25 THEN 'Small' WHEN capacity BETWEEN 25 AND 55 THEN 'Medium' ELSE 'Large' END AS size FROM classrooms WHERE capacity >= 55 ORDER BY capacity DESC, code
```

{{query:K01 · Classrooms by size (searched CASE)}}

###### K02 · Degrees by cycle (simple CASE)

Simple CASE: compares the level with each WHEN using = and maps Bachelor and Master to a cycle.

Keywords: `education`, `case`, `functions`, `degrees`

```sql
SELECT code, CASE level WHEN 'Bachelor' THEN 'Undergraduate' WHEN 'Master' THEN 'Postgraduate' ELSE 'Other' END AS cycle FROM degrees ORDER BY code
```

{{query:K02 · Degrees by cycle (simple CASE)}}

###### K03 · Teachers without an office (CASE IS NULL)

The searched CASE catches the missing office with IS NULL, so it does not fall into ELSE silently.

Keywords: `education`, `case`, `null`, `teachers`

```sql
SELECT name, last_name, CASE WHEN office IS NULL THEN 'No office' ELSE office END AS room FROM teachers WHERE office IS NULL ORDER BY last_name
```

{{query:K03 · Teachers without an office (CASE IS NULL)}}

###### K04 · Large classrooms with IF

IF(condition, value, substitute) is the shorthand of CASE WHEN condition THEN value ELSE substitute END.

Keywords: `education`, `if`, `functions`, `classrooms`

```sql
SELECT code, IF(capacity >= 55, 'Large', 'Small') AS size FROM classrooms WHERE code IN ('B-SALA', 'K-102', 'C-LAB1') ORDER BY capacity DESC
```

{{query:K04 · Large classrooms with IF}}

###### K05 · Teachers by load (CASE in GROUP BY)

The same CASE expression classifies the rows and is used again in GROUP BY: six teachers in each group.

Keywords: `education`, `case`, `group-by`, `teachers`

```sql
SELECT CASE WHEN weekly_hours >= 15 THEN 'High load' ELSE 'Low load' END AS load, COUNT(*) AS n FROM teachers GROUP BY CASE WHEN weekly_hours >= 15 THEN 'High load' ELSE 'Low load' END ORDER BY load
```

{{query:K05 · Teachers by load (CASE in GROUP BY)}}

##### L · Functions in SELECT and PIVOT

###### L01 · Numeric functions: ABS and ROUND

Applies ABS and ROUND to classroom capacity: distance from 50 and one decimal of capacity / 3.

Keywords: `education`, `functions`, `numeric`, `abs`, `round`

```sql
SELECT code, capacity, ABS(capacity - 50) AS distance, ROUND(capacity / 3.0, 1) AS third FROM classrooms WHERE capacity >= 55 ORDER BY capacity DESC, code
```

{{query:L01 · Numeric functions: ABS and ROUND}}

###### L02 · Text functions: UPPER, LOWER, LENGTH, TRIM, SUBSTR and CONCAT

Applies the six text functions to the first three teachers.

Keywords: `education`, `functions`, `text`, `upper`, `lower`, `length`, `trim`, `substr`, `concat`

```sql
SELECT id_teacher, UPPER(name) AS upper_name, LOWER(last_name) AS lower_last_name, LENGTH(last_name) AS letters, TRIM(name) AS trimmed, SUBSTR(last_name, 1, 5) AS prefix, CONCAT(name, ' ', last_name) AS full_name FROM teachers WHERE id_teacher <= 3 ORDER BY id_teacher
```

{{query:L02 · Text functions: UPPER, LOWER, LENGTH, TRIM, SUBSTR and CONCAT}}

###### L03 · Regular expressions: REPLACE and INSTR

Uses REGEXPR_REPLACE to mask digits and REGEXPR_INSTR to locate the first digit in three classroom codes.

Keywords: `education`, `functions`, `regex`, `replace`, `instr`

```sql
SELECT code, REGEXPR_REPLACE(code, '[0-9]', '#') AS masked, REGEXPR_INSTR(code, '[0-9]+') AS first_digit FROM classrooms WHERE code IN ('K-101', 'B-SALA', 'C-LAB1') ORDER BY code
```

{{query:L03 · Regular expressions: REPLACE and INSTR}}

###### L04 · NULL functions: COALESCE, IFNULL and NULLIF

Uses COALESCE, IFNULL and NULLIF over office, email and category: missing values and the value equal to Associate are transformed.

Keywords: `education`, `functions`, `null`, `coalesce`, `ifnull`, `nullif`

```sql
SELECT id_teacher, COALESCE(office, 'No office') AS office, IFNULL(email, 'No email') AS email, NULLIF(category, 'Associate') AS not_associate FROM teachers WHERE id_teacher <= 4 ORDER BY id_teacher
```

{{query:L04 · NULL functions: COALESCE, IFNULL and NULLIF}}

###### L05 · Conditional functions: IF and CASE

Uses IF and both CASE forms to classify three classrooms by capacity.

Keywords: `education`, `functions`, `conditional`, `if`, `case`

```sql
SELECT code, IF(capacity >= 55, 'Large', 'Small') AS size, CASE WHEN capacity < 25 THEN 'Tiny' WHEN capacity BETWEEN 25 AND 55 THEN 'Medium' ELSE 'Large' END AS category FROM classrooms WHERE code IN ('B-SALA', 'K-102', 'C-LAB1') ORDER BY capacity DESC
```

{{query:L05 · Conditional functions: IF and CASE}}

###### L06 · Aggregate functions: COUNT, SUM, AVG, MIN and MAX

Runs COUNT(*), COUNT(column), COUNT(DISTINCT), SUM, AVG, MIN and MAX over teachers.

Keywords: `education`, `functions`, `aggregate`, `count`, `sum`, `avg`, `min`, `max`

```sql
SELECT COUNT(*) AS total, COUNT(office) AS with_office, COUNT(DISTINCT category) AS categories, SUM(weekly_hours) AS hours, AVG(weekly_hours) AS average_hours, MIN(weekly_hours) AS min_hours, MAX(weekly_hours) AS max_hours FROM teachers
```

{{query:L06 · Aggregate functions: COUNT, SUM, AVG, MIN and MAX}}

###### L07 · PIVOT with all aggregate functions

PIVOT with COUNT, SUM, AVG, MIN and MAX as measures, one measure per row, by floor and projector.

Keywords: `education`, `functions`, `pivot`, `aggregate`

```sql
PIVOT FROM classrooms
ROWS    floor,
        MEASURES
COLUMNS has_projector
VALUES  COUNT(*) AS rooms,
        SUM(capacity) AS seats,
        AVG(capacity) AS average_seats,
        MIN(capacity) AS min_seats,
        MAX(capacity) AS max_seats
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:L07 · PIVOT with all aggregate functions}}

###### L08 · PIVOT with scalar functions in the row axis

PIVOT with scalar functions in the row axis: UPPER and CASE create the load, REGEXPR_INSTR filters teachers with an e-mail, and COUNT/AVG aggregate.

Keywords: `education`, `functions`, `pivot`, `scalar`, `case`, `regexpr_instr`

```sql
PIVOT FROM teachers
WHERE (REGEXPR_INSTR(email, '@') > 0)
ROWS    UPPER(CASE WHEN weekly_hours >= 15 THEN 'high' ELSE 'low' END) AS load
COLUMNS is_researcher
VALUES  COUNT(*) AS teachers,
        AVG(weekly_hours) AS average_hours
TOTALS ON ROWS GRAND
       ON COLUMNS GRAND COMPUTE FROM SOURCE;
```

{{query:L08 · PIVOT with scalar functions in the row axis}}

### M · Aliases

#### M01 · Filter by the alias of a calculation

WHERE compares the alias capacity_thousands, defined in the SELECT: the two campuses with more than 3000 places, from largest to smallest.

Keywords: `education`, `aliases`, `where`

```sql
SELECT name, max_capacity / 1000 AS capacity_thousands FROM campuses WHERE capacity_thousands > 3 ORDER BY capacity_thousands DESC, name
```

{{query:M01 · Filter by the alias of a calculation}}

#### M02 · Group by an alias

GROUP BY uses the alias level and the result counts the classrooms per floor: 10 on the first, 3 on the second and 3 on the third.

Keywords: `education`, `aliases`, `group-by`, `aggregate`

```sql
SELECT floor AS level, COUNT(*) AS classrooms FROM classrooms GROUP BY level ORDER BY level
```

{{query:M02 · Group by an alias}}

#### M03 · Filter groups by an alias

HAVING reads the alias students of COUNT(*): only the degrees with five or more students.

Keywords: `education`, `aliases`, `having`, `aggregate`

```sql
SELECT degree_code, COUNT(*) AS students FROM students GROUP BY degree_code HAVING students >= 5 ORDER BY students DESC, degree_code
```

{{query:M03 · Filter groups by an alias}}

#### M04 · Aliases in WHERE, GROUP BY and HAVING

The alias category_group is used in WHERE and GROUP BY and the alias teachers in HAVING: the teaching categories other than Associate with at least two teachers, from most to least.

Keywords: `education`, `aliases`, `where`, `group-by`, `having`

```sql
SELECT UPPER(category) AS category_group, COUNT(*) AS teachers FROM teachers WHERE category_group <> 'ASSOCIATE' GROUP BY category_group HAVING teachers >= 2 ORDER BY teachers DESC, category_group
```

{{query:M04 · Aliases in WHERE, GROUP BY and HAVING}}

### Integrity and views

#### Checks

##### D · Integrity

###### D01 · Enrollments with no student (integrity of the 1:M)

Anti-join enrollments → students: no enrollment points to a student that does not exist.

Keywords: `education`, `integrity`, `enrollments`, `students`, `join`, `null`

```sql
SELECT m.id_enrollment, m.id_student FROM enrollments AS m LEFT JOIN students AS st ON st.id_student = m.id_student WHERE st.id_student IS NULL ORDER BY m.id_enrollment
```

{{query:D01 · Enrollments with no student (integrity of the 1:M)}}

###### D02 · Enrollments with no subject (integrity of the other 1:M)

Anti-join enrollments → subjects: the M:M has no dangling references.

Keywords: `education`, `integrity`, `enrollments`, `subjects`, `join`, `null`

```sql
SELECT m.id_enrollment, m.id_subject FROM enrollments AS m LEFT JOIN subjects AS a ON a.id_subject = m.id_subject WHERE a.id_subject IS NULL ORDER BY m.id_enrollment
```

{{query:D02 · Enrollments with no subject (integrity of the other 1:M)}}

###### D03 · Subjects with no degree (integrity of the text code)

Anti-join subjects → degrees by degree_code = code: the 16 subjects have a degree.

Keywords: `education`, `integrity`, `subjects`, `degrees`, `join`, `null`

```sql
SELECT a.id_subject, a.degree_code FROM subjects AS a LEFT JOIN degrees AS e ON e.code = a.degree_code WHERE e.id_degree IS NULL ORDER BY a.id_subject
```

{{query:D03 · Subjects with no degree (integrity of the text code)}}

###### D04 · Subjects with no teacher

Anti-join subjects → teachers: every subject has a teacher.

Keywords: `education`, `integrity`, `subjects`, `teachers`, `join`, `null`

```sql
SELECT a.id_subject, a.id_teacher FROM subjects AS a LEFT JOIN teachers AS d ON d.id_teacher = a.id_teacher WHERE d.id_teacher IS NULL ORDER BY a.id_subject
```

{{query:D04 · Subjects with no teacher}}

###### D05 · Classrooms with no building

Anti-join classrooms → buildings: no classroom is left outside a building.

Keywords: `education`, `integrity`, `classrooms`, `buildings`, `join`, `null`

```sql
SELECT a.id_classroom, a.id_building FROM classrooms AS a LEFT JOIN buildings AS e ON e.id_building = a.id_building WHERE e.id_building IS NULL ORDER BY a.id_classroom
```

{{query:D05 · Classrooms with no building}}

###### D06 · Buildings with no campus

Anti-join buildings → campuses: the 8 buildings hang from an existing campus.

Keywords: `education`, `integrity`, `buildings`, `campuses`, `join`, `null`

```sql
SELECT e.id_building, e.id_campus FROM buildings AS e LEFT JOIN campuses AS s ON s.id_campus = e.id_campus WHERE s.id_campus IS NULL ORDER BY e.id_building
```

{{query:D06 · Buildings with no campus}}

###### D07 · Students with no campus or with no degree

Two anti-joins at once with OR: all the students have a valid campus and degree.

Keywords: `education`, `integrity`, `students`, `campuses`, `degrees`, `join`, `null`

```sql
SELECT st.id_student FROM students AS st LEFT JOIN campuses AS s ON s.id_campus = st.id_campus LEFT JOIN degrees AS e ON e.code = st.degree_code WHERE s.id_campus IS NULL OR e.id_degree IS NULL ORDER BY st.id_student
```

{{query:D07 · Students with no campus or with no degree}}

###### D08 · Repeated enrollments of the same student/subject pair

GROUP BY + HAVING over the M:M: there are no duplicated pairs, the natural key is unique.

Keywords: `education`, `integrity`, `enrollments`, `group-by`, `having`, `aggregate`

```sql
SELECT m.id_student, m.id_subject, COUNT(*) AS times FROM enrollments AS m GROUP BY m.id_student, m.id_subject HAVING COUNT(*) > 1
```

{{query:D08 · Repeated enrollments of the same student/subject pair}}

###### D09 · Grades outside the 0–10 range

Business rule over the grade range: none outside 0–10.

Keywords: `education`, `integrity`, `enrollments`, `null`

```sql
SELECT id_enrollment, grade FROM enrollments WHERE grade IS NOT NULL AND (grade < 0 OR grade > 10)
```

{{query:D09 · Grades outside the 0–10 range}}

###### D10 · Invented enrollment statuses

NOT IN against the list of allowed statuses: only active, passed and cancelled exist.

Keywords: `education`, `integrity`, `enrollments`, `in`

```sql
SELECT id_enrollment, status FROM enrollments WHERE status NOT IN ('active', 'passed', 'cancelled') ORDER BY id_enrollment
```

{{query:D10 · Invented enrollment statuses}}

###### D11 · Passed enrollments with no grade

The rule «passed ⇒ grade reported»: no passed enrollment is left without a grade.

Keywords: `education`, `integrity`, `enrollments`, `null`

```sql
SELECT id_enrollment, status, grade FROM enrollments WHERE status = 'passed' AND grade IS NULL ORDER BY id_enrollment
```

{{query:D11 · Passed enrollments with no grade}}

###### D12 · Graded enrollments that are not passed

The other way round: if there is a grade, the enrollment is passed (active and cancelled are not graded).

Keywords: `education`, `integrity`, `enrollments`, `null`

```sql
SELECT id_enrollment, status, grade FROM enrollments WHERE grade IS NOT NULL AND status <> 'passed' ORDER BY id_enrollment
```

{{query:D12 · Graded enrollments that are not passed}}

###### D13 · Classrooms with no seats

Business rule: every classroom offers at least one seat.

Keywords: `education`, `integrity`, `classrooms`

```sql
SELECT id_classroom, code, capacity FROM classrooms WHERE capacity <= 0 ORDER BY id_classroom
```

{{query:D13 · Classrooms with no seats}}

#### Reuse

##### E · Views

###### E01 · Simple view: SELECT * of another query

The result of A03 is read as a table: the 5 large classrooms with their three columns (code, capacity, floor), sorted by capacity.

Keywords: `education`, `views`, `select-star`

```sql
SELECT * FROM [A03 · Large classrooms (>= 55 seats)] ORDER BY capacity DESC, code
```

{{query:E01 · Simple view: SELECT * of another query}}

###### E02 · Arithmetic over the columns of a view

The capacity is still a number after going through view A03: it can be divided by 10 and the remainder computed.

Keywords: `education`, `views`

```sql
SELECT code AS classroom, capacity, capacity / 10 AS tens, capacity % 10 AS remainder FROM [A03 · Large classrooms (>= 55 seats)] ORDER BY capacity DESC, code
```

{{query:E02 · Arithmetic over the columns of a view}}

###### E03 · WHERE and DISTINCT over a view

It filters view A03 by capacity >= 60 and leaves the distinct floors: floors 1 and 3 are left.

Keywords: `education`, `views`, `distinct`

```sql
SELECT DISTINCT floor FROM [A03 · Large classrooms (>= 55 seats)] WHERE capacity >= 60 ORDER BY floor
```

{{query:E03 · WHERE and DISTINCT over a view}}

###### E04 · Aggregates over a view

Five aggregates in one row over the result of A03: 5 classrooms, 320 seats, from 55 to 80 and an average of 64.

Keywords: `education`, `views`, `aggregate`

```sql
SELECT COUNT(*) AS classrooms, SUM(capacity) AS seats, MIN(capacity) AS min_grade, MAX(capacity) AS max_grade, ROUND(AVG(capacity), 2) AS average_grade FROM [A03 · Large classrooms (>= 55 seats)]
```

{{query:E04 · Aggregates over a view}}

###### E05 · Floors with two or more large classrooms

It groups view A03 by floor and keeps the floors with two or more classrooms: only floor 1 (4 classrooms, 240 seats).

Keywords: `education`, `views`, `group-by`, `having`, `aggregate`

```sql
SELECT floor, COUNT(*) AS classrooms, SUM(capacity) AS seats FROM [A03 · Large classrooms (>= 55 seats)] GROUP BY floor HAVING COUNT(*) >= 2 ORDER BY floor
```

{{query:E05 · Floors with two or more large classrooms}}

###### E06 · View joined to a base table (INNER JOIN)

View C02 joined to the subjects table by id_subject: the 8 subjects with four or more students, with their year and credits.

Keywords: `education`, `views`, `subjects`, `join`

```sql
SELECT c.subject, c.students, a.year, a.credits FROM [C02 · Subjects with four or more students (large group)] AS c INNER JOIN subjects AS a ON a.id_subject = c.id_subject ORDER BY c.students DESC, c.id_subject
```

{{query:E06 · View joined to a base table (INNER JOIN)}}

###### E07 · Two views joined by subject

Views C02 and A31 joined by id_subject: the 6 large subjects that also have an average grade.

Keywords: `education`, `views`, `join`, `having`

```sql
SELECT c.subject, c.students, n.average_grade FROM [C02 · Subjects with four or more students (large group)] AS c INNER JOIN [A31 · Average grade per subject (HAVING and ORDER BY by alias)] AS n ON n.id_subject = c.id_subject ORDER BY c.students DESC, c.id_subject
```

{{query:E07 · Two views joined by subject}}

###### E08 · Table LEFT JOIN view with IS NULL

LEFT JOIN of the buildings table against view B08 plus IS NULL: the only building with no classrooms, the Sports Pavilion.

Keywords: `education`, `views`, `buildings`, `join`, `null`

```sql
SELECT e.id_building, e.name AS building FROM buildings AS e LEFT JOIN [B08 · Classrooms and seats per building] AS v ON v.id_building = e.id_building WHERE v.classrooms IS NULL ORDER BY e.id_building
```

{{query:E08 · Table LEFT JOIN view with IS NULL}}

###### E09 · View of a view (two levels of query)

It reads view E05, which in turn reads view A03: three chained levels and a single row (floor 1, 240 seats).

Keywords: `education`, `views`

```sql
SELECT floor, classrooms, seats FROM [E05 · Floors with two or more large classrooms] WHERE seats >= 100 ORDER BY seats DESC
```

{{query:E09 · View of a view (two levels of query)}}

###### E10 · The same view twice (self-join)

View A03 appears twice with different aliases and joins itself by capacity: only P-101 and P-102 tie at 55 seats.

Keywords: `education`, `views`, `join`

```sql
SELECT a.code AS classroom_1, b.code AS classroom_2, a.capacity FROM [A03 · Large classrooms (>= 55 seats)] AS a INNER JOIN [A03 · Large classrooms (>= 55 seats)] AS b ON b.capacity = a.capacity AND b.code > a.code ORDER BY a.capacity DESC, a.code, b.code
```

{{query:E10 · The same view twice (self-join)}}

###### E11 · Implicit join with commas including a view

Cartesian product of view B06 with the campuses table, filtered by campus 1: the 6 degrees with their credits, from most to least.

Keywords: `education`, `views`, `join`

```sql
SELECT c.code, c.degree, c.credits, s.name AS campus FROM [B06 · Subjects and credits per degree (join by a text code)] AS c, campuses AS s WHERE s.id_campus = 1 ORDER BY c.credits DESC, c.code
```

{{query:E11 · Implicit join with commas including a view}}

###### E12 · ORDER BY by alias and LIMIT over a view

It sorts by the alias subject and cuts view C02 to 3 rows: the three subjects with 5 students.

Keywords: `education`, `views`

```sql
SELECT subject AS materia, students FROM [C02 · Subjects with four or more students (large group)] ORDER BY students DESC, subject LIMIT 3
```

{{query:E12 · ORDER BY by alias and LIMIT over a view}}

###### E13 · Boolean going through a view

The boolean is_main travels untouched from the campuses table to view A01: only North Campus is the main one.

Keywords: `education`, `views`

```sql
SELECT name AS campus, is_main FROM [A01 · All campuses] WHERE is_main = true ORDER BY id_campus
```

{{query:E13 · Boolean going through a view}}

###### E14 · Nulls going through a view (COALESCE)

The missing phone of campus 3 is still null after reading view A01, and COALESCE replaces it with «no phone».

Keywords: `education`, `views`

```sql
SELECT name AS campus, COALESCE(phone, 'no phone') AS contact FROM [A01 · All campuses] ORDER BY id_campus
```

{{query:E14 · Nulls going through a view (COALESCE)}}

###### E15 · Aggregates over a view that is already aggregated

It summarises the already aggregated view A32 (one row per campus): 4 campuses, 24 students and between 3 and 9 per campus.

Keywords: `education`, `views`, `aggregate`

```sql
SELECT COUNT(*) AS campuses, SUM(students) AS students, MIN(students) AS minimum, MAX(students) AS maximum FROM [A32 · Students and addresses per campus]
```

{{query:E15 · Aggregates over a view that is already aggregated}}

###### E16 · A view that reads a query with LIMIT

View C13 carries LIMIT 5: reading it as a table brings only those 5 rows (23 enrollments in all).

Keywords: `education`, `views`, `aggregate`

```sql
SELECT COUNT(*) AS rows, SUM(enrollments) AS enrollments FROM [C13 · Subjects with more enrollments (ORDER BY of an aggregate)]
```

{{query:E16 · A view that reads a query with LIMIT}}

###### E17 · A view of an empty result

View C10 returns no rows: reading it as a table gives an empty table, and COUNT(*) returns 0 instead of an error.

Keywords: `education`, `views`, `aggregate`

```sql
SELECT COUNT(*) AS rows FROM [C10 · Nobody takes subjects of two degrees (only rowCount)]
```

{{query:E17 · A view of an empty result}}

###### E18 · LIMIT and OFFSET over a view

LIMIT 3 OFFSET 2 over the 5 rows of view A03: the third, fourth and fifth classrooms by capacity.

Keywords: `education`, `views`

```sql
SELECT code, capacity FROM [A03 · Large classrooms (>= 55 seats)] ORDER BY capacity DESC, code LIMIT 3 OFFSET 2
```

{{query:E18 · LIMIT and OFFSET over a view}}

###### E19 · LIKE filter over a view

LIKE over a column of view A03: the only large classroom whose code starts with K.

Keywords: `education`, `views`, `like`

```sql
SELECT code, capacity FROM [A03 · Large classrooms (>= 55 seats)] WHERE code LIKE 'K%' ORDER BY code
```

{{query:E19 · LIKE filter over a view}}

###### E20 · A view of a view that joins two views

It reads view E07 (which joins C02 and A31) and keeps the average grades of 7 or more: 4 subjects.

Keywords: `education`, `views`

```sql
SELECT subject, students, average_grade FROM [E07 · Two views joined by subject] WHERE average_grade >= 7 ORDER BY average_grade DESC, subject
```

{{query:E20 · A view of a view that joins two views}}

###### E21 · LEFT JOIN between two views

C02 LEFT JOIN A31: the large subjects that do not reach the HAVING of A31 (Computer Networks and Public Health) come with a null average_grade, the first ones.

Keywords: `education`, `views`, `join`, `having`

```sql
SELECT c.subject, c.students, n.average_grade FROM [C02 · Subjects with four or more students (large group)] AS c LEFT JOIN [A31 · Average grade per subject (HAVING and ORDER BY by alias)] AS n ON n.id_subject = c.id_subject ORDER BY n.average_grade ASC NULLS FIRST, c.subject
```

{{query:E21 · LEFT JOIN between two views}}

###### E22 · Projection with an alias and an asterisk over a view

The asterisk of the alias (v.*) over view A04: the 10 classrooms with a projector, with their two columns.

Keywords: `education`, `views`

```sql
SELECT v.* FROM [A04 · Classrooms with a projector] AS v ORDER BY v.capacity DESC, v.code
```

{{query:E22 · Projection with an alias and an asterisk over a view}}

###### E23 · A view that reads a query with three tables

View B02 joins three tables inside (campuses, buildings and classrooms): reading it as a table brings its 3 rows.

Keywords: `education`, `views`, `aggregate`

```sql
SELECT COUNT(*) AS rows FROM [B02 · Three tables: large classrooms of campus 1]
```

{{query:E23 · A view that reads a query with three tables}}

###### E24 · Group by a boolean of a view

GROUP BY over a boolean that comes from view A15: how many level/officialness combinations there are of each kind.

Keywords: `education`, `views`, `group-by`, `aggregate`, `distinct`

```sql
SELECT is_official, COUNT(*) AS combinations FROM [A15 · Level/officialness combinations (DISTINCT of two columns)] GROUP BY is_official ORDER BY is_official
```

{{query:E24 · Group by a boolean of a view}}

### H · Scripts as tables

#### H01 · Students per campus, read from the script

Reads the result of the script “Students per campus” as if it were a table.

Keywords: `education`, `scripts-as-tables`

```sql
SELECT campus, students FROM [Students per campus] ORDER BY students DESC, campus
```

{{query:H01 · Students per campus, read from the script}}

#### H02 · How many campuses the script returns

Reads the result of the script “Students per campus” as if it were a table.

Keywords: `education`, `scripts-as-tables`, `aggregate`

```sql
SELECT COUNT(*) AS total FROM [Students per campus]
```

{{query:H02 · How many campuses the script returns}}

#### H03 · Campuses with 6 or more students

Reads the result of the script “Students per campus” as if it were a table.

Keywords: `education`, `scripts-as-tables`

```sql
SELECT campus, students FROM [Students per campus] WHERE students >= 6 ORDER BY students DESC, campus
```

{{query:H03 · Campuses with 6 or more students}}

### I · Parameters

#### P01 · Campuses that give the parameter its values

Source of a parameter: every row offers a value (id_campus) and its label (name).

Keywords: `education`, `parameters`, `source`, `reference`

```sql
SELECT id_campus, name FROM campuses ORDER BY name
```

{{query:P01 · Campuses that give the parameter its values}}

#### P02 · Main campus (parameter source)

Source of a parameter that returns one row only: the main campus.

Keywords: `education`, `parameters`, `source`, `reference`

```sql
SELECT id_campus, name FROM campuses WHERE is_main = true ORDER BY name
```

{{query:P02 · Main campus (parameter source)}}

#### P03 · Classrooms by minimum capacity (range)

Range parameter: the minimum capacity is chosen in a drop-down from 50 to 120.

Keywords: `education`, `parameters`, `range`, `classrooms`

```sql
SELECT code, capacity FROM classrooms WHERE capacity >= {{ 50..120 | Minimum capacity }} ORDER BY capacity DESC, code
```

{{query:P03 · Classrooms by minimum capacity (range)}}

#### P04 · Enrolments of the chosen year (subquery)

Parameter with a subquery: the years come from the enrolments themselves.

Keywords: `education`, `parameters`, `subquery`, `enrolments`

```sql
SELECT academic_year, COUNT(*) AS total FROM enrollments WHERE academic_year IN {{ SELECT academic_year FROM enrollments GROUP BY academic_year ORDER BY academic_year | Academic year }} GROUP BY academic_year ORDER BY academic_year
```

{{query:P04 · Enrolments of the chosen year (subquery)}}

#### P05 · Students of the chosen campuses (query reference)

Parameter that references a saved query: its id/name pairs fill the drop-down.

Keywords: `education`, `parameters`, `reference`, `students`

```sql
SELECT name, last_name, id_campus FROM students WHERE id_campus IN {{ P01 · Campuses that give the parameter its values | Campus }} ORDER BY last_name, name
```

{{query:P05 · Students of the chosen campuses (query reference)}}

#### P06 · Campuses except the main one (NOT IN with a reference)

Parameter in a NOT IN that references the query of the main campus.

Keywords: `education`, `parameters`, `reference`, `not-in`

```sql
SELECT name, city, country FROM campuses WHERE id_campus NOT IN {{ P02 · Main campus (parameter source) | Main campus }} ORDER BY name
```

{{query:P06 · Campuses except the main one (NOT IN with a reference)}}

#### P07 · Subjects by year (HAVING with a range)

Range parameter inside a HAVING: it filters the groups by their number of rows.

Keywords: `education`, `parameters`, `range`, `having`

```sql
SELECT year, COUNT(*) AS total, ROUND(AVG(credits), 1) AS average_credits FROM subjects GROUP BY year HAVING COUNT(*) >= {{ 1..10 | Minimum subjects }} ORDER BY year
```

{{query:P07 · Subjects by year (HAVING with a range)}}

#### P08 · Classrooms with the largest capacity (scalar subquery)

Parameter with a scalar subquery: MAX returns the single value that is chosen.

Keywords: `education`, `parameters`, `subquery`, `classrooms`

```sql
SELECT code, capacity FROM classrooms WHERE capacity = {{ SELECT MAX(capacity) FROM classrooms | Maximum capacity }} ORDER BY code
```

{{query:P08 · Classrooms with the largest capacity (scalar subquery)}}

#### P09 · Scholarship students of the script campuses (script reference)

Parameter that references a script: its rows give the values and labels of the drop-down.

Keywords: `education`, `parameters`, `reference`, `script`

```sql
SELECT name, last_name FROM students WHERE has_scholarship = true AND id_campus IN {{ P10 · Campuses for the parameter | Campus }} ORDER BY last_name, name
```

{{query:P09 · Scholarship students of the script campuses (script reference)}}

#### P12 · Classrooms between two capacities (two ranges)

Two range parameters in a BETWEEN: minimum and maximum capacity.

Keywords: `education`, `parameters`, `several`, `range`

```sql
SELECT code, capacity, floor FROM classrooms WHERE capacity BETWEEN {{ 20..60 | Minimum capacity }} AND {{ 50..120 | Maximum capacity }} ORDER BY capacity, code
```

{{query:P12 · Classrooms between two capacities (two ranges)}}

#### P13 · Enrolments by year and status (two subqueries)

Two subquery parameters: the year (a list) and the status (one value).

Keywords: `education`, `parameters`, `several`, `subquery`

```sql
SELECT academic_year, status, COUNT(*) AS total FROM enrollments WHERE academic_year IN {{ SELECT academic_year FROM enrollments GROUP BY academic_year ORDER BY academic_year | Year }} AND status = {{ SELECT status FROM enrollments GROUP BY status ORDER BY status | Status }} GROUP BY academic_year, status ORDER BY academic_year, status
```

{{query:P13 · Enrolments by year and status (two subqueries)}}

#### P14 · Teachers of a category with minimum hours (subquery and range)

Two parameters: the category from a subquery and the hours from a range.

Keywords: `education`, `parameters`, `several`, `teachers`

```sql
SELECT name, last_name, category, weekly_hours FROM teachers WHERE category = {{ SELECT DISTINCT category FROM teachers ORDER BY category | Category }} AND weekly_hours >= {{ 5..20 | Minimum hours }} ORDER BY weekly_hours DESC, last_name
```

{{query:P14 · Teachers of a category with minimum hours (subquery and range)}}

#### P15 · Buildings of a campus with minimum floors (reference and range)

Two parameters: the campus of a saved query and the minimum number of floors.

Keywords: `education`, `parameters`, `several`, `reference`

```sql
SELECT b.name, b.floors, b.construction_year FROM buildings AS b WHERE b.id_campus IN {{ P01 · Campuses that give the parameter its values | Campus }} AND b.floors >= {{ 1..5 | Minimum floors }} ORDER BY b.floors DESC, b.name
```

{{query:P15 · Buildings of a campus with minimum floors (reference and range)}}

#### P16 · Scholarship students of a degree and a campus (two references)

Two subquery parameters that filter by degree and by campus at the same time.

Keywords: `education`, `parameters`, `several`, `students`

```sql
SELECT name, last_name, degree_code, id_campus FROM students WHERE has_scholarship = true AND degree_code IN {{ SELECT code FROM degrees ORDER BY code | Degree }} AND id_campus IN {{ P01 · Campuses that give the parameter its values | Campus }} ORDER BY last_name, name
```

{{query:P16 · Scholarship students of a degree and a campus (two references)}}

### N · EBNF limit cases

#### N01 · Block and line comments between tokens

A block comment opens the query and a line comment cuts the column list; the engine must ignore both and return the first two rows by identifier.

Keywords: `education`, `ebnf`, `lexicon`, `comments`

```sql
/* cabecera */ SELECT t.id_campus AS id, t.name AS name -- fin de línea
FROM campuses AS t ORDER BY t.id_campus LIMIT 2
```

{{query:N01 · Block and line comments between tokens}}

#### N02 · Block comment without nesting

Block comments do not nest: the first */ closes the comment and the two numbers remain as expressions.

Keywords: `education`, `ebnf`, `lexicon`, `comments`

```sql
SELECT /* a /* b */ 1 AS one, 2 AS two
```

{{query:N02 · Block comment without nesting}}

#### N03 · Doubled quotes and empty string

Doubled quotes inside single- and double-quoted strings, and an empty string; quotes are escaped by doubling them.

Keywords: `education`, `ebnf`, `lexicon`, `strings`

```sql
SELECT 'a''b' AS single_quoted, "c""d" AS double_quoted, '' AS empty_text
```

{{query:N03 · Doubled quotes and empty string}}

#### N04 · Bracketed identifiers with a space and a reserved word

A table alias and a column alias in brackets, one of them a reserved word, and a qualified column written in brackets.

Keywords: `education`, `ebnf`, `lexicon`, `brackets`, `alias`

```sql
SELECT [select].[name] AS [two words] FROM campuses AS [select] ORDER BY [select].[id_campus] LIMIT 1
```

{{query:N04 · Bracketed identifiers with a space and a reserved word}}

#### N05 · Lexical forms of numbers

A decimal part without an integer, a trailing point and leading zeros: the three forms the lexer accepts.

Keywords: `education`, `ebnf`, `lexicon`, `numbers`

```sql
SELECT .5 AS half, 1. AS trailing_point, 0002 AS leading_zeros
```

{{query:N05 · Lexical forms of numbers}}

#### N06 · Chained unary signs

Two unary signs in a row over a numeric column; the last applies first and the first decides the final sign.

Keywords: `education`, `ebnf`, `expressions`, `unary`

```sql
SELECT - -max_capacity AS double_minus, + +max_capacity AS double_plus FROM campuses ORDER BY id_campus LIMIT 1
```

{{query:N06 · Chained unary signs}}

#### N07 · Alternative comparison operators

The operators == and != are read as = and <>; <= and >= are also checked on literals.

Keywords: `education`, `ebnf`, `expressions`, `comparison`

```sql
SELECT (1 == 1) AS double_equals, (1 != 2) AS different, (2 <> 2) AS different_angle, (3 <= 3) AS less_equal, (1 >= 2) AS greater_equal
```

{{query:N07 · Alternative comparison operators}}

#### N08 · Concatenation, arithmetic precedence and modulo

Concatenation of text and number, parentheses forcing precedence, modulo and concatenation with NULL.

Keywords: `education`, `ebnf`, `expressions`, `concatenation`, `arithmetic`

```sql
SELECT 'a' || 1 AS text_and_number, (1 + 2) * 3 AS precedence, 7 % 4 AS remainder, NULL || 'x' AS concat_null
```

{{query:N08 · Concatenation, arithmetic precedence and modulo}}

#### N09 · Three-valued logic

OR, AND and NOT combined with NULL: the three results that are not simply true.

Keywords: `education`, `ebnf`, `expressions`, `nulls`

```sql
SELECT (NULL OR TRUE) AS or_true, (FALSE AND NULL) AS and_false, NOT NULL AS not_null
```

{{query:N09 · Three-valued logic}}

#### N10 · Final semicolon followed by a comment

The query ends with a semicolon and then a line comment; nothing else may follow.

Keywords: `education`, `ebnf`, `lexicon`, `semicolon`

```sql
SELECT id_campus AS id FROM campuses ORDER BY id_campus LIMIT 1; -- comentario final
```

{{query:N10 · Final semicolon followed by a comment}}

#### N11 · DISTINCT without FROM

A DISTINCT query without FROM works over a single row and needs no tables.

Keywords: `education`, `ebnf`, `select`, `distinct`, `sin-from`

```sql
SELECT DISTINCT 1 AS one, 'x' AS letter
```

{{query:N11 · DISTINCT without FROM}}

#### N12 · Scalar functions without FROM

Calls to scalar functions and to IF in a query without FROM, all with literals.

Keywords: `education`, `ebnf`, `functions`, `sin-from`

```sql
SELECT ABS(-3) AS absolute, UPPER('hola') AS upper_text, SUBSTR('abcdef', 2, 2) AS slice, IF(1 = 1, 'yes', 'no') AS conditional
```

{{query:N12 · Scalar functions without FROM}}

#### N13 · Scalar subquery with SELECT and with VALUES

Two scalar subqueries in the projection: one counts rows and the other is a VALUES query.

Keywords: `education`, `ebnf`, `subqueries`, `values`

```sql
SELECT (SELECT COUNT(*) FROM campuses) AS total, (VALUES (2 + 3)) AS five
```

{{query:N13 · Scalar subquery with SELECT and with VALUES}}

#### N14 · Qualified star with a table alias

The table alias star expands to every column of the source and is ordered by the identifier.

Keywords: `education`, `ebnf`, `select`, `star`, `alias`

```sql
SELECT t.* FROM campuses AS t ORDER BY t.id_campus LIMIT 1
```

{{query:N14 · Qualified star with a table alias}}

#### N15 · Derived VALUES table with column aliases

A derived VALUES table declares two column names and is sorted by the second.

Keywords: `education`, `ebnf`, `values`, `derived-table`

```sql
SELECT v.letter AS letter, v.number AS number FROM (VALUES ('b', 2), ('a', 1)) AS v (letter, number) ORDER BY v.number
```

{{query:N15 · Derived VALUES table with column aliases}}

#### N16 · VALUES query with ORDER BY and LIMIT

The VALUES query uses the implicit name column1 to sort and cut the result.

Keywords: `education`, `ebnf`, `values`, `order-by`, `limit`

```sql
VALUES (3), (1), (2) ORDER BY column1 DESC LIMIT 2
```

{{query:N16 · VALUES query with ORDER BY and LIMIT}}

#### N17 · Derived subquery with alias

A subquery in FROM with its mandatory alias is read as a table and exposes column n.

Keywords: `education`, `ebnf`, `subqueries`, `derived-table`

```sql
SELECT t.n AS n FROM (SELECT COUNT(*) AS n FROM campuses) AS t
```

{{query:N17 · Derived subquery with alias}}

#### N18 · Projection alias used in WHERE

WHERE filters by the miles alias defined in SELECT; this is the dialect extension for output aliases.

Keywords: `education`, `ebnf`, `alias`, `where`

```sql
SELECT max_capacity / 1000 AS thousands, id_campus AS id FROM campuses WHERE thousands >= 1 ORDER BY id LIMIT 2
```

{{query:N18 · Projection alias used in WHERE}}

#### N19 · HAVING without GROUP BY

HAVING without GROUP BY filters the single global group formed by all rows.

Keywords: `education`, `ebnf`, `aggregation`, `having`

```sql
SELECT COUNT(*) AS rows_count FROM campuses HAVING COUNT(*) > 0
```

{{query:N19 · HAVING without GROUP BY}}

#### N20 · GROUP BY with an expression

GROUP BY repeats the SELECT expression and groups by the first letter of the category.

Keywords: `education`, `ebnf`, `aggregation`, `group-by`

```sql
SELECT SUBSTR(city, 1, 1) AS initial, COUNT(*) AS rows_count FROM campuses GROUP BY SUBSTR(city, 1, 1) ORDER BY initial
```

{{query:N20 · GROUP BY with an expression}}

#### N21 · ORDER BY with DESC and NULLS LAST

Nulls must go last even though the direction is descending, and the identifier breaks ties.

Keywords: `education`, `ebnf`, `order-by`, `nulls`

```sql
SELECT phone AS value, id_campus AS id FROM campuses ORDER BY phone DESC NULLS LAST, id_campus
```

{{query:N21 · ORDER BY with DESC and NULLS LAST}}

#### N22 · ORDER BY by position and by alias

The first key sorts by position 2 of the result and the second by the etiqueta alias.

Keywords: `education`, `ebnf`, `order-by`, `alias`

```sql
SELECT name AS label, max_capacity AS number FROM campuses ORDER BY 2 DESC, label ASC LIMIT 3
```

{{query:N22 · ORDER BY by position and by alias}}

#### N23 · Limit zero

A LIMIT 0 returns no rows even though the query is valid.

Keywords: `education`, `ebnf`, `limit`

```sql
SELECT id_campus AS id FROM campuses ORDER BY id_campus LIMIT 0
```

{{query:N23 · Limit zero}}

#### N24 · NOT BETWEEN, NOT LIKE and ESCAPE

The negated BETWEEN, the negated LIKE and the escape character with a literal underscore versus the wildcard are tested.

Keywords: `education`, `ebnf`, `expressions`, `between`, `like`

```sql
SELECT (5 NOT BETWEEN 1 AND 3) AS out_of_range, ('abc' NOT LIKE 'a%') AS not_starts, ('a_c' LIKE 'a!_c' ESCAPE '!') AS literal_underscore, ('abc' LIKE 'a_c') AS wildcard
```

{{query:N24 · NOT BETWEEN, NOT LIKE and ESCAPE}}

#### N25 · IN and NOT IN with expressions and NULL

The IN list accepts expressions; a NULL inside the list leaves the result as NULL.

Keywords: `education`, `ebnf`, `expressions`, `in`

```sql
SELECT (2 IN (1, 1 + 1, 3)) AS inside, (2 NOT IN (1, 3)) AS outside, (NULL IN (1, 2)) AS null_value
```

{{query:N25 · IN and NOT IN with expressions and NULL}}

#### N26 · IN and NOT IN over a VALUES query

The right side of IN is a VALUES query in parentheses.

Keywords: `education`, `ebnf`, `expressions`, `in`, `values`

```sql
SELECT (9 IN (VALUES (1), (9))) AS inside, (10 NOT IN (VALUES (1), (9))) AS outside
```

{{query:N26 · IN and NOT IN over a VALUES query}}

#### N27 · EXISTS and NOT EXISTS

EXISTS in the projection and NOT EXISTS in the same query, with a subquery that finds rows or does not.

Keywords: `education`, `ebnf`, `expressions`, `exists`

```sql
SELECT EXISTS (SELECT 1 FROM campuses WHERE id_campus = 1) AS exists_value, NOT EXISTS (SELECT 1 FROM campuses WHERE id_campus = -1) AS does_not_exist
```

{{query:N27 · EXISTS and NOT EXISTS}}

#### N28 · Quantified ANY, SOME and ALL

The three quantifiers are tested with a VALUES or SELECT query and an equality comparison.

Keywords: `education`, `ebnf`, `expressions`, `quantifiers`

```sql
SELECT (2 = ANY (VALUES (1), (2))) AS any_match, (2 = SOME (SELECT id_campus FROM campuses WHERE id_campus = 2)) AS some_match, (2 = ALL (VALUES (2), (2))) AS all_match
```

{{query:N28 · Quantified ANY, SOME and ALL}}

#### N29 · Chained comparisons and NOT

The chained comparison is evaluated left to right and NOT applies to the parenthesised comparison.

Keywords: `education`, `ebnf`, `expressions`, `comparison`, `not`

```sql
SELECT (1 < 2) AS less, (1 = 1 = TRUE) AS chained_true, NOT (1 = 2) AS negated
```

{{query:N29 · Chained comparisons and NOT}}

#### N30 · Searched CASE with a nested CASE

A searched CASE contains another CASE in the THEN branch and tests a boolean column.

Keywords: `education`, `ebnf`, `case`, `nesting`

```sql
SELECT CASE WHEN max_capacity > 0 THEN CASE WHEN is_main THEN 'active' ELSE 'inactive' END ELSE 'not positive' END AS result_class FROM campuses ORDER BY id_campus LIMIT 1
```

{{query:N30 · Searched CASE with a nested CASE}}

#### N31 · Simple CASE and an ELSE branch with NULL

The simple form compares the value with each WHEN; the searched form returns NULL as a compatible type.

Keywords: `education`, `ebnf`, `case`

```sql
SELECT CASE 2 WHEN 1 THEN 'one' WHEN 2 THEN 'two' ELSE 'other' END AS single_quoted, CASE WHEN 1 = 1 THEN 'yes' ELSE NULL END AS with_null
```

{{query:N31 · Simple CASE and an ELSE branch with NULL}}

#### N32 · Null-handling and conditional functions

COALESCE and IFNULL choose the first non-null value; NULLIF returns NULL when they match; IF with a null condition chooses ELSE.

Keywords: `education`, `ebnf`, `functions`, `nulls`

```sql
SELECT COALESCE(NULL, phone, 'no data') AS value, IFNULL(NULL, 0) AS zero, NULLIF(1, 1) AS equal_values, IF(NULL, 'yes', 'no') AS null_condition FROM campuses ORDER BY id_campus LIMIT 1
```

{{query:N32 · Null-handling and conditional functions}}

#### N33 · GROUP_CONCAT with options in non-canonical order

SEPARATOR is written before TOP and ORDER BY; the options may appear in any order inside the call.

Keywords: `education`, `ebnf`, `aggregation`, `group-concat`

```sql
SELECT GROUP_CONCAT(DISTINCT name SEPARATOR '|' TOP 2 ORDER BY name DESC) AS list_text FROM campuses
```

{{query:N33 · GROUP_CONCAT with options in non-canonical order}}

#### N34 · GROUP_CONCAT with its name in brackets

The name GROUP_CONCAT is also recognised in brackets, because the parser compares its value case-insensitively.

Keywords: `education`, `ebnf`, `aggregation`, `group-concat`, `brackets`

```sql
SELECT [GROUP_CONCAT](name ORDER BY name ASC SEPARATOR '; ') AS list_text FROM campuses
```

{{query:N34 · GROUP_CONCAT with its name in brackets}}

#### N35 · Aggregates with DISTINCT

COUNT, SUM and AVG with DISTINCT inside the call; the three aggregates are tested with the modifier.

Keywords: `education`, `ebnf`, `aggregation`, `distinct`

```sql
SELECT COUNT(DISTINCT city) AS categories, SUM(DISTINCT max_capacity) AS sum_values, AVG(DISTINCT max_capacity) AS average FROM campuses
```

{{query:N35 · Aggregates with DISTINCT}}

#### N36 · Explicit LEFT OUTER JOIN

The optional OUTER word of LEFT JOIN is written explicitly and unmatched rows keep their left side.

Keywords: `education`, `ebnf`, `join`, `left`

```sql
SELECT t.id_campus AS id, c.id_building AS child FROM campuses AS t LEFT OUTER JOIN buildings AS c ON c.id_campus = t.id_campus ORDER BY t.id_campus, c.id_building LIMIT 4
```

{{query:N36 · Explicit LEFT OUTER JOIN}}

#### N37 · Explicit RIGHT OUTER JOIN

The optional OUTER word of RIGHT JOIN is written explicitly and unmatched rows keep their right side.

Keywords: `education`, `ebnf`, `join`, `right`

```sql
SELECT t.id_campus AS id, c.id_building AS child FROM campuses AS t RIGHT OUTER JOIN buildings AS c ON c.id_campus = t.id_campus ORDER BY c.id_building, t.id_campus LIMIT 4
```

{{query:N37 · Explicit RIGHT OUTER JOIN}}

#### N38 · JOIN without INNER

JOIN without the word INNER is equivalent to an INNER JOIN and ON is still mandatory.

Keywords: `education`, `ebnf`, `join`, `inner`

```sql
SELECT t.id_campus AS id, c.id_building AS child FROM campuses AS t JOIN buildings AS c ON c.id_campus = t.id_campus ORDER BY t.id_campus, c.id_building LIMIT 3
```

{{query:N38 · JOIN without INNER}}

#### N39 · EXCEPT DISTINCT with ORDER BY

EXCEPT with explicit DISTINCT removes value 2 and sorts the combined result by its first column.

Keywords: `education`, `ebnf`, `set-operations`, `except`

```sql
SELECT id_campus AS n FROM campuses WHERE id_campus IN (1, 2) EXCEPT DISTINCT SELECT 2 ORDER BY 1
```

{{query:N39 · EXCEPT DISTINCT with ORDER BY}}

#### N40 · INTERSECT DISTINCT with ORDER BY

INTERSECT with explicit DISTINCT keeps the common identifiers and sorts the intersection.

Keywords: `education`, `ebnf`, `set-operations`, `intersect`

```sql
SELECT id_campus AS n FROM campuses WHERE id_campus <= 3 INTERSECT DISTINCT SELECT id_campus FROM campuses WHERE id_campus >= 2 ORDER BY 1
```

{{query:N40 · INTERSECT DISTINCT with ORDER BY}}

#### N41 · UNION ALL between VALUES and SELECT

The left operand is a VALUES query, the right one a SELECT, and the final ORDER BY acts on the union.

Keywords: `education`, `ebnf`, `set-operations`, `union`, `values`

```sql
VALUES (10), (20) UNION ALL SELECT id_campus FROM campuses WHERE id_campus = 1 ORDER BY 1 DESC LIMIT 3
```

{{query:N41 · UNION ALL between VALUES and SELECT}}

#### N42 · Correlated scalar subquery

The subquery counts the children of each outer row using alias t from inside.

Keywords: `education`, `ebnf`, `subqueries`, `correlation`

```sql
SELECT t.id_campus AS id, (SELECT COUNT(*) FROM buildings AS c WHERE c.id_campus = t.id_campus) AS children FROM campuses AS t ORDER BY t.id_campus LIMIT 3
```

{{query:N42 · Correlated scalar subquery}}

#### N43 · Table name qualifying columns

Columns are qualified with the table name in SELECT and ORDER BY, without an alias.

Keywords: `education`, `ebnf`, `select`, `qualification`

```sql
SELECT campuses.id_campus AS id FROM campuses ORDER BY campuses.id_campus LIMIT 1
```

{{query:N43 · Table name qualifying columns}}

#### N44 · PIVOT with FILTER (WHERE) and totals

Two conditional measures with FILTER: one counts rows with a positive number and the other sums only rows where the boolean is true.

Keywords: `education`, `ebnf`, `pivot`, `filter`, `totals`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES COUNT(*) FILTER (WHERE max_capacity > 0) AS positive_rows, SUM(max_capacity) FILTER (WHERE is_main) AS active_total TOTALS ON ROWS GRAND ON COLUMNS GRAND
```

{{query:N44 · PIVOT with FILTER (WHERE) and totals}}

#### N45 · PIVOT with a DISTINCT aggregate and FILTER

A DISTINCT aggregate can carry FILTER; distinct non-negative numeric values are counted.

Keywords: `education`, `ebnf`, `pivot`, `filter`, `distinct`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES COUNT(DISTINCT max_capacity) FILTER (WHERE max_capacity >= 0) AS distinct_values
```

{{query:N45 · PIVOT with a DISTINCT aggregate and FILTER}}

#### N46 · TOTALS ALL with label, ONLY and COMPUTE

ALL combines its options: POSITION BEFORE, its own label, ONLY on one measure and computation from the source.

Keywords: `education`, `ebnf`, `pivot`, `totals`, `only`

```sql
PIVOT FROM campuses ROWS city, name COLUMNS is_main VALUES COUNT(*) AS n, SUM(max_capacity) AS total TOTALS ALL POSITION BEFORE AS 'Total' ONLY n COMPUTE FROM SOURCE
```

{{query:N46 · TOTALS ALL with label, ONLY and COMPUTE}}

#### N47 · Options of a total in free order

The AS, ONLY and POSITION options of a total are written in an unusual order and must be read the same way.

Keywords: `education`, `ebnf`, `pivot`, `totals`

```sql
PIVOT FROM campuses ROWS city, name COLUMNS is_main VALUES COUNT(*) AS n TOTALS ON ROWS GRAND AS 'Total rows' ONLY n POSITION BEFORE
```

{{query:N47 · Options of a total in free order}}

#### N48 · LIMIT without RANKED BY using the axis ORDER BY

Without RANKED BY, LIMIT applies the same axis ORDER BY and leaves the first two categories.

Keywords: `education`, `ebnf`, `pivot`, `limit`, `order-by`

```sql
PIVOT FROM campuses ROWS city ORDER BY city DESC LIMIT 2 COLUMNS is_main VALUES COUNT(*) AS n
```

{{query:N48 · LIMIT without RANKED BY using the axis ORDER BY}}

#### N49 · LIMIT with a range parameter

The LIMIT value is a range parameter; the test uses the first default value.

Keywords: `education`, `ebnf`, `pivot`, `limit`, `parameters`

```sql
PIVOT FROM campuses ROWS city ORDER BY city LIMIT {{ 1..2 }} COLUMNS is_main VALUES COUNT(*) AS n
```

{{query:N49 · LIMIT with a range parameter}}

#### N50 · FILL with a range parameter

A measure fill accepts a parameter; the test uses the first value of the range.

Keywords: `education`, `ebnf`, `pivot`, `fill`, `parameters`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES AVG(max_capacity) AS average FILL {{ 0..1 }}
```

{{query:N50 · FILL with a range parameter}}

#### N51 · FILL with a negative decimal number

NO_DATA accepts a signed number with a decimal part as its fill value.

Keywords: `education`, `ebnf`, `pivot`, `fill`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES AVG(max_capacity) AS average DEFAULT FILL NO_DATA -0.5
```

{{query:N51 · FILL with a negative decimal number}}

#### N52 · Fill with both cases in reverse order

NULL_RESULT is written before NO_DATA; each case keeps its own value.

Keywords: `education`, `ebnf`, `pivot`, `fill`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES AVG(max_capacity) AS average DEFAULT FILL NULL_RESULT 'null' NO_DATA 'empty'
```

{{query:N52 · Fill with both cases in reverse order}}

#### N53 · KEEP over a measure alias

The KEEP predicate uses the n alias of the COUNT(*) measure to keep categories with more than one row.

Keywords: `education`, `ebnf`, `pivot`, `keep`, `alias`

```sql
PIVOT FROM campuses ROWS city KEEP n > 1 COLUMNS is_main VALUES COUNT(*) AS n
```

{{query:N53 · KEEP over a measure alias}}

#### N54 · PIVOT aliases colliding with reserved words

The rows, values and limit aliases are written in brackets because inside PIVOT they are reserved words.

Keywords: `education`, `ebnf`, `pivot`, `alias`, `brackets`

```sql
PIVOT FROM campuses ROWS city AS [rows] COLUMNS is_main AS [values] VALUES COUNT(*) AS [limit]
```

{{query:N54 · PIVOT aliases colliding with reserved words}}

#### N55 · PIVOT from a derived VALUES table

The PIVOT source is a derived VALUES table with its columns named in parentheses.

Keywords: `education`, `ebnf`, `pivot`, `values`, `derived-table`

```sql
PIVOT FROM (VALUES ('x', 1), ('x', 2), ('y', 1)) AS v (letter, number) ROWS letter COLUMNS number VALUES COUNT(*) AS c
```

{{query:N55 · PIVOT from a derived VALUES table}}

#### N56 · PIVOT with comments and semicolon

The PIVOT carries comments before and inside FROM and ends with a semicolon.

Keywords: `education`, `ebnf`, `pivot`, `comments`

```sql
-- origen con comentario
PIVOT FROM campuses /* filtro */ ROWS city COLUMNS is_main VALUES COUNT(*) AS n;
```

{{query:N56 · PIVOT with comments and semicolon}}

#### N57 · PIVOT with nested CONCAT

A CONCAT measure contains another CONCAT call as an argument and composes the text with COUNT(*).

Keywords: `education`, `ebnf`, `pivot`, `concat`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES CONCAT('n=', CONCAT(COUNT(*))) AS phrase
```

{{query:N57 · PIVOT with nested CONCAT}}

#### N58 · SHOW without alias

SHOW percentage of the grand total in a measure with no explicit alias; the engine derives its name.

Keywords: `education`, `ebnf`, `pivot`, `show`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES COUNT(*) SHOW PCT_OF_GRAND_TOTAL
```

{{query:N58 · SHOW without alias}}

#### N59 · PIVOT with a null label and hiding

One axis labels its null member with NULLS AS and the other hides it with NULLS HIDE.

Keywords: `education`, `ebnf`, `pivot`, `nulls`

```sql
PIVOT FROM campuses ROWS city NULLS AS '(no city)' COLUMNS is_main NULLS HIDE VALUES COUNT(*) AS n
```

{{query:N59 · PIVOT with a null label and hiding}}

#### N60 · PIVOT from a derived subquery

The PIVOT source is a subquery with an alias, a filter and two renamed columns.

Keywords: `education`, `ebnf`, `pivot`, `subquery`

```sql
PIVOT FROM (SELECT city AS group_name, is_main AS active FROM campuses WHERE max_capacity > 0) AS t ROWS group_name COLUMNS active VALUES COUNT(*) AS n
```

{{query:N60 · PIVOT from a derived subquery}}

#### N61 · TOTALS ALL with COMPUTE FROM SOURCE

TOTALS ALL with no other options walks every level of both axes and COMPUTE FROM SOURCE recomputes the totals from the whole source.

Keywords: `education`, `ebnf`, `pivot`, `totals`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES COUNT(*) AS n TOTALS ALL COMPUTE FROM SOURCE
```

{{query:N61 · TOTALS ALL with COMPUTE FROM SOURCE}}

#### N62 · GROUP_CONCAT with two order keys and NULLS LAST

The call combines DISTINCT, TOP, two ORDER BY keys (one with NULLS LAST) and SEPARATOR; each option appears only once.

Keywords: `education`, `ebnf`, `aggregation`, `group-concat`

```sql
SELECT GROUP_CONCAT(DISTINCT name TOP 2 ORDER BY name DESC, city ASC NULLS LAST SEPARATOR ',') AS list_text FROM campuses
```

{{query:N62 · GROUP_CONCAT with two order keys and NULLS LAST}}

#### N63 · PIVOT with FILTER inside an arithmetic measure

A measure doubles a COUNT(*) conditioned with FILTER (WHERE expression); the condition cannot be empty.

Keywords: `education`, `ebnf`, `pivot`, `filter`

```sql
PIVOT FROM campuses ROWS city COLUMNS is_main VALUES COUNT(*) FILTER (WHERE max_capacity > 0) * 2 AS double_positives
```

{{query:N63 · PIVOT with FILTER inside an arithmetic measure}}

#### N64 · COUNT DISTINCT over a CASE expression

COUNT(DISTINCT expression) accepts a CASE expression; it counts the categories of rows with the true boolean.

Keywords: `education`, `ebnf`, `aggregation`, `distinct`

```sql
SELECT COUNT(DISTINCT CASE WHEN is_main THEN city END) AS active_categories, COUNT(*) AS rows_count FROM campuses
```

{{query:N64 · COUNT DISTINCT over a CASE expression}}

### O · Macroqueries

#### O01 · Macroquery for enrollments and students

Analytical enrollment query grouped by student: nested subqueries in the ON clauses (EXISTS with AVG and IN, ALL with MIN, COALESCE with SUM and AVG), a derived degree table with UNION ALL, GROUP_CONCAT of subjects, a CASE with a range parameter, LIKE with a SELECT parameter and ESCAPE, GROUP BY, HAVING, ORDER BY and LIMIT/OFFSET.

Keywords: `education`, `macroquery`, `macroquery`, `subqueries`, `join`, `group-concat`, `parameters`, `case`

```sql
/* Analytical macroquery for enrollments and students with nested subqueries */
SELECT
  DISTINCT e.id_student AS id_student,
  UPPER(TRIM(e.name || ' ' || e.last_name)) AS clean_student,
  COALESCE(GROUP_CONCAT(DISTINCT SUBSTR(a.name, 1, 12) ORDER BY a.name ASC SEPARATOR ' | '), 'NO_SUBJECT') AS subject_summary,
  CASE
    WHEN SUM(COALESCE(m.grade, 0) * a.credits) >= {{ 100..500 | Grade threshold }} THEN 'HIGH_PERFORMANCE'
    WHEN SUM(COALESCE(m.grade, 0) * a.credits) > 0 THEN 'STANDARD'
    ELSE 'NO_GRADE'
  END AS record_segment,
  COUNT(m.id_enrollment) AS enrollment_count,
  SUM(m.grade * a.credits) AS weighted_credits
FROM
  enrollments AS m
  INNER JOIN students AS e
    ON e.id_student = m.id_student
    AND e.has_scholarship = TRUE
    AND EXISTS (
      SELECT 1
      FROM subjects AS a_t
        INNER JOIN degrees AS es_t
          ON es_t.code = a_t.degree_code
          AND es_t.is_official = TRUE
          AND es_t.credits >= (
            SELECT AVG(es2.credits)
            FROM degrees AS es2
            WHERE es2.is_official = TRUE
          )
          AND es_t.code IN (
            SELECT es3.code
            FROM degrees AS es3
            WHERE es3.level <> ''
          )
      WHERE
        a_t.degree_code = e.degree_code
        AND a_t.year > 0
    )
  INNER JOIN subjects AS a
    ON a.id_subject = m.id_subject
    AND a.classroom_hours <= (
      SELECT AVG(a_min.classroom_hours)
      FROM subjects AS a_min
      WHERE a_min.degree_code = a.degree_code
    )
    AND a.credits >= ALL (
      SELECT a_sub.credits
      FROM subjects AS a_sub
      WHERE a_sub.degree_code = a.degree_code
    )
  INNER JOIN degrees AS es
    ON es.code = a.degree_code
    AND es.level IN (
      SELECT es4.level
      FROM degrees AS es4
      WHERE es4.is_official = TRUE
        AND EXISTS (
          SELECT 1
          FROM campuses AS s
          WHERE s.id_campus = e.id_campus
            AND s.max_capacity > (
              SELECT COALESCE(SUM(au.capacity), 0)
              FROM classrooms AS au
                INNER JOIN buildings AS ed
                  ON ed.id_building = au.id_building
              WHERE ed.id_campus = s.id_campus
            )
        )
    )
  INNER JOIN (
    SELECT es5.code AS plan_code, es5.credits AS plan_credits
    FROM degrees AS es5
    WHERE es5.is_official = TRUE
      AND es5.credits >= {{ 90..240 | Minimum credits }}

    UNION ALL

    SELECT 'NO_PLAN' AS plan_code, 0 AS plan_credits
  ) AS plans
    ON plans.plan_code = a.degree_code
    AND plans.plan_credits >= (
      SELECT MIN(es6.credits)
      FROM degrees AS es6
      WHERE es6.is_official = TRUE
    )
WHERE
  m.status NOT IN ('cancelled')
  AND e.email LIKE {{ SELECT '%.es' | Email domain }} ESCAPE '!'
GROUP BY
  e.id_student,
  e.name,
  e.last_name,
  e.email,
  e.degree_code,
  e.id_campus,
  es.level,
  plans.plan_code
HAVING
  COUNT(m.id_enrollment) >= 1
  AND SUM(m.grade * a.credits) > 0
ORDER BY
  weighted_credits DESC NULLS LAST,
  id_student ASC
LIMIT 50 OFFSET 0;
```

{{query:O01 · Macroquery for enrollments and students}}

#### O02 · Macroquery for subjects and students

Analytical subject query grouped by course: nested subqueries in the ON clauses (EXISTS with AVG and IN, IN with AVG, ALL with MIN), a derived teacher table with UNION ALL, GROUP_CONCAT of surnames, AVG and a CASE with a range parameter, LIKE with a SELECT parameter, GROUP BY, HAVING, ORDER BY and LIMIT/OFFSET.

Keywords: `education`, `macroquery`, `macroquery`, `subqueries`, `join`, `group-concat`, `parameters`, `case`

```sql
/* Analytical macroquery for subjects and students with nested subqueries */
SELECT
  DISTINCT a.id_subject AS id_subject,
  UPPER(TRIM(a.name)) AS clean_subject,
  COALESCE(GROUP_CONCAT(DISTINCT e.last_name ORDER BY e.last_name ASC SEPARATOR ' | '), 'NO_STUDENT') AS last_names_summary,
  CASE
    WHEN AVG(COALESCE(m.grade, 0)) >= {{ 4..9 | Grade threshold }} THEN 'HIGH_PERFORMANCE'
    WHEN AVG(COALESCE(m.grade, 0)) > 0 THEN 'AVERAGE'
    ELSE 'NO_GRADE'
  END AS subject_segment,
  COUNT(m.id_enrollment) AS enrollment_count,
  SUM(COALESCE(m.grade, 0)) AS grade_sum
FROM
  enrollments AS m
  INNER JOIN subjects AS a
    ON a.id_subject = m.id_subject
    AND a.year > 0
    AND EXISTS (
      SELECT 1
      FROM degrees AS es_t
        INNER JOIN teachers AS d_t
          ON d_t.id_teacher = a.id_teacher
          AND d_t.is_researcher = TRUE
          AND d_t.weekly_hours <= (
            SELECT AVG(d2.weekly_hours)
            FROM teachers AS d2
            WHERE d2.is_researcher = TRUE
          )
          AND d_t.category IN (
            SELECT d3.category
            FROM teachers AS d3
            WHERE d3.weekly_hours > 0
          )
      WHERE
        es_t.code = a.degree_code
        AND es_t.is_official = TRUE
        AND es_t.credits >= (
          SELECT MIN(es2.credits)
          FROM degrees AS es2
          WHERE es2.is_official = TRUE
        )
    )
  INNER JOIN students AS e
    ON e.id_student = m.id_student
    AND e.id_campus IN (
      SELECT s.id_campus
      FROM campuses AS s
      WHERE s.is_main = TRUE
        OR s.max_capacity > (
          SELECT AVG(s2.max_capacity)
          FROM campuses AS s2
        )
    )
  INNER JOIN degrees AS es
    ON es.code = a.degree_code
    AND es.level IN (
      SELECT es4.level
      FROM degrees AS es4
      WHERE es4.is_official = TRUE
        AND EXISTS (
          SELECT 1
          FROM subjects AS a4
          WHERE a4.degree_code = es4.code
            AND a4.credits >= ALL (
              SELECT a5.credits
              FROM subjects AS a5
              WHERE a5.degree_code = a4.degree_code
            )
        )
    )
  INNER JOIN (
    SELECT d4.id_teacher AS extra_teacher_id, d4.category AS extra_category
    FROM teachers AS d4
    WHERE d4.is_researcher = TRUE
      AND d4.weekly_hours >= {{ 1..20 | Minimum hours }}

    UNION ALL

    SELECT 0 AS extra_teacher_id, 'NO_TEACHER' AS extra_category
  ) AS extra_teachers
    ON extra_teachers.extra_teacher_id = a.id_teacher
    AND extra_teachers.extra_teacher_id >= (
      SELECT MIN(d5.id_teacher)
      FROM teachers AS d5
      WHERE d5.is_researcher = TRUE
    )
WHERE
  m.status NOT IN ('cancelled')
  AND e.email LIKE {{ SELECT '%.es' | Email domain }} ESCAPE '!'
GROUP BY
  a.id_subject,
  a.name
HAVING
  COUNT(m.id_enrollment) >= 1
  AND SUM(COALESCE(m.grade, 0)) > 0
ORDER BY
  grade_sum DESC NULLS LAST,
  id_subject ASC
LIMIT 50 OFFSET 0;
```

{{query:O02 · Macroquery for subjects and students}}

### P · PIVOT ORDER BY with CASE

#### P01 · Searched CASE in the ROWS ORDER BY

The row axis is sorted with a searched CASE over the city/segment dimension: the first value gets key 0 and the rest get key 1; the second criterion breaks ties in ascending order.

Keywords: `education`, `pivot`, `pivot`, `case`, `order-by`, `rows`

```sql
PIVOT FROM campuses
ROWS city
ORDER BY CASE WHEN city = 'Madrid' THEN 0 ELSE 1 END, city ASC
COLUMNS is_main
VALUES COUNT(*) AS n
```

{{query:P01 · Searched CASE in the ROWS ORDER BY}}

#### P02 · Simple CASE in the COLUMNS ORDER BY

The column axis uses a simple CASE: it compares the dimension with the given value and puts that member first; the second criterion sorts the rest alphabetically.

Keywords: `education`, `pivot`, `pivot`, `case`, `order-by`, `columns`

```sql
PIVOT FROM campuses
ROWS is_main
COLUMNS city
ORDER BY CASE city WHEN 'Madrid' THEN 0 ELSE 1 END, city ASC
VALUES COUNT(*) AS n
```

{{query:P02 · Simple CASE in the COLUMNS ORDER BY}}

#### P03 · CASE with an aggregate and a measure alias in the ROWS ORDER BY

The CASE in ORDER BY combines the aggregate COUNT(*) and the measure alias n: row members are sorted by their aggregate values, not only by the dimension.

Keywords: `education`, `pivot`, `pivot`, `case`, `order-by`, `rows`, `aggregates`

```sql
PIVOT FROM campuses
ROWS city
ORDER BY CASE WHEN COUNT(*) > 1 THEN 0 WHEN n > 0 THEN 1 ELSE 2 END, city ASC
COLUMNS is_main
VALUES COUNT(*) AS n
```

{{query:P03 · CASE with an aggregate and a measure alias in the ROWS ORDER BY}}

#### P04 · CASE with an aggregate in the COLUMNS ORDER BY

Column ordering is decided by a CASE that evaluates the aggregate COUNT(*) for each column member; the second criterion keeps a stable order.

Keywords: `education`, `pivot`, `pivot`, `case`, `order-by`, `columns`, `aggregates`

```sql
PIVOT FROM campuses
ROWS is_main
COLUMNS city
ORDER BY CASE WHEN COUNT(*) > 1 THEN 0 ELSE 1 END, city ASC
VALUES COUNT(*) AS n
```

{{query:P04 · CASE with an aggregate in the COLUMNS ORDER BY}}

### Q · PIVOT macroquery

#### Q01 · PIVOT macroquery for campuses and buildings

Analytical PIVOT over campuses and buildings with INNER JOIN and subqueries in the ON clause (AVG and EXISTS with INNER JOIN and MAX), a CASE as a row dimension, ORDER BY with CASE on rows and columns, measures with FILTER, CONCAT, TOTALS ALL, ONLY, COMPUTE FROM SOURCE, DEFAULT FILL and range and SELECT parameters.

Keywords: `education`, `macroquery`, `pivot`, `subqueries`, `case`, `parameters`

```sql
/* Analytical PIVOT macroquery with joins and subqueries in the source */
PIVOT FROM campuses AS t
INNER JOIN buildings AS c
  ON c.id_campus = t.id_campus
  AND c.floors >= (
    SELECT AVG(c2.floors)
    FROM buildings AS c2
    WHERE c2.id_campus = t.id_campus
  )
  AND EXISTS (
    SELECT 1
    FROM campuses AS t2
    INNER JOIN buildings AS c3
      ON c3.id_campus = t2.id_campus
      AND c3.floors <= (
        SELECT MAX(c4.floors)
        FROM buildings AS c4
      )
    WHERE t2.id_campus = t.id_campus
      AND t2.is_main IN (TRUE, FALSE)
  )
WHERE t.name LIKE {{ SELECT '%' | Name pattern }} ESCAPE '!'
ROWS
  CASE WHEN t.max_capacity >= {{ 2000..2999 | High threshold }} THEN 'HIGH' ELSE 'LOW' END AS band
  ORDER BY CASE WHEN band = 'HIGH' THEN 0 ELSE 1 END, band
COLUMNS
  c.has_lift
  ORDER BY c.has_lift ASC NULLS LAST
VALUES
  COUNT(*) AS rows_count,
  COUNT(*) FILTER (WHERE t.is_main) AS flagged,
  SUM(c.floors) AS total,
  AVG(c.floors) AS average,
  CONCAT('n=', COUNT(*)) AS label
TOTALS ALL POSITION BEFORE AS 'Total' ONLY rows_count COMPUTE FROM SOURCE
DEFAULT FILL NO_DATA 0;
```

{{query:Q01 · PIVOT macroquery for campuses and buildings}}

## Scripts

### A · Basics and aggregation

#### Scholarship students and their contact

Filters scholarship students and shows their full name, e-mail and campus.

Keywords: `education`, `filters`, `students`, `filter`, `map`

```js
const datos = tables["students"];
return datos
  .filter((fila) => fila.has_scholarship)
  .map((fila) => ({
    "full_name": `${fila.name} ${fila.last_name}`,
    "email": fila.email,
    "campus": fila.id_campus,
  }));
```

{{script:Scholarship students and their contact}}

#### Student ages

Calculates the age on 1 September 2025 from the birth date and sorts from oldest to youngest.

Keywords: `education`, `dates`, `students`, `map`, `sort`

```js
const datos = tables["students"];
const reference = new Date("2025-09-01");
return datos
  .map((fila) => {
    const birth = new Date(fila.birth_date);
    let age = reference.getFullYear() - birth.getFullYear();
    const m = reference.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && reference.getDate() < birth.getDate())) {
      age -= 1;
    }
    return {
      "full_name": `${fila.name} ${fila.last_name}`,
      "birth_date": fila.birth_date,
      "age": age,
    };
  })
  .sort((a, b) => b["age"] - a["age"]);
```

{{script:Student ages}}

#### Ten oldest students

Sorts by birth date and returns the first ten rows with their rank.

Keywords: `education`, `filters`, `students`, `map`, `sort`, `slice`

```js
const datos = tables["students"];
return datos
  .slice()
  .sort((a, b) => String(a.birth_date).localeCompare(String(b.birth_date)))
  .slice(0, 10)
  .map((fila, index) => ({
    "rank": index + 1,
    "full_name": `${fila.name} ${fila.last_name}`,
    "birth_date": fila.birth_date,
  }));
```

{{script:Ten oldest students}}

#### Students per campus

Crosses students with the campuses table to count how many there are in each one.

Keywords: `education`, `aggregates`, `students`, `campuses`, `map`, `reduce`, `sort`, `objects`

```js
const datos = tables["students"];
const campuses = new Map(tables["campuses"].map((c) => [c.id_campus, c.name]));
const counts = datos.reduce((acc, fila) => {
  const name = campuses.get(fila.id_campus) || "—";
  acc[name] = (acc[name] || 0) + 1;
  return acc;
}, {});
return Object.entries(counts)
  .map(([name, count]) => ({ "campus": name, "students": count }))
  .sort((a, b) => b["students"] - a["students"]);
```

{{script:Students per campus}}

#### Incomplete contacts

Lists the students who are missing their e-mail, their phone or both.

Keywords: `education`, `filters`, `students`, `filter`, `map`

```js
const datos = tables["students"];
return datos
  .filter((fila) => !fila.email || !fila.phone)
  .map((fila) => {
    const missing = [];
    if (!fila.email) missing.push("email");
    if (!fila.phone) missing.push("phone");
    return {
      "full_name": `${fila.name} ${fila.last_name}`,
      "email": fila.email,
      "phone": fila.phone,
      "missing": missing.join(", "),
    };
  });
```

{{script:Incomplete contacts}}

#### Scholarships by degree

Groups by degree code and calculates the total students, scholarship holders and percentage.

Keywords: `education`, `aggregates`, `students`, `map`, `reduce`, `sort`, `math`

```js
const datos = tables["students"];
const groups = datos.reduce((acc, fila) => {
  const key = fila.degree_code;
  acc[key] = acc[key] || { total: 0, scholarship: 0 };
  acc[key].total += 1;
  if (fila.has_scholarship) acc[key].scholarship += 1;
  return acc;
}, {});
return Object.entries(groups)
  .map(([degree, g]) => ({
    "degree": degree,
    "students": g.total,
    "scholarships": g.scholarship,
    "percentage": Math.round((g.scholarship / g.total) * 1000) / 10,
  }))
  .sort((a, b) => a["degree"].localeCompare(b["degree"]));
```

{{script:Scholarships by degree}}

#### Grades by status

Ignores null grades and calculates how many there are, their average, minimum and maximum per status.

Keywords: `education`, `aggregates`, `enrollments`, `filter`, `map`, `reduce`, `math`

```js
const datos = tables["enrollments"];
const groups = datos
  .filter((fila) => fila.grade !== null && fila.grade !== undefined)
  .reduce((acc, fila) => {
    const key = fila.status;
    acc[key] = acc[key] || { count: 0, sum: 0, min: Infinity, max: -Infinity };
    const g = acc[key];
    g.count += 1;
    g.sum += fila.grade;
    g.min = Math.min(g.min, fila.grade);
    g.max = Math.max(g.max, fila.grade);
    return acc;
  }, {});
return Object.entries(groups).map(([status, g]) => ({
  "status": status,
  "count": g.count,
  "average": Math.round((g.sum / g.count) * 100) / 100,
  "min": g.min,
  "max": g.max,
}));
```

{{script:Grades by status}}

#### Pass rate by academic year

Counts enrollments, passed ones and the average grade of the graded ones in each academic year.

Keywords: `education`, `aggregates`, `enrollments`, `map`, `reduce`, `math`, `objects`

```js
const datos = tables["enrollments"];
const groups = datos.reduce((acc, fila) => {
  const key = fila.academic_year;
  acc[key] = acc[key] || { total: 0, passed: 0, graded: 0, sum: 0 };
  const g = acc[key];
  g.total += 1;
  if (fila.status === "passed") g.passed += 1;
  if (fila.grade !== null && fila.grade !== undefined) {
    g.graded += 1;
    g.sum += fila.grade;
  }
  return acc;
}, {});
return Object.entries(groups).map(([year, g]) => ({
  "year": year,
  "count": g.total,
  "passed": g.passed,
  "percentage": Math.round((g.passed / g.total) * 1000) / 10,
  "average": g.graded ? Math.round((g.sum / g.graded) * 100) / 100 : null,
}));
```

{{script:Pass rate by academic year}}

#### Statuses by year (pivot)

Turns the statuses into columns: active, passed and cancelled per academic year.

Keywords: `education`, `aggregates`, `enrollments`, `map`, `reduce`, `sort`, `objects`

```js
const datos = tables["enrollments"];
const groups = datos.reduce((acc, fila) => {
  const year = fila.academic_year;
  const status = fila.status;
  acc[year] = acc[year] || { year, active: 0, passed: 0, cancelled: 0 };
  if (status === "active") acc[year].active += 1;
  else if (status === "passed") acc[year].passed += 1;
  else if (status === "cancelled") acc[year].cancelled += 1;
  return acc;
}, {});
return Object.values(groups)
  .map((g) => ({
    "year": g.year,
    "active": g.active,
    "passed": g.passed,
    "cancelled": g.cancelled,
  }))
  .sort((a, b) => String(a["year"]).localeCompare(String(b["year"])));
```

{{script:Statuses by year (pivot)}}

#### Grade distribution

Sorts the grades into four ranges and calculates how many there are and their percentage.

Keywords: `education`, `aggregates`, `enrollments`, `map`, `reduce`, `foreach`, `math`

```js
const datos = tables["enrollments"];
const buckets = { "0-4.9": 0, "5-6.9": 0, "7-8.9": 0, "9-10": 0 };
datos.forEach((fila) => {
  const g = fila.grade;
  if (g === null || g === undefined) return;
  if (g < 5) buckets["0-4.9"] += 1;
  else if (g < 7) buckets["5-6.9"] += 1;
  else if (g < 9) buckets["7-8.9"] += 1;
  else buckets["9-10"] += 1;
});
const total = Object.values(buckets).reduce((a, b) => a + b, 0);
return Object.entries(buckets).map(([range, count]) => ({
  "range": range,
  "count": count,
  "percentage": total ? Math.round((count / total) * 1000) / 10 : 0,
}));
```

{{script:Grade distribution}}

#### Subjects by year

Counts subjects, credits and average classroom hours per year.

Keywords: `education`, `aggregates`, `subjects`, `map`, `reduce`, `sort`, `math`

```js
const datos = tables["subjects"];
const groups = datos.reduce((acc, fila) => {
  const key = fila.year;
  acc[key] = acc[key] || { count: 0, credits: 0, hours: 0 };
  acc[key].count += 1;
  acc[key].credits += fila.credits;
  acc[key].hours += fila.classroom_hours;
  return acc;
}, {});
return Object.entries(groups)
  .map(([year, g]) => ({
    "year": Number(year),
    "count": g.count,
    "credits": g.credits,
    "average_hours": Math.round((g.hours / g.count) * 10) / 10,
  }))
  .sort((a, b) => a["year"] - b["year"]);
```

{{script:Subjects by year}}

#### Teachers by category

Groups by category and calculates how many there are, the average hours and how many research.

Keywords: `education`, `aggregates`, `teachers`, `map`, `reduce`, `sort`, `math`

```js
const datos = tables["teachers"];
const groups = datos.reduce((acc, fila) => {
  const key = fila.category;
  acc[key] = acc[key] || { count: 0, hours: 0, researchers: 0 };
  acc[key].count += 1;
  acc[key].hours += fila.weekly_hours;
  if (fila.is_researcher) acc[key].researchers += 1;
  return acc;
}, {});
return Object.entries(groups)
  .map(([category, g]) => ({
    "category": category,
    "count": g.count,
    "average_hours": Math.round((g.hours / g.count) * 10) / 10,
    "researchers": g.researchers,
  }))
  .sort((a, b) => b["count"] - a["count"]);
```

{{script:Teachers by category}}

#### Teachers without an office or e-mail

Lists the teachers who are missing their office, their e-mail or both.

Keywords: `education`, `filters`, `teachers`, `filter`, `map`

```js
const datos = tables["teachers"];
return datos
  .filter((fila) => !fila.email || !fila.office)
  .map((fila) => {
    const missing = [];
    if (!fila.email) missing.push("email");
    if (!fila.office) missing.push("office");
    return {
      "teacher": `${fila.name} ${fila.last_name}`,
      "category": fila.category,
      "email": fila.email,
      "office": fila.office,
      "missing": missing.join(", "),
    };
  });
```

{{script:Teachers without an office or e-mail}}

#### Campus summary

Calculates the share of each campus capacity over the total and sorts by capacity.

Keywords: `education`, `aggregates`, `campuses`, `map`, `reduce`, `sort`, `math`

```js
const datos = tables["campuses"];
const total = datos.reduce((sum, fila) => sum + fila.max_capacity, 0);
return datos
  .map((fila) => ({
    "campus": fila.name,
    "city": fila.city,
    "capacity": fila.max_capacity,
    "percentage": Math.round((fila.max_capacity / total) * 1000) / 10,
  }))
  .sort((a, b) => b["capacity"] - a["capacity"]);
```

{{script:Campus summary}}

#### Credit-weighted average

Weights the grade of each enrollment by the credits of its subject and returns one row.

Keywords: `education`, `aggregates`, `enrollments`, `subjects`, `map`, `foreach`, `math`

```js
const datos = tables["enrollments"];
const subjects = new Map(tables["subjects"].map((s) => [s.id_subject, s.credits]));
let sum = 0;
let credits = 0;
datos.forEach((fila) => {
  if (fila.grade === null || fila.grade === undefined) return;
  const c = subjects.get(fila.id_subject) || 0;
  sum += fila.grade * c;
  credits += c;
});
return [{
  "average": credits ? Math.round((sum / credits) * 100) / 100 : null,
  "credits": credits,
}];
```

{{script:Credit-weighted average}}

#### JavaScript · Enrollment timeline

Enrollments per month with Date, status columns and a running total.

Keywords: `education`, `dates`, `enrollments`, `map`, `sort`, `foreach`

```js
const groups = new Map();
tables["enrollments"].forEach((row) => {
  const date = new Date(row.enrollment_date);
  const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const group = groups.get(month) || { month, total: 0, active: 0, passed: 0, cancelled: 0 };
  group.total += 1;
  if (group[row.status] !== undefined) group[row.status] += 1;
  groups.set(month, group);
});
let cumulative = 0;
return [...groups.values()]
  .sort((a, b) => a.month.localeCompare(b.month))
  .map((group) => {
    cumulative += group.total;
    return {
      "month": group.month,
      "enrollments": group.total,
      "active": group.active,
      "passed": group.passed,
      "cancelled": group.cancelled,
      "cumulative": cumulative,
    };
  });
```

{{script:JavaScript · Enrollment timeline}}

#### JavaScript · Subject popularity pivot

One row per subject with status counts, a pass rate and a top-five mark from query C13.

Keywords: `education`, `aggregates`, `subjects`, `enrollments`, `map`, `sort`, `foreach`, `math`

```js
const subjects = new Map(tables["subjects"].map((s) => [s.id_subject, s]));
const top = new Set(queries["C13 · Subjects with more enrollments (ORDER BY of an aggregate)"]().map((row) => row.subject));
const groups = new Map();
tables["enrollments"].forEach((row) => {
  const subject = subjects.get(row.id_subject);
  if (!subject) return;
  const group = groups.get(row.id_subject) || { subject, total: 0, passed: 0, active: 0, cancelled: 0 };
  group.total += 1;
  if (group[row.status] !== undefined) group[row.status] += 1;
  groups.set(row.id_subject, group);
});
return [...groups.values()]
  .map((group) => ({
    "subject": group.subject.name,
    "degree": group.subject.degree_code,
    "enrollments": group.total,
    "passed": group.passed,
    "active": group.active,
    "cancelled": group.cancelled,
    "pass_percent": group.total ? Math.round((group.passed / group.total) * 1000) / 10 : 0,
    "top_five": top.has(group.subject.name) ? "yes" : "no",
  }))
  .sort((a, b) => b["enrollments"] - a["enrollments"] || a["subject"].localeCompare(b["subject"]));
```

{{script:JavaScript · Subject popularity pivot}}

### B · Joins

#### Subject ranking by average grade

Groups graded enrollments by subject, crosses their name and sorts by average.

Keywords: `education`, `joins`, `enrollments`, `subjects`, `map`, `reduce`, `sort`, `math`

```js
const datos = tables["enrollments"];
const subjects = new Map(tables["subjects"].map((s) => [s.id_subject, s.name]));
const groups = datos.reduce((acc, fila) => {
  if (fila.grade === null || fila.grade === undefined) return acc;
  const key = fila.id_subject;
  acc[key] = acc[key] || { sum: 0, count: 0 };
  acc[key].sum += fila.grade;
  acc[key].count += 1;
  return acc;
}, {});
return Object.entries(groups)
  .map(([id, g]) => ({
    "subject": subjects.get(Number(id)) || `#${id}`,
    "count": g.count,
    "average": Math.round((g.sum / g.count) * 100) / 100,
  }))
  .sort((a, b) => b["average"] - a["average"])
  .map((row, index) => ({ "rank": index + 1, ...row }));
```

{{script:Subject ranking by average grade}}

#### Enrollment summary per student

Groups by student, lists their subjects and calculates their average grade.

Keywords: `education`, `joins`, `enrollments`, `students`, `subjects`, `map`, `reduce`, `sort`, `math`

```js
const datos = tables["enrollments"];
const students = new Map(tables["students"].map((s) => [s.id_student, `${s.name} ${s.last_name}`]));
const subjects = new Map(tables["subjects"].map((s) => [s.id_subject, s.name]));
const groups = datos.reduce((acc, fila) => {
  const id = fila.id_student;
  acc[id] = acc[id] || { subjects: new Set(), grades: [] };
  acc[id].subjects.add(subjects.get(fila.id_subject) || `#${fila.id_subject}`);
  if (fila.grade !== null && fila.grade !== undefined) acc[id].grades.push(fila.grade);
  return acc;
}, {});
return Object.entries(groups)
  .map(([id, g]) => ({
    "student": students.get(Number(id)) || `#${id}`,
    "subjects": g.subjects.size,
    "average": g.grades.length ? Math.round((g.grades.reduce((a, b) => a + b, 0) / g.grades.length) * 100) / 100 : null,
    "list": Array.from(g.subjects).join(" · "),
  }))
  .sort((a, b) => b["subjects"] - a["subjects"]);
```

{{script:Enrollment summary per student}}

#### Classroom capacity by building

Adds up the capacity of the classrooms of each building and crosses its name.

Keywords: `education`, `joins`, `classrooms`, `buildings`, `map`, `reduce`, `sort`, `math`

```js
const datos = tables["classrooms"];
const buildings = new Map(tables["buildings"].map((b) => [b.id_building, b.name]));
const groups = datos.reduce((acc, fila) => {
  const key = fila.id_building;
  acc[key] = acc[key] || { count: 0, capacity: 0 };
  acc[key].count += 1;
  acc[key].capacity += fila.capacity;
  return acc;
}, {});
return Object.entries(groups)
  .map(([id, g]) => ({
    "building": buildings.get(Number(id)) || `#${id}`,
    "classrooms": g.count,
    "capacity": g.capacity,
    "average": Math.round((g.capacity / g.count) * 10) / 10,
  }))
  .sort((a, b) => b["capacity"] - a["capacity"]);
```

{{script:Classroom capacity by building}}

#### Orphan enrollments

Finds enrollments whose student or subject no longer exists in the tables.

Keywords: `education`, `joins`, `enrollments`, `students`, `subjects`, `filter`, `map`

```js
const datos = tables["enrollments"];
const studentIds = new Set(tables["students"].map((s) => s.id_student));
const subjectIds = new Set(tables["subjects"].map((s) => s.id_subject));
return datos
  .filter((fila) => !studentIds.has(fila.id_student) || !subjectIds.has(fila.id_subject))
  .map((fila) => ({
    "enrollment": fila.id_enrollment,
    "student": fila.id_student,
    "subject": fila.id_subject,
    "missing": !studentIds.has(fila.id_student) ? "student" : "subject",
  }));
```

{{script:Orphan enrollments}}

#### JavaScript · Campus capacity ratio

The students-per-campus query crossed with the campus capacity table.

Keywords: `education`, `joins`, `campuses`, `map`, `reduce`, `math`

```js
const counts = queries["H01 · Students per campus, read from the script"]();
const campuses = new Map(tables["campuses"].map((c) => [c.name, c]));
let cumulative = 0;
const total = counts.reduce((sum, row) => sum + row.students, 0);
return counts.map((row) => {
  const campus = campuses.get(row.campus);
  const capacity = campus ? campus.max_capacity : 0;
  const ratio = capacity ? Math.round((row.students / capacity) * 1000) / 10 : null;
  cumulative += row.students;
  return {
    "campus": row.campus,
    "students": row.students,
    "capacity": capacity,
    "fill_percent": ratio,
    "share_percent": total ? Math.round((row.students / total) * 1000) / 10 : 0,
    "cumulative": cumulative,
    "status": ratio === null ? "no capacity" : ratio >= 75 ? "full" : ratio >= 50 ? "busy" : "room left",
  };
});
```

{{script:JavaScript · Campus capacity ratio}}

#### JavaScript · Data quality checklist

Runs five integrity queries and turns their row counts into a checklist.

Keywords: `education`, `joins`, `map`

```js
const checks = [
  ["Enrollments without a student", "D01 · Enrollments with no student (integrity of the 1:M)"],
  ["Enrollments without a subject", "D02 · Enrollments with no subject (integrity of the other 1:M)"],
  ["Subjects without a degree", "D03 · Subjects with no degree (integrity of the text code)"],
  ["Subjects without a teacher", "D04 · Subjects with no teacher"],
  ["Repeated student/subject pairs", "D08 · Repeated enrollments of the same student/subject pair"],
];
return checks.map(([label, query]) => {
  const rows = queries[query]();
  return {
    "check": label,
    "issues": rows.length,
    "status": rows.length === 0 ? "ok" : "review",
    "query": query,
  };
});
```

{{script:JavaScript · Data quality checklist}}

### Queries and analysis

#### Relations and sets

##### C · Related queries

###### Use a saved query

Calls query A19 (students with three or more enrollments) and shows its result.

Keywords: `education`, `reports`, `map`

```js
const rows = queries["A19 · Students with three or more enrollments"]();
return rows.map((row) => ({
  "student": row.id_student,
  "enrollments": row.enrollments,
}));
```

{{script:Use a saved query}}

###### Report with forEach and resultado

Builds a report per status with forEach, adds a TOTAL row and stores it in resultado.

Keywords: `education`, `reports`, `enrollments`, `map`, `foreach`, `math`, `objects`

```js
const datos = tables["enrollments"];
const groups = {};
datos.forEach((fila) => {
  const key = fila.status;
  groups[key] = groups[key] || { count: 0, sum: 0 };
  groups[key].count += 1;
  if (fila.grade !== null && fila.grade !== undefined) groups[key].sum += fila.grade;
});
const rows = Object.entries(groups).map(([status, g]) => ({
  "status": status,
  "count": g.count,
  "average": g.count ? Math.round((g.sum / g.count) * 100) / 100 : null,
}));
rows.push({
  "status": "TOTAL",
  "count": datos.length,
  "average": null,
});
resultado = rows;
```

{{script:Report with forEach and resultado}}

###### JavaScript · Student directory with Intl

Directory sorted with Intl.Collator, with initials, e-mail parts and campus.

Keywords: `education`, `javascript`, `students`, `campuses`, `map`, `sort`, `slice`, `intl`

```js
const students = tables["students"];
const campuses = new Map(tables["campuses"].map((c) => [c.id_campus, c.name]));
const collator = new Intl.Collator("en", { sensitivity: "base" });
return students
  .map((fila) => {
    const email = fila.email ? String(fila.email) : "";
    const at = email.indexOf("@");
    return {
      "student": `${fila.last_name}, ${fila.name}`,
      "initials": `${fila.name.charAt(0)}${fila.last_name.charAt(0)}`.toUpperCase(),
      "campus": campuses.get(fila.id_campus) || "—",
      "email_user": at > 0 ? email.slice(0, at) : null,
      "email_domain": at > 0 ? email.slice(at + 1) : null,
      "scholarship": fila.has_scholarship ? "yes" : "no",
    };
  })
  .sort((a, b) => collator.compare(a["student"], b["student"]));
```

{{script:JavaScript · Student directory with Intl}}

###### JavaScript · Degree scorecard

Degree totals from the tables joined to the per-subject averages of query A31.

Keywords: `education`, `javascript`, `degrees`, `subjects`, `map`, `sort`, `foreach`, `math`

```js
const degrees = tables["degrees"];
const subjectsById = new Map(tables["subjects"].map((s) => [s.id_subject, s]));
const averages = queries["A31 · Average grade per subject (HAVING and ORDER BY by alias)"]();
const groups = new Map(degrees.map((d) => [d.code, { degree: d, subjects: 0, graded: 0, weighted: 0 }]));
tables["subjects"].forEach((subject) => {
  const group = groups.get(subject.degree_code);
  if (group) group.subjects += 1;
});
averages.forEach((row) => {
  const subject = subjectsById.get(row.id_subject);
  const group = subject ? groups.get(subject.degree_code) : null;
  if (!group) return;
  group.graded += row.graded;
  group.weighted += row.average_grade * row.graded;
});
return [...groups.values()]
  .map((group) => ({
    "degree": group.degree.name,
    "level": group.degree.level,
    "subjects": group.subjects,
    "graded_enrollments": group.graded,
    "average_grade": group.graded ? Math.round((group.weighted / group.graded) * 100) / 100 : null,
    "official": group.degree.is_official ? "yes" : "no",
  }))
  .sort((a, b) => (b["average_grade"] || 0) - (a["average_grade"] || 0));
```

{{script:JavaScript · Degree scorecard}}

###### JavaScript · Student leaderboard

Query C03 ranked with competition ranking and enriched with grades and scholarships.

Keywords: `education`, `reports`, `students`, `enrollments`, `map`, `foreach`, `math`

```js
const load = queries["C03 · Load of every student (subjects and credits)"]();
const students = new Map(tables["students"].map((s) => [s.id_student, s]));
const grades = new Map();
tables["enrollments"].forEach((row) => {
  if (row.grade === null || row.grade === undefined) return;
  const group = grades.get(row.id_student) || { sum: 0, count: 0 };
  group.sum += row.grade;
  group.count += 1;
  grades.set(row.id_student, group);
});
let previous = null;
let rank = 0;
return load.map((row, index) => {
  if (row.credits !== previous) {
    rank = index + 1;
    previous = row.credits;
  }
  const grade = grades.get(row.id_student);
  const student = students.get(row.id_student);
  return {
    "rank": rank,
    "student": `${row.last_name}, ${row.name}`,
    "subjects": row.subjects,
    "credits": row.credits,
    "average_grade": grade ? Math.round((grade.sum / grade.count) * 100) / 100 : null,
    "scholarship": student && student.has_scholarship ? "yes" : "no",
  };
});
```

{{script:JavaScript · Student leaderboard}}

###### JavaScript · Teacher workload balance

Weekly hours against the project average, with the subjects each teacher gives.

Keywords: `education`, `reports`, `teachers`, `subjects`, `map`, `reduce`, `sort`, `foreach`

```js
const teachers = tables["teachers"];
const subjectsByTeacher = new Map();
tables["subjects"].forEach((subject) => {
  const list = subjectsByTeacher.get(subject.id_teacher) || [];
  list.push(subject.name);
  subjectsByTeacher.set(subject.id_teacher, list);
});
const average = teachers.length
  ? teachers.reduce((sum, teacher) => sum + teacher.weekly_hours, 0) / teachers.length
  : 0;
return teachers
  .map((teacher) => {
    const subjects = subjectsByTeacher.get(teacher.id_teacher) || [];
    const difference = Math.round((teacher.weekly_hours - average) * 10) / 10;
    return {
      "teacher": `${teacher.last_name}, ${teacher.name}`,
      "category": teacher.category,
      "subjects": subjects.length,
      "weekly_hours": teacher.weekly_hours,
      "average_hours": Math.round(average * 10) / 10,
      "difference": difference,
      "load": difference >= 6 ? "overloaded" : difference <= -6 ? "light" : "balanced",
      "subject_list": subjects.join(" · "),
    };
  })
  .sort((a, b) => b["difference"] - a["difference"] || a["teacher"].localeCompare(b["teacher"]));
```

{{script:JavaScript · Teacher workload balance}}

##### F · Subqueries

##### G · Set operations

#### Calculations and expressions

##### J · PIVOT

##### K · CASE and IF

##### L · Functions in SELECT and PIVOT

### M · Aliases

### Integrity and views

#### Checks

##### D · Integrity

#### Reuse

##### E · Views

### H · Scripts as tables

#### Sibyl · Scholarship students by campus (script)

Filters scholarship students, groups them with group and joins the result with the campuses.

Keywords: `education`, `scripts`, `sibyl`, `filter`, `group`, `join`

```js
return sibyl(tables["students"])
  .filter((student) => student.has_scholarship)
  .group(
    (student) => ({ id_campus: student.id_campus }),
    { scholars: (rows) => sibyl.count(rows) },
  )
  .joinBy(tables["campuses"], (row) => row.id_campus, (campus) => campus.id_campus)
  .project({ campus: (row) => row.name, scholars: (row) => row.scholars })
  .orderBy([(row) => row.scholars, "desc"], [(row) => row.campus, "asc"])
  .toArray();
```

{{script:Sibyl · Scholarship students by campus (script)}}

#### Sibyl · Average grade by subject (script)

Joins enrollments and subjects, groups by subject and computes the average with avg.

Keywords: `education`, `scripts`, `sibyl`, `join`, `group`, `avg`

```js
return sibyl(tables["enrollments"])
  .filter((enrollment) => enrollment.status !== "cancelled" && enrollment.grade !== null)
  .joinBy(tables["subjects"], (enrollment) => enrollment.id_subject, (subject) => subject.id_subject)
  .group(
    (row) => ({ subject: row.name, year: row.year }),
    {
      enrollments: (rows) => sibyl.count(rows),
      average: (rows) => Math.round(sibyl.avg(rows, (row) => row.grade) * 100) / 100,
    },
  )
  .orderBy([(row) => row.average, "desc"], [(row) => row.subject, "asc"])
  .take(10)
  .toArray();
```

{{script:Sibyl · Average grade by subject (script)}}

#### Sibyl · Enrollments by year and status (script)

Turns the statuses into columns with pivot and counts the enrollments of every year.

Keywords: `education`, `scripts`, `sibyl`, `pivot`, `count`

```js
return sibyl(tables["enrollments"])
  .pivot(
    (enrollment) => ({ academic_year: enrollment.academic_year }),
    (enrollment) => enrollment.status,
    (enrollment) => 1,
    "count",
  )
  .orderBy([(row) => row.academic_year, "asc"])
  .toArray();
```

{{script:Sibyl · Enrollments by year and status (script)}}


#### Sibyl · Rows and sequences tour

Tours filter, map, pluck, flatMap, takeWhile, distinct, chunk, flatten, tap, debug and the rest of the row and sequence steps.

Keywords: `sibyl`, `tour`, `rows`, `sequences`, `filter`, `map`, `flatMap`, `tap`, `debug`

```js
const datos = tables["subjects"];
const nombre = (row) => row["name"];
const numero = (row) => row["credits"];
const bandera = (row) => row["is_compulsory"];
const categoria = (row) => row["id_teacher"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);

add("filter", sibyl(datos).filter((row) => bandera(row)).count());
add("map", texto(sibyl(datos).map((row) => nombre(row) + ":" + numero(row)).take(3).toArray()));
add("pluck", texto(sibyl(datos).pluck((row) => row["name"]).take(3).toArray()));
add("flatMap", texto(sibyl(datos).flatMap((row) => [nombre(row), categoria(row)]).take(4).toArray()));
add("unnest", texto(sibyl(datos).unnest((row) => [nombre(row)]).take(2).toArray()));
add("explode", texto(sibyl(datos).explode((row) => [nombre(row)]).take(2).toArray()));

const ordenados = sibyl(datos).sortBy(numero).toArray();
const mitad = ordenados[Math.floor(ordenados.length / 2)]["credits"];
add("takeWhile", sibyl(ordenados).takeWhile((row) => numero(row) <= mitad).count());
add("skipWhile", sibyl(ordenados).skipWhile((row) => numero(row) <= mitad).count());

add("distinct", sibyl(datos).distinct(categoria).count());
add("uniq", sibyl(datos).uniq(categoria).count());
add("unique", sibyl(datos).unique(categoria).count());
add("uniqWith", sibyl(datos).uniqWith((a, b) => categoria(a) === categoria(b)).count());
add("compact", texto(sibyl([0, 1, false, "", null, "x", 2]).compact().toArray()));
add("reject", sibyl(datos).reject((row) => bandera(row)).count());

add("tail", sibyl(datos).tail().count());
add("reverse", texto(sibyl(datos).reverse().take(2).pluck((row) => row["name"]).toArray()));
add("slice", texto(sibyl(datos).slice(1, 4).pluck((row) => row["name"]).toArray()));
add("chunk", texto(sibyl(datos).take(5).chunk(2).toArray().map((group) => group.length)));
add("batch", texto(sibyl(datos).take(5).batch(3).toArray().map((group) => group.length)));
add("flatten", texto(sibyl([[1, 2], [3], [4]]).flatten().toArray()));
add("flattenDeep", texto(sibyl([[1, [2]], [[3]]]).flattenDeep().toArray()));
add("fill", texto(sibyl(["a", "b", "c"]).fill("x", 1, 2).toArray()));

const vistos = [];
sibyl(datos).tap((row) => vistos.push(nombre(row))).take(2).toArray();
add("tap", vistos.length);
const dobles = [];
sibyl(datos).peek((row) => dobles.push(numero(row) * 2)).take(2).toArray();
add("peek", texto(dobles));
const logs = [];
sibyl(datos).debug("fila", (...args) => logs.push(args)).take(2).toArray();
add("debug", logs.length);
return out;
```

{{script:Sibyl · Rows and sequences tour}}

#### Sibyl · Sets, windows, columns and nulls tour

Tours union, intersect, without, take/skip, rename, pick, omit, derive, dropNulls, fillNull and the rest of the set and column steps.

Keywords: `sibyl`, `tour`, `sets`, `columns`, `nulls`, `union`, `rename`, `fillNull`

```js
const datos = tables["subjects"];
const id = (row) => row["id_subject"];
const nombre = (row) => row["name"];
const numero = (row) => row["credits"];
const nulo = (row) => row["language"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);

const primeros = sibyl(datos).take(4).toArray();
const segundos = sibyl(datos).skip(2).take(4).toArray();
const subset = sibyl(datos).take(3).toArray();
add("union", sibyl(primeros).union(segundos).count());
add("concat", sibyl(primeros).concat(segundos).count());
add("unionBy", sibyl(primeros).unionBy(id, segundos).count());
add("intersect", sibyl(datos).intersect(subset, id).count());
add("except", sibyl(datos).except(subset, id).count());
add("difference", sibyl(datos).difference(subset, id).count());
const ids = sibyl(datos).take(3).pluck(id).toArray();
add("without", sibyl(ids).without(ids[0], ids[1]).count());
add("pull", sibyl(ids).pull(ids[0]).count());

add("dropRight", sibyl(datos).dropRight(2).count());
add("initial", sibyl(datos).initial(2).count());
add("takeRight", sibyl(datos).takeRight(2).count());
add("take", sibyl(datos).take(3).count());
add("skip", sibyl(datos).skip(3).count());
add("drop", sibyl(datos).drop(3).count());

add("rename", texto(Object.keys(sibyl(datos).rename({ "name": "nombre_visible", "credits": "valor" }).first())));
add("rename(fn)", texto(Object.keys(sibyl(datos).rename((key) => "x_" + key).first()).slice(0, 2)));
add("pick", texto(Object.keys(sibyl(datos).pick("id_subject", "name").first())));
add("pick(object)", texto(Object.keys(Sibyl.pick(sibyl(datos).first(), "id_subject", "name"))));
add("omit", texto(Object.keys(sibyl(datos).omit("language").first())));
add("omit(object)", texto(Object.keys(Sibyl.omit(sibyl(datos).first(), "language"))));
add("pickBy", texto(Object.keys(sibyl(datos).pickBy((value) => value != null).first())));
add("pickBy(object)", texto(Object.keys(Sibyl.pickBy(sibyl(datos).first(), (value) => value != null))));
add("derive", texto(Object.keys(sibyl(datos).derive({ doble: (row) => numero(row) * 2 }).first())));
add("project", texto(Object.keys(sibyl(datos).project({ id: id, nombre: nombre }).first())));
add("select", texto(Object.keys(sibyl(datos).select({ id: id }).first())));

add("dropNulls", sibyl(datos).dropNulls(nulo).count());
add("fillNull(map)", sibyl(datos).fillNull({ "language": "sin dato" }).filter((row) => nulo(row) === "sin dato").count());
add("fillNull(value)", texto(sibyl([null, "x", null]).fillNull("v").toArray()));
return out;
```

{{script:Sibyl · Sets, windows, columns and nulls tour}}

#### Sibyl · Grouping, aggregates, ordering and PIVOT tour

Tours group, groupBy, every aggregate, sort, orderBy and pivot with an aggregate name or a function.

Keywords: `sibyl`, `tour`, `aggregates`, `group`, `orderBy`, `pivot`

```js
const datos = tables["subjects"];
const lineas = tables["teachers"];
const nombre = (row) => row["name"];
const numero = (row) => row["credits"];
const bandera = (row) => row["is_compulsory"];
const categoria = (row) => row["id_teacher"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);

const agrupado = sibyl(datos).group(
  (row) => ({ categoria: categoria(row) }),
  {
    filas: (rows) => Sibyl.count(rows),
    suma: (rows) => Sibyl.sum(rows, numero),
    media: (rows) => Math.round(Sibyl.avg(rows, numero) * 100) / 100,
    minimo: (rows) => Sibyl.min(rows, numero),
    maximo: (rows) => Sibyl.max(rows, numero),
    distintos: (rows) => Sibyl.countDistinct(rows, nombre),
    mediana: (rows) => Sibyl.median(rows, numero),
    p90: (rows) => Math.round(Sibyl.percentile(rows, 90, numero) * 100) / 100,
    desviacion: (rows) => Math.round(Sibyl.stddev(rows, numero) * 100) / 100,
    primero: (rows) => Sibyl.first(rows, numero),
    ultimo: (rows) => Sibyl.last(rows, numero),
    coleccion: (rows) => Sibyl.collect(rows, numero).length,
    cadena: (rows) => Sibyl.stringAgg(rows, nombre, " · "),
  },
).toArray();
add("group", agrupado.length);
add("group.keys", texto(Object.keys(agrupado[0])));
add("group.suma", agrupado[0].suma);
add("group.media", agrupado[0].media);
add("group.minimo", agrupado[0].minimo);
add("group.maximo", agrupado[0].maximo);
add("group.distintos", agrupado[0].distintos);
add("group.mediana", agrupado[0].mediana);
add("group.p90", agrupado[0].p90);
add("group.desviacion", agrupado[0].desviacion);
add("group.primero", agrupado[0].primero);
add("group.ultimo", agrupado[0].ultimo);
add("group.coleccion", agrupado[0].coleccion);
add("group.cadena", agrupado[0].cadena.slice(0, 40));

add("groupBy", texto(sibyl(datos).groupBy(categoria).toArray().map((group) => group.values.length)));
add("aggregate", sibyl(datos).aggregate((row) => ({ categoria: categoria(row) }), { filas: Sibyl.count }).count());

const porNumero = sibyl(datos).sort((a, b) => numero(a) - numero(b) || (nombre(a) < nombre(b) ? -1 : 1)).take(3).pluck(nombre).toArray();
add("sort", texto(porNumero));
add("sortBy", texto(sibyl(datos).sortBy(numero, "desc").take(3).pluck(nombre).toArray()));
add("orderBy", texto(sibyl(datos).orderBy([categoria, "asc"], [numero, "desc"]).take(3).pluck(nombre).toArray()));

const pivot = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_teacher"]).pivot(
  (row) => ({ linea: row["name"] }),
  (row) => String(bandera(row)),
  numero,
  "avg",
).toArray();
add("pivot(avg)", pivot.length + " filas; " + Object.keys(pivot[0]).join(" · "));

const nombres = ["sum", "count", "avg", "min", "max", "countDistinct", "median", "stddev", "first", "last", "collect", "stringAgg"];
nombres.forEach((agg) => {
  const rows = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_teacher"]).pivot(
    (row) => ({ linea: row["name"] }),
    (row) => String(bandera(row)),
    numero,
    agg,
  ).toArray();
  add("pivot(" + agg + ")", rows.length + " filas");
});

const pivotFn = sibyl(datos).joinBy(lineas, categoria, (row) => row["id_teacher"]).pivot(
  (row) => ({ linea: row["name"] }),
  (row) => String(bandera(row)),
  numero,
  (rows) => Math.round(Sibyl.sum(rows, numero) * 100) / 100,
).toArray();
add("pivot(fn)", pivotFn.length + " filas");
return out;
```

{{script:Sibyl · Grouping, aggregates, ordering and PIVOT tour}}

#### Sibyl · Joins, terminals and utilities tour

Tours join with every kind, joinBy, crossJoin, tee, the terminals, pipe/apply/use, debug, the value utilities and the documented errors.

Keywords: `sibyl`, `tour`, `join`, `tee`, `terminals`, `utilities`, `debug`

```js
const datos = tables["subjects"];
const lineas = tables["teachers"];
const id = (row) => row["id_subject"];
const nombre = (row) => row["name"];
const numero = (row) => row["credits"];
const bandera = (row) => row["is_compulsory"];
const categoria = (row) => row["id_teacher"];
const out = [];
const add = (operacion, resultado) => out.push({ operacion: operacion, resultado: resultado });
const texto = (value) => Array.isArray(value) ? value.join(" · ") : String(value);
const errorTipo = (fn) => { try { fn(); return false; } catch (error) { return error instanceof TypeError; } };

const izquierda = sibyl(datos).take(10).toArray();
const derecha = sibyl(lineas).take(3).toArray();
const tipos = ["inner", "left", "right", "full", "semi", "anti"];
tipos.forEach((kind) => {
  add("join(" + kind + ")", sibyl(izquierda).join(derecha, (a, b) => categoria(a) === b["id_teacher"], kind).count());
});
add("join(cross)", sibyl(izquierda).join(derecha, null, "cross").count());
add("join(object)", sibyl(izquierda).join(derecha, { left: categoria, right: (row) => row["id_teacher"] }, "inner").count());
add("joinBy", sibyl(izquierda).joinBy(derecha, categoria, (row) => row["id_teacher"], "inner").count());
add("crossJoin", sibyl(izquierda).crossJoin(derecha).count());

const [sumas, cuentas] = sibyl(datos).tee(2);
add("tee", Math.round(sumas.reduce((acc, row) => acc + numero(row), 0) * 100) / 100 + " · " + cuentas.count());

add("toArray", sibyl(datos).take(2).toArray().length);
add("first", sibyl(datos).first()["id_subject"]);
add("head", sibyl(datos).head()["id_subject"]);
add("last", sibyl(datos).last()["id_subject"]);
add("count", sibyl(datos).count());
add("find", sibyl(datos).find((row) => bandera(row))["id_subject"]);
add("findIndex", sibyl(datos).findIndex((row) => bandera(row)));
add("indexOf", sibyl(datos).indexOf(datos[0]["id_subject"], id));
add("lastIndexOf", sibyl(datos).lastIndexOf(datos[datos.length - 1]["id_subject"], id));
add("includes", sibyl(datos).includes(datos[0]["id_subject"], id));
add("every", sibyl(datos).every((row) => row["id_subject"] > 0));
add("some", sibyl(datos).some((row) => bandera(row)));
add("size", sibyl(datos).size());
add("sample", datos.includes(sibyl(datos).sample()));
add("minBy", sibyl(datos).minBy(numero)["id_subject"]);
add("maxBy", sibyl(datos).maxBy(numero)["id_subject"]);
add("keyBy", Object.keys(sibyl(datos).take(3).keyBy(id)).length);
add("toObject", Object.keys(sibyl(datos).take(3).toObject(id, nombre)).length);
add("reduce", sibyl(datos).take(5).reduce((acc, row) => acc + numero(row), 0));
add("reduceRight", sibyl(datos).take(5).reduceRight((acc, row) => acc + numero(row), 0));
let visitados = 0;
sibyl(datos).take(3).forEach(() => { visitados += 1; });
add("forEach", visitados);
let cada = 0;
sibyl(datos).take(3).each(() => { cada += 1; });
add("each", cada);
add("first(aggregate)", Sibyl.first(datos, numero));
add("last(aggregate)", Sibyl.last(datos, numero));
add("count(aggregate)", Sibyl.count(datos));

add("sibyl()", sibyl(datos).count());
add("from()", from(datos).count());
add("Sibyl.from", Sibyl.from(datos).count());
add("sibyl.from", sibyl.from(datos).count());
add("Flow.from", Sibyl.Flow.from(datos).count());
add("new Flow", new Sibyl.Flow(datos).count());

const soloActivos = Sibyl.filter((row) => bandera(row));
const tres = Sibyl.take(3);
add("pipe", Sibyl.pipe(soloActivos, tres)(datos).count());
add("apply", Sibyl.apply(soloActivos, tres)(datos).count());
add("use", sibyl(datos).use(soloActivos).take(3).count());

let taps = 0;
sibyl(datos).tap(() => { taps += 1; }).take(3).toArray();
add("tap", taps);
let peeks = 0;
sibyl(datos).peek(() => { peeks += 1; }).take(3).toArray();
add("peek", peeks);
const logs = [];
sibyl(datos).debug("fila", (...args) => logs.push(args)).take(2).toArray();
add("debug", logs.length);

let visitas = 0;
const perezoso = sibyl(datos).tap(() => { visitas += 1; });
add("lazy antes", visitas);
perezoso.take(1).toArray();
add("lazy despues", visitas);
const fuente = [{ n: 1 }];
const antes = JSON.stringify(fuente);
sibyl(fuente).map((row) => ({ n: row.n + 1 })).toArray();
add("inmutable", JSON.stringify(fuente) === antes);
const infinito = function* () { let i = 0; while (true) { yield { n: i }; i += 1; } };
add("infinito", texto(sibyl(infinito()).take(3).toArray().map((row) => row.n)));
add("Set", sibyl(new Set([1, 2, 3])).count());
add("Map", sibyl(new Map([["a", 1], ["b", 2]])).count());
const reutilizable = sibyl(datos).take(2);
add("reiterable", reutilizable.count() + " · " + reutilizable.count());

add("tipos", [Sibyl.isArray([]), Sibyl.isArrayBuffer(new ArrayBuffer(2)), Sibyl.isDate(new Date()), Sibyl.isFunction(() => {}), Sibyl.isString("x"), Sibyl.isPlainObject({}), Sibyl.isFinite(1), Sibyl.isInteger(1), Sibyl.isNaN(NaN), Sibyl.isNil(null), Sibyl.isNull(null), Sibyl.isUndefined(undefined)].map(String).join(" · "));
add("castArray", Sibyl.castArray(1).length + " · " + Sibyl.castArray([1, 2]).length);
const original = { a: { b: 1 } };
const clon = Sibyl.cloneDeep(original);
clon.a.b = 2;
add("cloneDeep", original.a.b === 1 && clon.a.b === 2);
add("isEmpty", [Sibyl.isEmpty([]), Sibyl.isEmpty({}), Sibyl.isEmpty("")].map(String).join(" · "));
add("gt/gte", Sibyl.gt(2, 1) + " · " + Sibyl.gte(2, 2));
add("coalesce", Sibyl.coalesce(null, undefined, 0));
add("objects", texto([Sibyl.keys({ a: 1 }), Sibyl.values({ a: 1 }), Sibyl.toPairs({ a: 1 }), Sibyl.fromPairs([["a", 1]]), Sibyl.invert({ a: "b" }), Sibyl.mapKeys({ a: 1 }, (value, key) => key.toUpperCase()), Sibyl.assign({ a: 1 }, { b: 2 }), Sibyl.extend({ a: 1 }, { b: 2 }), Sibyl.defaults({ a: undefined }, { a: 1, b: 2 }), Sibyl.has({ a: 1 }, "a")].map((value) => JSON.stringify(value))));
add("strings", texto([Sibyl.capitalize("hola mundo"), Sibyl.lowerFirst("Hola"), Sibyl.upperFirst("hola"), Sibyl.toLower("HOLA"), Sibyl.toUpper("hola"), Sibyl.trim("  x  "), Sibyl.padStart("7", 3, "0"), Sibyl.padEnd("7", 3, "0"), Sibyl.repeat("ab", 2), Sibyl.replace("a-b", "-", "+"), Sibyl.split("a,b", ","), Sibyl.startsWith("hello", "he"), Sibyl.endsWith("hello", "lo")]));
add("numbers", texto([Sibyl.clamp(15, 0, 10), Sibyl.inRange(5, 0, 10), Sibyl.random(1, 1), Sibyl.range(0, 5), Sibyl.times(3, (index) => index * 2)]));
const sumar = (a, b, c) => a + b + c;
const dos = Sibyl.after(2, () => "ok");
dos(); dos();
const debounced = Sibyl.debounce(() => 1, 10);
const throttled = Sibyl.throttle(() => 1, 10);
debounced.cancel();
throttled.cancel();
add("functions", texto([Sibyl.partial(sumar, 1)(2, 3), Sibyl.bind(sumar, null, 1)(2, 3), typeof debounced, typeof throttled]));

add("error filter", errorTipo(() => Sibyl.filter("nombre")));
add("error chunk", errorTipo(() => Sibyl.chunk(0)));
add("error orderBy", errorTipo(() => Sibyl.orderBy([[numero, "up"]])));
add("error join", errorTipo(() => Sibyl.join([], null, "bad")));
add("error pivot", errorTipo(() => Sibyl.pivot((row) => row, (row) => row, (row) => row, "nope")));
add("error fillNull", errorTipo(() => Sibyl.fillNull(() => 0)));
add("error toArray", errorTipo(() => Sibyl.toArray(42)));
return out;
```

{{script:Sibyl · Joins, terminals and utilities tour}}

### I · Parameters

#### P10 · Campuses for the parameter

Script used as the source of a parameter: it returns the id and the name of every campus.

Keywords: `education`, `parameters`, `source`, `script`

```js
return tables["campuses"].map((campus) => ({
  id_campus: campus.id_campus,
  name: campus.name,
}));
```

{{script:P10 · Campuses for the parameter}}

#### P11 · Enrolments with a minimum grade (script with a parameter)

Parameterised script: the minimum grade is chosen in a drop-down from 5 to 10.

Keywords: `education`, `parameters`, `range`, `script`

```js
const minimumGrade = {{ 5..10 | Minimum grade }};
return tables["enrollments"]
  .filter((enrolment) => enrolment.grade !== null && enrolment.grade >= minimumGrade)
  .map((enrolment) => ({
    id_enrollment: enrolment.id_enrollment,
    grade: enrolment.grade,
    status: enrolment.status,
  }));
```

{{script:P11 · Enrolments with a minimum grade (script with a parameter)}}

#### P17 · Enrolments between two grades (script with two parameters)

Script parameterised twice: minimum and maximum grade, each with its own drop-down.

Keywords: `education`, `parameters`, `several`, `script`

```js
const minimumGrade = {{ 5..10 | Minimum grade }};
const maximumGrade = {{ 6..10 | Maximum grade }};
return tables["enrollments"]
  .filter((enrolment) => enrolment.grade !== null && enrolment.grade >= minimumGrade && enrolment.grade <= maximumGrade)
  .map((enrolment) => ({
    id_enrollment: enrolment.id_enrollment,
    grade: enrolment.grade,
    status: enrolment.status,
  }));
```

{{script:P17 · Enrolments between two grades (script with two parameters)}}

# SQL for Beginners: outline

For: college students with no SQL and no programming background. 22 lessons in 7 sections,
10 to 15 minutes each. Every lesson ends with one query exercise, apart from the first.

The same three small datasets come back all through the course, so learners get to know the data:

- **College:** `students (id, name, city, dept, marks)`, later `departments (id, name, block)`.
- **Canteen:** `menu (item, category, price, veg)`.
- **Shop:** `customers (id, name, city)` and `orders (id, customer_id, item, qty, price)`.

The editor starts with an empty database on every Run, so every example begins with its own
`CREATE TABLE` and `INSERT` lines. Lesson 1 explains this. Lesson 3 teaches those lines properly.

## 1. Getting started

| #   | Lesson                 | Teaches                                                                                                        | Exercise                                                                               |
| --- | ---------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | What a database is     | Tables, rows, columns; why every example starts by making its table; `SELECT * FROM`; `;` ends a statement     | none (editor starts with a students table and `SELECT *`)                              |
| 2   | Choosing columns       | `SELECT col1, col2`, column order, `AS` to rename, maths in a column (`price * qty`), joining text with `\|\|` | `sql1-menu-card`: a text line per item (`Samosa - Rs 15`) and the price for two plates |
| 3   | Making your own tables | `CREATE TABLE`, the types `INTEGER`, `TEXT`, `REAL`, `INSERT INTO … VALUES`, many rows at once                 | `sql1-add-students`: insert two given students, then show the whole table              |

## 2. Filtering rows

| #   | Lesson               | Teaches                                                                                       | Exercise                                                                  |
| --- | -------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 4   | WHERE                | Keep only matching rows; `= <> < > <= >=`; text in single quotes; exact matches on text       | `sql1-passed`: names and marks of students who passed (40 or more)        |
| 5   | AND, OR, NOT         | Combining conditions, brackets when mixing `AND` and `OR`                                     | `sql1-cheap-veg`: veg items under 50 rupees, or any drink                 |
| 6   | IN, BETWEEN, LIKE    | Lists of values, ranges (inclusive), patterns with `%` and `_`                                | `sql1-find-students`: students from given cities whose names start with A |
| 7   | NULL: missing values | What `NULL` is, `IS NULL` / `IS NOT NULL`, why `= NULL` never matches, `IFNULL` for a default | `sql1-missing-phone`: customers with no phone, showing "not given"        |

## 3. Sorting and shaping results

| #   | Lesson              | Teaches                                                                                              | Exercise                                                              |
| --- | ------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 8   | ORDER BY            | Sorting up and down, sorting by two columns to break ties                                            | `sql1-merit-list`: students by marks high to low, ties by name A to Z |
| 9   | LIMIT and OFFSET    | Top N, the next page of results, why `LIMIT` needs `ORDER BY`                                        | `sql1-top-three`: the three most expensive menu items                 |
| 10  | DISTINCT            | Unique values, unique pairs of values                                                                | `sql1-cities`: every city customers come from, once each, A to Z      |
| 11  | Functions on values | `UPPER`, `LOWER`, `LENGTH`, `SUBSTR`, `ROUND`, `ABS`; using them in `SELECT`, `WHERE` and `ORDER BY` | `sql1-short-codes`: a three-letter capital code for each item         |

## 4. Summarising data

| #   | Lesson             | Teaches                                                                                       | Exercise                                                                            |
| --- | ------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 12  | COUNT              | `COUNT(*)`, `COUNT(column)` skips `NULL`, `COUNT(DISTINCT …)`, counting with `WHERE`          | `sql1-order-stats`: number of orders and number of different customers              |
| 13  | SUM, AVG, MIN, MAX | Totals and averages over all rows, `ROUND(AVG(…), 2)`, why `AVG` of integers can be a decimal | `sql1-shop-summary`: total revenue, average order value, smallest and largest order |
| 14  | GROUP BY           | One row per group, which columns may appear next to a group, grouping by two columns          | `sql1-sales-per-item`: quantity sold and revenue for each item                      |
| 15  | HAVING             | Filtering groups; `WHERE` (rows, before grouping) versus `HAVING` (groups, after)             | `sql1-regulars`: customers with 3 or more orders                                    |

## 5. Joining tables

| #   | Lesson                    | Teaches                                                                                                | Exercise                                                                      |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| 16  | Why two tables            | Repeated data and its problems, ids, primary keys, a column that points to another table (foreign key) | `sql1-customer-orders`: all orders of the customer whose id is 2              |
| 17  | INNER JOIN                | `JOIN … ON`, short table names, `table.column` when names clash, rows with no match disappear          | `sql1-order-details`: each order with the customer's name instead of their id |
| 18  | JOIN with everything else | `JOIN` with `WHERE`, `GROUP BY`, `ORDER BY`; reading a query in the order SQL runs it                  | `sql1-spend-per-customer`: each customer's total spend, biggest first         |
| 19  | LEFT JOIN                 | Keeping rows with no match, `NULL` in the empty side, finding what's missing with `IS NULL`            | `sql1-no-orders`: customers who never ordered                                 |

## 6. Changing data

| #   | Lesson            | Teaches                                                                                            | Exercise                                                                         |
| --- | ----------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 20  | UPDATE and DELETE | Changing and removing rows, why `WHERE` matters most here, checking with `SELECT` before and after | `sql1-price-rise`: raise drink prices by 5, remove sold-out items, show the menu |

## 7. Putting it together

| #   | Lesson                          | Teaches                                                                                                                                   | Exercise                                                                                                 |
| --- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 21  | Project: a college report       | Turning a question in English into a query step by step: which tables, which rows, which groups, which order. Checking the answer by hand | `sql1-dept-report`: per department, students, average marks, only departments with 2 or more, best first |
| 22  | Project: what sells in the shop | A second question, done the same way; reading your own query for mistakes; what to learn next                                             | `sql1-best-sellers`: the three items that brought in the most money, with quantity and revenue           |

_Held back for the intermediate course: subqueries, `CASE`, every kind of join (`RIGHT`, `FULL`,
self joins), window functions, designing tables, indexes._

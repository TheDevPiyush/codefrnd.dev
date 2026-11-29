Print a marksheet for a class. Each student has marks in three subjects, each out of 100.

For each student, print their name, total, percentage (the total divided by 3, with 2 decimal
places, followed by `%`), and `PASS` or `FAIL`. A student passes only if they scored **35 or more in
every subject**.

At the end, print the topper: the student with the highest total, whether they passed or not. If
two students tie, the one who came first is the topper.

**Input:** the first line is `n` (at least 1). Then `n` lines follow, each with a name (one word)
and three marks, separated by spaces.

**Output:**

```text
3
Asha 80 75 85
Rahul 90 30 88
Priya 70 70 72
```

gives

```text
Asha 240 80.00% PASS
Rahul 208 69.33% FAIL
Priya 212 70.67% PASS
Topper: Asha
```

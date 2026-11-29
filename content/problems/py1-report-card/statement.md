Print a report card for a class.

Use the grades from lesson 10:

| Marks     | Grade |
| --------- | ----- |
| 90 to 100 | A     |
| 75 to 89  | B     |
| 60 to 74  | C     |
| 40 to 59  | D     |
| below 40  | F     |

**Input:** the first line is `n`, the number of students (at least 1). Then `n` lines follow, each
with a name (one word) and marks (0 to 100), separated by a space.

**Output:** one line per student, in the same order, with their name, marks and grade. Then the
class average with 2 decimal places, and the topper. If two students tie for the highest marks, the
one who came first is the topper.

```text
3
Asha 91
Rahul 64
Priya 78
```

gives

```text
Asha 91 A
Rahul 64 C
Priya 78 B
Class average: 77.67
Topper: Asha
```

A group of friends went on a trip. Each paid a different amount along the way. Now they want to
settle up, so that everyone has paid the same in the end.

**Input:** the first line is `n`, the number of friends (at least 1). Then `n` lines follow, each
with a name (one word) and how much that friend paid (a whole number, 0 or more), separated by a
space.

**Output:** first the fair share (the total divided by `n`), with 2 decimal places. Then one line
per friend, in the same order:

- `NAME gets back X` if they paid more than the share,
- `NAME owes X` if they paid less,
- `NAME is settled` if they paid exactly the share.

`X` is the difference, with 2 decimal places.

```text
3
Asha 600
Rahul 300
Priya 0
```

gives

```text
Share: 300.00
Asha gets back 300.00
Rahul is settled
Priya owes 300.00
```

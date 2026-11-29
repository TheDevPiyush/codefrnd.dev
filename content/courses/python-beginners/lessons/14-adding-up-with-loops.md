---
slug: adding-up-with-loops
title: Adding up with loops
section: Loops
minutes: 15
exercise: py1-total-and-average
---

Loops get really useful when each round reads a new value. Then you can add up a class's marks,
count how many students passed, or find the highest score. Three small patterns do almost all of
this work.

## Reading many values

First, read how many values there are. Then loop that many times and read one value each round.

```python
n = int(input())
for i in range(n):
    marks = int(input())
    print(f"Got {marks}")
```

> **Try it:** Type this in the editor and press **Run**. Type `3` and press Enter, then `78`, `91`
> and `65`, pressing Enter after each.
>
> You should see:
>
> ```text
> 3
> 78
> Got 78
> 91
> Got 91
> 65
> Got 65
> ```

Each round, `marks` holds a new value. The old one is replaced. To remember anything across
rounds, you need another variable, outside the loop.

## Pattern 1: the running total

Start a variable at 0 **before** the loop. Add to it **inside** the loop. Use it **after** the
loop.

```python
n = int(input())
total = 0
for i in range(n):
    marks = int(input())
    total += marks
print(f"Total: {total}")
```

> **Try it:** Type this and press **Run**. Type `3`, then `78`, `91` and `65`, pressing Enter after
> each.
>
> You should see:
>
> ```text
> 3
> 78
> 91
> 65
> Total: 234
> ```

A common bug is putting `total = 0` inside the loop. Then it resets every round, and you only get
the last value.

## Pattern 2: counting

Counting is a running total that adds 1, but only when something is true.

```python
n = int(input())
passed = 0
for i in range(n):
    marks = int(input())
    if marks >= 40:
        passed += 1
print(f"{passed} out of {n} passed")
```

> **Try it:** Type this and press **Run**. Type `4`, then `78`, `32`, `65` and `39`, pressing Enter
> after each.
>
> You should see:
>
> ```text
> 4
> 78
> 32
> 65
> 39
> 2 out of 4 passed
> ```

## Pattern 3: the biggest so far

To find the highest value, keep the biggest one you've seen so far. Each round, if the new value
is bigger, it becomes the new biggest.

What should "biggest so far" start at? The safest answer is the first value itself. So read the
first value before the loop, and loop over the rest.

```python
n = int(input())
highest = int(input())
for i in range(n - 1):
    marks = int(input())
    if marks > highest:
        highest = marks
print(f"Highest: {highest}")
```

> **Try it:** Type this and press **Run**. Type `4`, then `65`, `91`, `78` and `88`, pressing Enter
> after each.
>
> You should see:
>
> ```text
> 4
> 65
> 91
> 78
> 88
> Highest: 91
> ```

Why not start `highest` at 0? Because if every value is negative, like temperatures in Ladakh in
winter, 0 would win, and 0 was never even in the list.

## Your turn

Now solve the exercise: read a class's marks and print the total, the average and the highest
mark. That's patterns 1 and 3 in the same loop.

---
slug: loops-inside-loops
title: Loops inside loops
section: Loops
minutes: 15
exercise: py1-star-triangle
---

A loop's block can hold anything, including another loop. A loop inside a loop is how you work
with rows and columns: a seating chart, a calendar, a multiplication grid, or a pattern of stars.

## A loop inside a loop

```python
for row in range(1, 4):
    for col in range(1, 5):
        print(f"{row}-{col}", end=" ")
    print()
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1-1 1-2 1-3 1-4
> 2-1 2-2 2-3 2-4
> 3-1 3-2 3-3 3-4
> ```

The outer loop runs 3 times, once per row. For **each** row, the inner loop runs all 4 of its
rounds. So the inner `print` runs 3 x 4 = 12 times.

The empty `print()` belongs to the outer loop (look at its indentation). It runs once at the end
of each row, to start a new line.

## Drawing a rectangle

Change what the inner loop prints, and you're drawing.

```python
rows = 3
cols = 6
for r in range(rows):
    for c in range(cols):
        print("*", end="")
    print()
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> ******
> ******
> ******
> ```

Change `rows` and `cols` and run it again.

## When the inner loop depends on the outer one

The real trick is letting the inner loop's `range` use the outer loop's variable. Then each row can
be a different length.

```python
for row in range(1, 5):
    for col in range(1, row + 1):
        print(col, end=" ")
    print()
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 1
> 1 2
> 1 2 3
> 1 2 3 4
> ```

Row 1 prints 1 number, row 2 prints 2, and so on, because the inner loop goes up to `row`.

## A multiplication grid

Here's something more useful: the times tables from 1 to 5, as a grid.

```python
for a in range(1, 6):
    for b in range(1, 6):
        print(f"{a * b:3}", end="")
    print()
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
>   1  2  3  4  5
>   2  4  6  8 10
>   3  6  9 12 15
>   4  8 12 16 20
>   5 10 15 20 25
> ```

`{a * b:3}` in the f-string means "take 3 spaces for this number". That's what lines the columns
up.

## Your turn

Now solve the exercise: read a number `n` and print a triangle of stars with `n` rows.

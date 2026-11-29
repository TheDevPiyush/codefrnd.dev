---
slug: for-and-range
title: for and range
section: Loops
minutes: 14
exercise: py1-times-table
---

The counting loops in the last lesson all had the same start, check and step. Python has a shorter
loop for exactly that: `for` with `range`.

## for with range

```python
for i in range(5):
    print(i)
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 0
> 1
> 2
> 3
> 4
> ```

`range(5)` gives the numbers 0, 1, 2, 3, 4. That's five numbers, starting at 0 and stopping
**before** 5. The `for` loop puts each one in `i` and runs the block once for each.

No start line, no step line, no chance of forgetting the step. `for` does it for you.

## Choosing where to start

`range(1, 6)` starts at 1 and stops before 6. The second number is always left out.

```python
for day in range(1, 8):
    print(f"Day {day}: practise 20 minutes")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Day 1: practise 20 minutes
> Day 2: practise 20 minutes
> Day 3: practise 20 minutes
> Day 4: practise 20 minutes
> Day 5: practise 20 minutes
> Day 6: practise 20 minutes
> Day 7: practise 20 minutes
> ```

"Stops before the end" trips everyone up. A good habit: to go from `a` to `b` including `b`, write
`range(a, b + 1)`.

## Choosing the step

A third number sets the step. It can be negative to count down.

```python
for n in range(2, 11, 2):
    print(n, end=" ")
print()
for n in range(10, 0, -3):
    print(n, end=" ")
print()
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 2 4 6 8 10
> 10 7 4 1
> ```

What's `end=" "`? Normally `print` ends with a new line. `end=" "` tells it to end with a space
instead, so the numbers stay on one line. The empty `print()` after the loop then moves to a new
line.

## for or while?

Both can do the same job. Pick the one that reads better:

- Use `for` when you know how many rounds you need: "do this 10 times", "go from 1 to n".
- Use `while` when you don't: "keep asking until the answer is right".

```python
n = int(input())
total = 0
for i in range(1, n + 1):
    total += i
print(f"1 + 2 + ... + {n} = {total}")
```

> **Try it:** Type this and press **Run**. Type `10` and press Enter.
>
> You should see:
>
> ```text
> 10
> 1 + 2 + ... + 10 = 55
> ```

Here we know the number of rounds, `n`, so `for` is the natural choice.

## Your turn

Now solve the exercise: read a number and print its times table from 1 to 10.

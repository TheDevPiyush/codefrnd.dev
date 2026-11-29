---
slug: break-and-continue
title: break and continue
section: Loops
minutes: 13
exercise: py1-sum-until-zero
---

Sometimes you don't know in advance how many rounds a loop needs. "Keep reading marks until the
teacher types 0." For that, you need a way to leave a loop from the middle. That's `break`.

## break: leave the loop now

`break` ends the loop straight away. Python carries on with the first line after the loop.

```python
for n in range(1, 100):
    if n * n > 50:
        break
    print(n)
print("Stopped")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 2
> 3
> 4
> 5
> 6
> 7
> Stopped
> ```

`range(1, 100)` could go up to 99, but when `n` is 8, `8 * 8` is 64, which is more than 50. `break`
ends the loop before 8 is printed.

## while True: loop until you say stop

`while True` is a loop whose question is always `True`, so it would run forever. With a `break`
inside, it runs until something happens. This is the usual way to "read until".

```python
total = 0
while True:
    price = int(input())
    if price == 0:
        break
    total += price
print(f"Bill: {total}")
```

> **Try it:** Type this and press **Run**. Type `15`, `10`, `20` and then `0`, pressing Enter after
> each.
>
> You should see:
>
> ```text
> 15
> 10
> 20
> 0
> Bill: 45
> ```

The `0` is a signal that means "I'm done". It isn't added to the bill, because `break` happens
before the `total += price` line.

## continue: skip to the next round

`continue` skips the rest of the block for this round only, and goes straight to the next round.

```python
for n in range(1, 11):
    if n % 3 == 0:
        continue
    print(n, end=" ")
print()
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 1 2 4 5 7 8 10
> ```

Every multiple of 3 is skipped. The loop doesn't stop, it just moves on.

## Using them together

Here's a program that reads marks until `-1`, ignores marks that aren't between 0 and 100, and
counts the valid ones.

```python
valid = 0
while True:
    marks = int(input())
    if marks == -1:
        break
    if marks < 0 or marks > 100:
        continue
    valid += 1
print(f"Valid marks: {valid}")
```

> **Try it:** Type this and press **Run**. Type `80`, `150`, `45` and then `-1`, pressing Enter after
> each.
>
> You should see:
>
> ```text
> 80
> 150
> 45
> -1
> Valid marks: 2
> ```

`150` was skipped by `continue`, and `-1` ended the loop with `break`.

## Your turn

Now solve the exercise: keep reading numbers until a 0 arrives. Add up the positive ones and skip
the negative ones.

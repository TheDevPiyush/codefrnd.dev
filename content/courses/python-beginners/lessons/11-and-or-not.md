---
slug: and-or-not
title: and, or, not
section: Making decisions
minutes: 14
exercise: py1-leap-year
---

Sometimes one question isn't enough. "Is it the weekend **and** not raining?" "Is the marks value
less than 0 **or** more than 100?" Python joins questions with `and`, `or` and `not`.

## and: both must be true

`a and b` is `True` only when `a` and `b` are both `True`.

```python
marks = 65
attendance = 80
if marks >= 40 and attendance >= 75:
    print("Allowed for the next semester")
else:
    print("Not allowed")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Allowed for the next semester
> ```

Change `attendance` to `60` and run it again. Good marks alone aren't enough with `and`.

## or: at least one must be true

`a or b` is `True` when at least one of them is `True`.

```python
day = "Sunday"
if day == "Saturday" or day == "Sunday":
    print("Weekend, no class")
else:
    print("Class at 9")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Weekend, no class
> ```

A common mistake is writing `day == "Saturday" or "Sunday"`. It looks right in English, but Python
reads `"Sunday"` on its own as a question, and a non-empty string counts as true. So it's always
true, even on a Monday. Write the full comparison on both sides of `or`.

## not: flip it

`not` turns `True` into `False` and `False` into `True`.

```python
raining = False
if not raining:
    print("Let's play cricket")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Let's play cricket
> ```

## Checking a range

To check that a number is between two values, use `and`. Python also lets you write it the way
you would in maths.

```python
marks = int(input())
if marks >= 0 and marks <= 100:
    print("Valid marks")
if 0 <= marks <= 100:
    print("Valid marks (short way)")
```

> **Try it:** Type this and press **Run**. Type `85` and press Enter.
>
> You should see:
>
> ```text
> 85
> Valid marks
> Valid marks (short way)
> ```

Run it again with `120`. Nothing prints.

## Your turn

Now solve the exercise: decide whether a year is a leap year. The rule has three parts, and you'll
need `and`, `or` and `not` (or `!=`) to put them together.

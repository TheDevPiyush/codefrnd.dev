---
slug: elif
title: Choosing between many cases
section: Making decisions
minutes: 14
exercise: py1-grade
---

`if` and `else` choose between two paths. Many real questions have more than two answers: a grade
can be A, B, C, D or F. For that, you use `elif`.

## elif: another question

`elif` is short for "else if". It asks a new question, only when the questions before it were
`False`.

```python
age = 15
if age < 5:
    print("Ticket: free")
elif age < 18:
    print("Ticket: 50 rupees")
else:
    print("Ticket: 100 rupees")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Ticket: 50 rupees
> ```

Python checks from the top. `15 < 5` is `False`, so it moves on. `15 < 18` is `True`, so it runs
that block and skips everything else below. Only one block ever runs.

Change `age` to `3`, then to `30`, and run each time.

## You can have many elifs

Add as many `elif` lines as you need. `else` at the end catches everything left.

```python
battery = 45
if battery >= 80:
    print("Full enough")
elif battery >= 50:
    print("Fine for today")
elif battery >= 20:
    print("Charge it soon")
else:
    print("Charge it now")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Charge it soon
> ```

## The order of the questions matters

Here's a common bug. Read it and guess what prints before you run it.

```python
marks = 95
if marks >= 40:
    print("Grade: Pass")
elif marks >= 90:
    print("Grade: Distinction")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Grade: Pass
> ```

95 deserves a distinction, but `95 >= 40` is already `True`, so Python never reaches the second
question. When the questions overlap, put the strictest one first: check `>= 90` before `>= 40`.

Swap the two checks (and their prints) and run it again.

## Your turn

Now solve the exercise: read marks out of 100 and print the grade. Think about the order of your
questions before you write them.

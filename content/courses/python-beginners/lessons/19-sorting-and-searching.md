---
slug: sorting-and-searching
title: Sorting and searching
section: Lists and text
minutes: 14
exercise: py1-top-three
---

Two questions come up with lists all the time: "is this value in the list?" and "what's the
order?". Python answers both in a line.

## Is it in the list?

`in` checks whether a value is in a list. It gives `True` or `False`, so it fits straight into
an `if`.

```python
present = ["Asha", "Rahul", "Priya"]
print("Rahul" in present)
print("Arjun" in present)
if "Arjun" not in present:
    print("Arjun is absent")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> True
> False
> Arjun is absent
> ```

## How many times, and where

`.count(x)` tells you how many times `x` appears. `.index(x)` tells you the index of the first
`x`.

```python
runs = [4, 1, 6, 0, 4, 6, 4]
print(runs.count(4))
print(runs.count(2))
print(runs.index(6))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 3
> 0
> 2
> ```

Careful with `.index`: if the value isn't there, it's an error (`ValueError`). Check with `in`
first.

## Sorting

`sorted(list)` gives you a new list in order, smallest first. Add `reverse=True` for biggest
first. The original list doesn't change.

```python
marks = [78, 91, 65, 88]
print(sorted(marks))
print(sorted(marks, reverse=True))
print(marks)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> [65, 78, 88, 91]
> [91, 88, 78, 65]
> [78, 91, 65, 88]
> ```

There's also `.sort()`, which sorts the list itself and gives back nothing. Use `sorted()` when you
want to keep the original, and `.sort()` when you don't.

Strings sort in alphabetical order: `sorted(["Rahul", "Asha", "Priya"])` gives
`['Asha', 'Priya', 'Rahul']`.

## Taking the first few: slicing

`list[:3]` gives the first 3 items as a new list. This is called a **slice**. If the list has fewer
than 3 items, you simply get all of them, with no error.

```python
scores = [45, 99, 12, 78, 60]
top = sorted(scores, reverse=True)[:3]
print(top)
for s in top:
    print(s, end=" ")
print()
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> [99, 78, 60]
> 99 78 60
> ```

The loop with `end=" "` prints the items on one line without brackets and commas. The space it
leaves after the last item is fine in exercises: trailing spaces are ignored.

You'll see more about slices in the next lesson, on text.

## Your turn

Now solve the exercise: read a line of marks and print the top three, highest first.

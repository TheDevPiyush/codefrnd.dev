---
slug: lists
title: Lists
section: Lists and text
minutes: 15
exercise: py1-first-and-last
---

In the last section, a loop read marks one at a time, and each new value replaced the old one. But
what if you need all of them later, to sort them or find the second highest? You need one variable
that holds many values. That's a **list**.

## Many values under one name

A list is written with square brackets `[ ]`, with commas between the values.

```python
marks = [78, 91, 65, 88]
friends = ["Asha", "Rahul", "Priya"]
print(marks)
print(friends)
print(len(marks))
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> [78, 91, 65, 88]
> ['Asha', 'Rahul', 'Priya']
> 4
> ```

`len()` works on lists too. It tells you how many values, or **items**, the list has.

## Getting one item: the index

Each item has a position number, called its **index**. Python counts from **0**, not 1. So the
first item is at index 0.

```python
friends = ["Asha", "Rahul", "Priya"]
print(friends[0])
print(friends[2])
print(friends[-1])
print(friends[-2])
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Asha
> Priya
> Priya
> Rahul
> ```

Negative indexes count from the end: `-1` is the last item, `-2` the one before it. `[-1]` is the
easy way to get the last item without knowing how long the list is.

If you ask for an index that doesn't exist, like `friends[3]` in a list of 3, you get:

```text
IndexError: list index out of range
```

In a list of 3, the indexes are 0, 1 and 2. The last index is always `len - 1`.

## Changing an item

You can replace an item by storing a new value at its index.

```python
marks = [78, 91, 65]
marks[2] = 70
print(marks)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> [78, 91, 70]
> ```

## A whole line of input as a list

Typing one value per line gets slow. Often, input comes as many values on one line, with spaces
between them. `input().split()` reads the line and splits it at the spaces, giving you a list.

```python
words = input().split()
print(words)
print(len(words))
print(words[0])
```

> **Try it:** Type this and press **Run**. Type `chai samosa vada pav` and press Enter.
>
> You should see:
>
> ```text
> chai samosa vada pav
> ['chai', 'samosa', 'vada', 'pav']
> 4
> chai
> ```

Each item is a string, even when you type numbers. `"78 91".split()` gives `['78', '91']`, two
strings. In the next lesson, you'll turn them into numbers.

## Your turn

Now solve the exercise: read a line of values and print the first one, the last one and how many
there are.

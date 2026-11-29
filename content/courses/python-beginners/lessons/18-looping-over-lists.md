---
slug: looping-over-lists
title: Looping over lists
section: Lists and text
minutes: 15
exercise: py1-above-average
---

A list and a `for` loop are made for each other. The loop visits every item in order, so you can
print them, check them or add them up, without counting indexes yourself.

## for on a list

`for` can loop over a list directly. Each round, the loop variable holds the next item.

```python
friends = ["Asha", "Rahul", "Priya"]
for name in friends:
    print(f"Hi {name}")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Hi Asha
> Hi Rahul
> Hi Priya
> ```

No `range`, no index. This is how you'll loop over lists most of the time.

## Building a list with append

`.append()` adds an item to the end of a list. Start with an empty list `[]`, then append in a loop.

```python
squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> [1, 4, 9, 16, 25]
> ```

The dot in `squares.append(...)` means "do this to that list". Things you call with a dot, like
`append`, are called **methods**. You'll meet many more.

## Turning a line of input into numbers

Now you can fix the problem from the last lesson. Split the line, then loop over the strings,
turning each into a number and appending it.

```python
marks = []
for text in input().split():
    marks.append(int(text))
print(marks)
print(marks[0] + marks[1])
```

> **Try it:** Type this and press **Run**. Type `78 91 65` and press Enter.
>
> You should see:
>
> ```text
> 78 91 65
> [78, 91, 65]
> 169
> ```

The quotes are gone from the printed list, because the items are numbers now. Keep these three
lines in mind: you'll use them every time a line of numbers comes in.

## sum, max and min

You already know how to find a total and a highest value with a loop. For lists, Python has
shortcuts that do it for you.

```python
marks = [78, 91, 65, 88]
print("Total:", sum(marks))
print("Highest:", max(marks))
print("Lowest:", min(marks))
print("Average:", sum(marks) / len(marks))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Total: 322
> Highest: 91
> Lowest: 65
> Average: 80.5
> ```

Learning the loop first wasn't wasted: when the question changes, like "how many are above the
average?", there's no shortcut, and the loop is what you need.

## Your turn

Now solve the exercise: read a line of marks and print how many are above the class average.
You'll need `sum` and `len` for the average, then a loop to count.

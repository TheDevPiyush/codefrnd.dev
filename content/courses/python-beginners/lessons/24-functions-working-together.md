---
slug: functions-working-together
title: Functions working together
section: Functions
minutes: 15
exercise: py1-count-primes
---

Big problems are hard to solve in one go. Programmers break them into small questions, write a
function for each, and then use those functions together. In this lesson you'll do exactly that.

## One function calling another

A function can call other functions, including ones you wrote.

```python
def square(n):
    return n * n

def sum_of_squares(a, b):
    return square(a) + square(b)

print(sum_of_squares(3, 4))
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 25
> ```

`sum_of_squares` doesn't need to know how squaring works. It just asks `square`.

## Variables inside a function stay inside

A variable you make inside a function only exists while the function runs. The rest of the program
can't see it. This is called a **local** variable.

```python
def total_price(price, qty):
    total = price * qty
    return total

print(total_price(15, 4))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 60
> ```

If you add `print(total)` at the bottom of this program, you'll get `NameError: name 'total' is not
defined`. `total` lived inside the function, and it's gone now. To get a value out of a function,
`return` it.

This is a good thing. Each function keeps its own workspace, so two functions can both use a
variable called `total` without getting in each other's way.

## Breaking a problem down

Here's a question: "Is this number a perfect square?" Break it down:

1. What's the whole-number square root? Try numbers from 0 upwards until `r * r` is at least `n`.
2. Is `r * r` exactly `n`?

```python
def root_floor(n):
    r = 0
    while (r + 1) * (r + 1) <= n:
        r += 1
    return r

def is_perfect_square(n):
    r = root_floor(n)
    return r * r == n

for n in [16, 20, 1, 0]:
    print(n, is_perfect_square(n))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 16 True
> 20 False
> 1 True
> 0 True
> ```

`is_perfect_square` returns the comparison itself, `r * r == n`, which is already `True` or
`False`. No `if` needed.

## A yes or no function, then a counter

Functions that answer yes or no are called **checks**, and they're great inside loops.

```python
def is_even(n):
    return n % 2 == 0

numbers = [3, 8, 12, 7, 10]
count = 0
for n in numbers:
    if is_even(n):
        count += 1
print(f"{count} even numbers")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 3 even numbers
> ```

The loop reads like plain English: "for each number, if it's even, count it". That's the point of
good functions.

## Your turn

Now solve the exercise: write a check, `is_prime(n)`, and use it to count the prime numbers up to
`n`.

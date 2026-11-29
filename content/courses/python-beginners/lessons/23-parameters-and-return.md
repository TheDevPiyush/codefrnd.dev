---
slug: parameters-and-return
title: Parameters and return
section: Functions
minutes: 15
exercise: py1-price-with-gst
---

The functions in the last lesson printed things. But `len` doesn't print anything: it hands a
value back, and you decide what to do with it. That's what `return` is for, and it's what makes
functions really useful.

## More than one parameter

A function can take several values. Separate the parameters with commas, and pass the values in
the same order.

```python
def bill(item, price, qty):
    print(f"{qty} x {item} = {price * qty}")

bill("chai", 15, 4)
bill("samosa", 20, 2)
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 4 x chai = 60
> 2 x samosa = 40
> ```

## return: hand back an answer

`return` ends the function and sends a value back to wherever it was called. The call then
**becomes** that value, so you can store it, print it or use it in maths.

```python
def area(length, width):
    return length * width

room = area(12, 10)
print(room)
print(area(3, 4) + area(5, 5))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 120
> 37
> ```

`area(3, 4)` becomes `12` and `area(5, 5)` becomes `25`, so the last line prints `37`.

## return or print?

This is the most common confusion with functions. `print` shows a value on the screen, and that's
it: the rest of the program can't use it. `return` gives the value back to the program.

```python
def double_print(n):
    print(n * 2)

def double_return(n):
    return n * 2

a = double_print(5)
b = double_return(5)
print("a is", a)
print("b is", b)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 10
> a is None
> b is 10
> ```

The first `10` was printed inside `double_print`. But that function returned nothing, so `a` got
`None`, which is Python's word for "no value". If you ever see `None` where you expected a number,
look for a `print` that should be a `return`.

A good rule: functions that **work something out** should `return` it. Leave printing to the main
program.

## return can make decisions

A function can have several `return` lines. The first one reached ends the function.

```python
def grade(marks):
    if marks >= 75:
        return "Distinction"
    if marks >= 40:
        return "Pass"
    return "Fail"

for m in [91, 52, 18]:
    print(m, grade(m))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 91 Distinction
> 52 Pass
> 18 Fail
> ```

No `elif` needed: once `return` runs, the rest of the function is skipped.

## Your turn

Now solve the exercise: write a function that adds GST to a price and returns the final price.

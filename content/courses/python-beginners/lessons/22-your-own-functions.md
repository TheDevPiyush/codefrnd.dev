---
slug: your-own-functions
title: Your own functions
section: Functions
minutes: 14
exercise: py1-box-a-word
---

You've been using functions since lesson 1: `print`, `input`, `len`, `sum`. Each one is a piece of
work with a name. Now you'll make your own. That lets you give a name to a job, write it once, and
use it as often as you like.

## def: making a function

`def` creates a function. Give it a name, brackets and a colon. The indented lines under it are the
function's **body**: the work it does.

```python
def line():
    print("-" * 20)

line()
print("Report card")
line()
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> --------------------
> Report card
> --------------------
> ```

`def` on its own doesn't run anything. It only teaches Python a new word. The body runs when you
**call** the function, by writing its name with brackets: `line()`. You can call it as many times
as you want.

## Define first, then call

Python reads from top to bottom. If you call a function before its `def`, Python doesn't know the
name yet:

```text
NameError: name 'line' is not defined
```

So put your functions at the top of the program, and the code that uses them below.

## Giving a function a value

Most functions need something to work with. Put a name in the brackets of the `def`: that's a
**parameter**. When you call the function, the value you pass goes into that name.

```python
def greet(name):
    print(f"Hi {name}, welcome to class")

greet("Asha")
greet("Rahul")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Hi Asha, welcome to class
> Hi Rahul, welcome to class
> ```

The first call puts `"Asha"` in `name`. The second puts `"Rahul"`. Same function, different
value each time.

## Why bother?

Look at this program. The same three lines would be written three times without the function:

```python
def ticket(passenger):
    print("=" * 16)
    print(f"Passenger: {passenger}")
    print("=" * 16)

for p in ["Asha", "Priya"]:
    ticket(p)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> ================
> Passenger: Asha
> ================
> ================
> Passenger: Priya
> ================
> ```

Now change `16` to `20` in the function. Every ticket changes, because the work lives in one
place. A function also makes your program read like a list of steps: "print a ticket for each
passenger".

## Your turn

Now solve the exercise: write a function that draws a box of stars around a word, then use it on
two words.

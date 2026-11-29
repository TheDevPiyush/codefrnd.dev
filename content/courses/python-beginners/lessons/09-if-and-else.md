---
slug: if-and-else
title: if and else
section: Making decisions
minutes: 15
exercise: py1-even-or-odd
---

Knowing that something is `True` is only half the job. Now your program will **do** something
different depending on the answer.

## if: do this only when it's true

```python
marks = 72
if marks >= 40:
    print("You passed")
print("Result printed")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> You passed
> Result printed
> ```

Now change `marks` to `30` and run it again. `You passed` disappears, but `Result printed` still
shows.

Three things to notice:

1. The line with `if` ends with a colon `:`.
2. The line under it starts with 4 spaces. That's called **indentation**.
3. Indented lines belong to the `if`. They run only when the question is `True`. The last line isn't
   indented, so it always runs.

## else: otherwise, do this

`else` gives the program something to do when the answer is `False`.

```python
battery = 12
if battery < 20:
    print("Battery low, plug in the charger")
else:
    print("Battery is fine")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Battery low, plug in the charger
> ```

Exactly one of the two blocks runs, never both. `else` has no question of its own. It just means
"in every other case". It also ends with a colon, and its lines are indented too.

## Blocks with many lines

A block can have as many lines as you need. All of them must have the same indentation.

```python
price = 250
if price > 200:
    discount = 20
    print("You get a discount")
else:
    discount = 0
print(f"You pay {price - discount}")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> You get a discount
> You pay 230
> ```

The editor indents for you after a line ending in `:`. If you forget the indentation, Python stops
with:

```text
IndentationError: expected an indented block after 'if' statement on line 2
```

Go to the line it names, and indent the line under it with 4 spaces.

## Decisions on input

Now put it together with input. Here's a program that checks the cricket target:

```python
target = 180
runs = int(input())
if runs >= target:
    print("We won")
else:
    print(f"Lost by {target - runs - 1} runs")
```

> **Try it:** Type this and press **Run**. Type `150` and press Enter.
>
> You should see:
>
> ```text
> 150
> Lost by 29 runs
> ```

Run it again with `180` and with `200`.

## Your turn

Now solve the exercise: read a whole number and say whether it's even or odd. You already know the
trick from lesson 7: `n % 2`.

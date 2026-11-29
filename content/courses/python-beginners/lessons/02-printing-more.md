---
slug: printing-more
title: Printing more
section: Getting started
minutes: 12
exercise: py1-train-ticket
---

`print` can do more than show one piece of text. Let's see what else it can show.

## Several values in one print

You can give `print` more than one value. Put a comma between them. Python prints them on one
line, with a space in between.

```python
print("Name:", "Asha")
print("Class:", "B.Sc first year")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Name: Asha
> Class: B.Sc first year
> ```

You didn't type a space after `Name:`, but there is one in the output. The comma adds it for you.

## Numbers don't need quotes

Numbers are written without quotes. Python knows `25` is a number.

Now look at the difference between these two lines:

```python
print(10 + 5)
print("10 + 5")
```

> **Try it:** Type both lines and press **Run**.
>
> You should see:
>
> ```text
> 15
> 10 + 5
> ```

Without quotes, Python works out `10 + 5` and prints the answer. With quotes, it's just text, so
Python prints it exactly as written.

## Python as a calculator

Python can do maths for you. Use `+` to add, `-` to subtract, `*` to multiply and `/` to divide.

```python
print("3 chai cost", 3 * 15, "rupees")
print("Change from 100:", 100 - 3 * 15)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 3 chai cost 45 rupees
> Change from 100: 55
> ```

Python does `*` before `-`, just like in school maths. So `100 - 3 * 15` is `100 - 45`, which is
`55`.

Now change the price from `15` to `12` in both lines and run it again.

## Dividing gives a decimal

Try dividing two numbers:

```python
print(10 / 2)
print(7 / 2)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 5.0
> 3.5
> ```

`/` always gives a number with a decimal point, even when the answer is a whole number. That's why
you see `5.0` and not `5`. You'll learn other ways to divide in lesson 7.

## Empty lines and notes

`print()` with nothing inside prints an empty line. It's useful for spacing out your output.

A line that starts with `#` is a **comment**. It's a note for people reading the code. Python
skips it completely.

```python
# A small menu for the canteen
print("MENU")
print()
print("Samosa:", 15)
print("Chai:", 10)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> MENU
>
> Samosa: 15
> Chai: 10
> ```

The comment didn't show up, and `print()` gave you the empty line under `MENU`.

## Your turn

Now solve the exercise: print a train ticket line by line, exactly as shown. Let Python work out
the total for you.

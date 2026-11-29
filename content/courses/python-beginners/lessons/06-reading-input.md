---
slug: reading-input
title: Reading input
section: Values and variables
minutes: 15
exercise: py1-age-next-year
---

Until now, your programs did the same thing every time. Now your program will ask the person
using it for something, and use their answer. That's what makes a program useful.

## input() waits for you

`input()` pauses the program and waits. Whatever the person types, up to when they press Enter,
comes back as a string. You store it in a variable.

```python
name = input()
print("Hello", name)
```

> **Try it:** Type this and press **Run**. The program waits. Click the output area, type `Asha`
> and press Enter.
>
> You should see:
>
> ```text
> Asha
> Hello Asha
> ```

The first `Asha` is what you typed. The second line is what the program printed.

## Asking with a prompt

A program that just waits is confusing. Give `input` a message to show first. This is called a
**prompt**.

```python
name = input("What's your name? ")
print(f"Nice to meet you, {name}")
```

> **Try it:** Type this and press **Run**. Type `Rahul` and press Enter.
>
> You should see:
>
> ```text
> What's your name? Rahul
> Nice to meet you, Rahul
> ```

Leave a space at the end of the prompt, so the answer doesn't stick to the question.

## Input is always text

Here's a surprise. Run this and type `19`:

```python
age = input("Age: ")
print(age + 1)
```

You'll get:

```text
TypeError: can only concatenate str (not "int") to str
```

`input` always gives back a string. You typed `19`, but Python got the text `"19"`, not the number 19. And you can't add 1 to text.

## int() and float() turn text into numbers

`int()` turns text like `"19"` into the whole number `19`. `float()` turns text like `"12.5"` into
a decimal number.

```python
age = int(input("Age: "))
print(f"Next year you'll be {age + 1}")
```

> **Try it:** Type this and press **Run**. Type `19` and press Enter.
>
> You should see:
>
> ```text
> Age: 19
> Next year you'll be 20
> ```

`int(input(...))` does two things: `input` reads the text, then `int` turns it into a number. You'll
write this line a lot.

Use `float` when the number can have a decimal point, like a price:

```python
price = float(input("Price: "))
print(f"Price for 3: {price * 3}")
```

> **Try it:** Type this and press **Run**. Type `12.5` and press Enter.
>
> You should see:
>
> ```text
> Price: 12.5
> Price for 3: 37.5
> ```

If someone types something that isn't a number, like `nineteen`, `int` can't turn it into one, and
you get:

```text
ValueError: invalid literal for int() with base 10: 'nineteen'
```

## Input in exercises

From now on, exercises give your program input, like a person typing. The checker types the
answers, one per line, and compares what your program prints.

So in exercises, **don't** give `input` a prompt. Write `input()`, not `input("Age: ")`. The
checker only wants the answer lines, and a prompt would be extra output.

## Your turn

Now solve the exercise: read a name and an age, and print what age that person will be next year.

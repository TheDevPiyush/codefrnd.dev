---
slug: text
title: Working with text
section: Values and variables
minutes: 14
exercise: py1-name-badge
---

Numbers are one kind of value. Text is the other kind you'll use all the time. In Python, a piece
of text is called a **string**, and it can live in a variable just like a number.

## Text in a variable

```python
name = "Asha"
city = "Nagpur"
print(name, "lives in", city)
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Asha lives in Nagpur
> ```

The commas in `print` add spaces for you, as before.

## Joining text with +

`+` adds numbers, but it can also join two strings into one. It doesn't add a space, so you add
one yourself.

```python
first = "Rahul"
last = "Sharma"
full = first + " " + last
print(full)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Rahul Sharma
> ```

Remove the `" " +` part and run it again. You get `RahulSharma`, all stuck together.

There's one catch. `+` can't join a string and a number. If you try `"Marks: " + 91`, you'll see:

```text
TypeError: can only concatenate str (not "int") to str
```

"Concatenate" just means join. Python is saying: I can join text to text, but `91` is a number.
You'll see the easy fix in a minute.

## Repeating with *

`*` repeats a string. It's handy for drawing lines.

```python
print("-" * 20)
print("ha" * 3)
print("-" * 20)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> --------------------
> hahaha
> --------------------
> ```

## How long is it

`len()` tells you how many characters a string has. Spaces count too.

```python
name = "Priya"
print(len(name))
print(len("Priya Iyer"))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 5
> 10
> ```

## f-strings: the easy way to mix text and values

Put an `f` just before the opening quote. Now anything inside `{ }` is replaced by its value.

```python
name = "Arjun"
marks = 91
print(f"{name} scored {marks} marks")
print(f"3 samosas cost {3 * 15} rupees")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Arjun scored 91 marks
> 3 samosas cost 45 rupees
> ```

This is the fix for the `TypeError` above. An f-string happily mixes text and numbers, and you
can even do maths inside the `{ }`. Most Python programmers use f-strings for nearly everything
they print.

Forget the `f`, and Python prints the braces as they are: `{name} scored {marks} marks`. If you
ever see that, look for the missing `f`.

## Your turn

Now solve the exercise: print a college ID badge from three variables, with a line of stars above
and below it.

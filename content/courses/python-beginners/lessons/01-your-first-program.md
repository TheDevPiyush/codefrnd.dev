---
slug: your-first-program
title: Your first program
section: Getting started
minutes: 10
code: |
  print("Hello")
---

A program is a list of instructions for the computer. You write the instructions, and the
computer follows them exactly, one by one.

Python is a language for writing those instructions. It reads like simple English, which is why
it's a good first language.

## The editor and the Run button

Next to this lesson is an editor. That's where you type your program.

Below it is the **Run** button. When you press it, Python reads your program and does what it
says. Anything your program shows appears in the output area under the editor.

The editor already has one line in it:

```python
print("Hello")
```

> **Try it:** Press **Run**.
>
> You should see:
>
> ```text
> Hello
> ```

That's your first program. It's one instruction, and the computer followed it.

## What print does

`print` shows something on the screen. You put what you want to show inside the brackets `( )`.

Words go inside quotes. Python calls a piece of text in quotes a **string**. The quotes tell
Python where the text starts and where it ends. They are not shown in the output.

```python
print("Good morning, Asha")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Good morning, Asha
> ```

Now put your own name in place of `Asha` and run it again.

## Many lines, top to bottom

A program can have many lines. Python runs them from the top to the bottom, one at a time.

```python
print("Wake up")
print("Drink chai")
print("Go to class")
```

> **Try it:** Type all three lines and press **Run**.
>
> You should see:
>
> ```text
> Wake up
> Drink chai
> Go to class
> ```

Now move `print("Drink chai")` to the top and run it again. The output changes, because the order
of the lines is the order Python follows.

## Single or double quotes

You can use double quotes `"…"` or single quotes `'…'`. Both work. Just use the same kind at the
start and the end.

If your text has an apostrophe in it, like `Rahul's`, use double quotes around it. Then Python
won't think the apostrophe is the end of the text.

```python
print('Priya')
print("Rahul's phone is charging")
```

> **Try it:** Type these two lines and press **Run**.
>
> You should see:
>
> ```text
> Priya
> Rahul's phone is charging
> ```

## What you can do now

You can write a program that prints lines of text, in the order you choose. In the next lesson,
you'll print numbers and let Python do some maths for you.

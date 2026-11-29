---
slug: when-things-go-wrong
title: When things go wrong
section: Getting started
minutes: 15
exercise: py1-fix-the-bugs
---

Sooner or later, you'll press **Run** and see red text instead of your output. That's an
**error**. Every programmer sees errors, every day. They don't mean you're bad at this. They're
Python telling you exactly what confused it.

This lesson shows you how to read an error and fix it.

## Reading an error

Here's a program with a mistake in line 2. Type it in and press **Run**:

```python
print("Hello")
Print("Asha")
```

You'll see this:

```text
Hello
Traceback (most recent call last):
  File "/box/main.py", line 2, in <module>
    Print("Asha")
    ^^^^^
NameError: name 'Print' is not defined. Did you mean: 'print'?
```

It looks scary, but you only need two things from it:

1. **The last line.** It says what went wrong. Here, Python doesn't know any `Print` with a capital
   `P`. It even suggests `print`.
2. **The line number.** `line 2` tells you where to look. The `^^^^^` points at the exact spot.

Notice that `Hello` was printed first. Python ran line 1 fine and stopped at line 2.

Python is **case sensitive**: `print` and `Print` are different words to it. Here's the fixed
program:

```python
print("Hello")
print("Asha")
```

> **Try it:** Change the `P` to `p` and press **Run**.
>
> You should see:
>
> ```text
> Hello
> Asha
> ```

## Missing quotes and brackets

A missing quote or bracket gives a `SyntaxError`. Syntax means the rules of how code is written,
like grammar in English.

Type this, with the closing quote missing on line 2, and press **Run**:

```python
print("Hello")
print("Asha)
```

You'll see:

```text
  File "/box/main.py", line 2
    print("Asha)
          ^
SyntaxError: unterminated string literal (detected at line 2)
```

"Unterminated string" means a piece of text that never ends: you opened a quote and didn't close
it.

Look closely: this time `Hello` was **not** printed. Python checks the whole program for syntax
mistakes before it runs anything. One syntax mistake anywhere, and nothing runs.

A missing bracket looks like this:

```text
SyntaxError: '(' was never closed
```

Here's the program with both quotes and both brackets in place:

```python
print("Hello")
print("Asha")
print("Rahul")
```

> **Try it:** Type it and press **Run**. Then delete the last `)` on line 2 and run it again to see
> the bracket error for yourself. Put it back when you're done.
>
> You should see (before you delete anything):
>
> ```text
> Hello
> Asha
> Rahul
> ```

## Spaces at the start of a line

In Python, spaces at the start of a line matter. You'll see why later, when you learn `if` and
loops. For now, every line should start right at the left edge.

If a line starts with a space by mistake, you get this:

```text
IndentationError: unexpected indent
```

"Indent" means space at the start of a line. Delete the space and run it again.

```python
print("Roll number:", 21)
print("Attendance:", 82)
```

> **Try it:** Type this and press **Run**. Then add a space before the second `print`, run it again
> and read the error. Delete the space when you're done.
>
> You should see (before you add the space):
>
> ```text
> Roll number: 21
> Attendance: 82
> ```

## A simple way to fix any error

When you see an error, do these steps in order:

1. Read the **last line** of the error. What kind of error is it?
2. Go to the **line number** it gives.
3. Look at that line, and at the line just above it. The real mistake is sometimes one line
   earlier.
4. Fix **one** thing and press **Run** again.

Most beginner errors are one of these: a capital letter where there should be a small one, a
missing quote, a missing bracket, or a space at the start of a line.

## Your turn

Now solve the exercise: the starter program has three small mistakes. Find them one at a time,
using the steps above, until the output matches.

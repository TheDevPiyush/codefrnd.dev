---
slug: text-letter-by-letter
title: Text, letter by letter
section: Lists and text
minutes: 14
exercise: py1-count-vowels
---

A string is a lot like a list: it's a row of characters, one after another. So most of what you
just learned about lists works on strings too: indexes, slices, `len`, `in` and `for`.

## Indexing a string

Each character has an index, starting at 0, just like a list.

```python
name = "Priya"
print(name[0])
print(name[-1])
print(len(name))
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> P
> a
> 5
> ```

One difference from lists: you can't change a character in a string. `name[0] = "B"` gives a
`TypeError`. To change a string, you make a new one.

## Slicing a string

`s[a:b]` gives the characters from index `a` up to, but not including, `b`. Leave out `a` to start
at the beginning, or `b` to go to the end.

```python
roll = "2024CS017"
print(roll[:4])
print(roll[4:6])
print(roll[6:])
print(roll[::-1])
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 2024
> CS
> 017
> 710SC4202
> ```

`[::-1]` is a well-known trick: it gives the string reversed. (The third number in a slice is a
step, like in `range`. A step of `-1` walks backwards.)

## Looping over characters

`for` on a string visits each character in turn.

```python
word = "chai"
for ch in word:
    print(ch.upper())
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> C
> H
> A
> I
> ```

`ch.upper()` gives the capital letter. You'll see more of these string methods in the next
lesson.

## Checking characters with in

`in` on strings checks whether one piece of text appears inside another. That makes it easy to
check a character against a group of characters.

```python
message = input()
digits = 0
for ch in message:
    if ch in "0123456789":
        digits += 1
print(f"{digits} digits")
print("@" in message)
```

> **Try it:** Type this and press **Run**. Type `call 98765 43210 or mail asha@college.in` and press
> Enter.
>
> You should see:
>
> ```text
> call 98765 43210 or mail asha@college.in
> 10 digits
> True
> ```

`ch in "0123456789"` is `True` when `ch` is one of those characters. The same trick works for
vowels.

## Your turn

Now solve the exercise: read a line of text and count its vowels, both capital and small.

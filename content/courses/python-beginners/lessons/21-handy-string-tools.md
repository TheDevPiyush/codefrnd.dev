---
slug: handy-string-tools
title: Handy string tools
section: Lists and text
minutes: 14
exercise: py1-clean-name
---

Text from real people is messy. Extra spaces, random capital letters, commas in the wrong place.
Python strings come with methods that clean it up. Each one gives you a **new** string and leaves
the original alone.

## Capital and small letters

```python
name = "aSHA kUMAR"
print(name.upper())
print(name.lower())
print(name.title())
print("rahul".capitalize())
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ASHA KUMAR
> asha kumar
> Asha Kumar
> Rahul
> ```

`.title()` makes the first letter of every word capital. `.capitalize()` does it only for the very
first letter, and makes the rest small.

A handy use: to compare answers without caring about capitals, compare their `.lower()` versions.

## Removing spaces and replacing text

`.strip()` removes spaces from the start and the end. `.replace(old, new)` swaps every `old` for
`new`.

```python
city = "   Pune  "
print(f"[{city}]")
print(f"[{city.strip()}]")
phone = "98765-43210"
print(phone.replace("-", ""))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> [   Pune  ]
> [Pune]
> 9876543210
> ```

The square brackets in the f-string just make the spaces visible.

## Splitting and joining

`.split()` breaks a string into a list of words. `.split(",")` breaks it at commas instead.
`" ".join(list)` does the opposite: it glues a list of strings together, with `" "` between them.

```python
line = "chai,samosa,vada pav"
items = line.split(",")
print(items)
print(" + ".join(items))
words = "  too    many   spaces ".split()
print(" ".join(words))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> ['chai', 'samosa', 'vada pav']
> chai + samosa + vada pav
> too many spaces
> ```

The last two lines show a neat trick: `.split()` with nothing inside splits on any amount of
space, so splitting and joining again leaves exactly one space between words.

## Checking what's inside

Methods starting with `is` answer yes or no questions about a string.

```python
print("12345".isdigit())
print("12a45".isdigit())
print("Asha".isalpha())
print("roll2024".startswith("roll"))
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> True
> False
> True
> True
> ```

`.isdigit()` is useful before calling `int()`: if it's `False`, the text isn't a number, and `int`
would crash.

There are many more string methods. You don't need to remember them all. When you need one, search
for "python string methods", and you'll find the list.

## Your turn

Now solve the exercise: read a messily typed name and print it tidy, with single spaces and a
capital letter at the start of each word.

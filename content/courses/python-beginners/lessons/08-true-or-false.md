---
slug: true-or-false
title: True or false
section: Making decisions
minutes: 12
exercise: py1-can-vote
---

Programs make decisions all the time. Is the password right? Did the student pass? Is the battery
low? Every one of these starts with a question that has a yes or no answer. In Python, yes and no
are `True` and `False`.

## Asking a question with a comparison

A **comparison** checks two values and gives back `True` or `False`.

| Sign | Means                    |
| ---- | ------------------------ |
| `==` | is equal to              |
| `!=` | is not equal to          |
| `<`  | is less than             |
| `>`  | is greater than          |
| `<=` | is less than or equal to |
| `>=` | is greater than or equal |

```python
marks = 72
print(marks >= 40)
print(marks == 100)
print(marks != 100)
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> True
> False
> True
> ```

`True` and `False` are values, like numbers and strings. They're called **booleans**. Note the
capital `T` and `F`.

## = and == are different

This is the most common mix-up in programming, so it gets its own heading.

- `=` **stores** a value: `marks = 72` puts 72 in `marks`.
- `==` **asks** a question: `marks == 72` checks whether `marks` is 72.

```python
battery = 15
low = battery < 20
print("Battery low?", low)
print("Is it exactly 15?", battery == 15)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Battery low? True
> Is it exactly 15? True
> ```

The second line stores the answer of a comparison in a variable called `low`. A boolean can live in
a variable like any other value.

## Comparing text

`==` works on strings too. But it's exact: capital letters, small letters and spaces all count.

```python
answer = "Delhi"
print(answer == "Delhi")
print(answer == "delhi")
print("apple" < "banana")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> True
> False
> True
> ```

For Python, `"Delhi"` and `"delhi"` are different strings. `<` on strings compares them like a
dictionary does: `apple` comes before `banana`.

## Numbers that came from input

Remember, `input()` gives text. If you compare it without `int()`, you're comparing text with a
number, and they're never equal.

```python
marks = int(input())
print(marks >= 40)
```

> **Try it:** Type this and press **Run**. Type `35` and press Enter.
>
> You should see:
>
> ```text
> 35
> False
> ```

Run it again and type `40`. Now it's `True`, because `>=` includes 40 itself.

## Your turn

Now solve the exercise: read an age and print `True` if that person can vote (18 or older), or
`False` if not.

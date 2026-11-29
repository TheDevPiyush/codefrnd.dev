---
slug: variables
title: Variables
section: Values and variables
minutes: 12
exercise: py1-battery-left
---

So far, every value you printed was typed straight into `print`. Real programs need to remember
values and use them again later. For that, you use a **variable**.

## A name for a value

A variable is a name for a value. You give the value a name, and later you use the name to get the
value back.

```python
marks = 87
print(marks)
print("Asha scored", marks)
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 87
> Asha scored 87
> ```

The `=` sign stores the value on the right in the name on the left. Read `marks = 87` as "marks
is now 87".

Notice that `marks` has no quotes. With quotes, `"marks"` is just the word marks. Without quotes,
it's the variable, and Python uses the value inside it.

## Write it once, use it many times

Say a cup of chai costs 15 rupees. Instead of typing `15` everywhere, store it once:

```python
price = 15
print("1 chai:", price)
print("4 chai:", 4 * price)
print("10 chai:", 10 * price)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 1 chai: 15
> 4 chai: 60
> 10 chai: 150
> ```

Now the canteen raises the price. Change only the first line to `price = 18` and run it again.
Every line updates. That's the real power of a variable: change it in one place, and the whole
program follows.

## Changing a value

A variable can change. When you store a new value, the old one is gone.

```python
battery = 100
print("Morning:", battery)
battery = battery - 30
print("After class:", battery)
battery = battery - 25
print("Evening:", battery)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Morning: 100
> After class: 70
> Evening: 45
> ```

`battery = battery - 30` looks strange if you read `=` as "equals". Read it as Python does: first
work out the right side (`100 - 30` is `70`), then store that in `battery`.

## Good names

A variable name can use letters, digits and the underscore `_`. It can't start with a digit, and
it can't have spaces. Capital letters matter: `Marks` and `marks` are two different variables.

```text
SyntaxError: invalid decimal literal
```

That's what you get if a name starts with a digit, like `2nd_place`.

Pick names that say what the value is. `total_marks` tells the reader everything. `t` or `x`
tells them nothing. For two words, join them with `_`.

```python
total_marks = 450
subjects = 5
print("Average:", total_marks / subjects)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> Average: 90.0
> ```

## Your turn

Now solve the exercise: track a phone's battery as two apps use it up. Store the battery level in
a variable and change it step by step.

---
slug: maths-with-numbers
title: Maths with numbers
section: Values and variables
minutes: 15
exercise: py1-minutes-to-hours
---

You already know `+`, `-`, `*` and `/`. Python has three more maths operators. Two of them, `//`
and `%`, confuse almost everyone at first, and they're used everywhere. So let's take them slowly.

## Whole division and the remainder

17 samosas, shared equally between 5 friends. Each friend gets 3, and 2 are left over.

`//` gives the "each friend gets" part: division without the decimal. `%` gives the "left over"
part: the remainder.

```python
samosas = 17
friends = 5
print("Each gets:", samosas // friends)
print("Left over:", samosas % friends)
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Each gets: 3
> Left over: 2
> ```

Compare with `/`: `17 / 5` is `3.4`. `//` drops the `.4` and keeps the whole number `3`.

## Where % is useful

The remainder answers more questions than you'd think.

- `n % 2` is `0` when `n` is even and `1` when it's odd.
- `n % 10` is the last digit of `n`.
- `n // 10` is `n` with its last digit removed.

```python
n = 4729
print(n % 2)
print(n % 10)
print(n // 10)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 1
> 9
> 472
> ```

`4729` is odd, its last digit is `9`, and without that digit it's `472`. Try a few numbers of your
own.

## Powers and the order of maths

`**` means "to the power of". `2 ** 3` is `2 * 2 * 2`, which is `8`.

Python does maths in the same order you learned in school: `**` first, then `*`, `/`, `//` and
`%`, then `+` and `-`. When you want a different order, use brackets.

```python
print(2 ** 10)
print(40 + 50 / 2)
print((40 + 50) / 2)
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 1024
> 65.0
> 45.0
> ```

The second line divides first, so it's `40 + 25`. The third adds first, because of the brackets.
To find the average of two marks, you need the brackets.

## Showing two decimal places

Division can give long decimals, like `78.33333333333333`. Two ways to tidy it:

- `round(x, 2)` rounds the number to 2 decimal places.
- `f"{x:.2f}"` in an f-string shows exactly 2 decimal places, even when they're zeros.

```python
average = 235 / 3
print(average)
print(round(average, 2))
print(f"{average:.2f}")
print(f"{90.0:.2f}")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 78.33333333333333
> 78.33
> 78.33
> 90.00
> ```

Look at the last line. `round(90.0, 2)` would still print `90.0`, but `:.2f` always shows two
digits. That's why it's the one to use for money and marks.

## Your turn

Now solve the exercise: read a number of minutes and print it as hours and minutes. `//` and `%`
are all you need.

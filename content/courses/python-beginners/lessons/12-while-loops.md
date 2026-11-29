---
slug: while-loops
title: while loops
section: Loops
minutes: 14
exercise: py1-countdown
---

Say you want to print the numbers from 1 to 100. You could write 100 `print` lines. Or you could
tell Python once: "keep printing, and stop at 100". That's a **loop**, and it's where programs
start saving you real work.

## Repeat while it's true

A `while` loop looks like an `if`. The difference: after running its block, it goes back and asks
the question again. It keeps going as long as the answer is `True`.

```python
count = 1
while count <= 5:
    print(count)
    count = count + 1
print("Done")
```

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 2
> 3
> 4
> 5
> Done
> ```

Here's what happens, step by step:

1. `count` starts at 1. Is `1 <= 5`? Yes, so print 1 and add 1 to `count`.
2. Now `count` is 2. Is `2 <= 5`? Yes, so print 2 and add 1. And so on.
3. When `count` reaches 6, `6 <= 5` is `False`. The loop ends, and Python moves on to `Done`.

Each trip through the block is called one **round** of the loop.

## The three parts of a counting loop

Almost every counting loop has the same three parts:

- **Start:** give the counter its first value (`count = 1`).
- **Check:** the question that decides whether to go round again (`count <= 5`).
- **Step:** change the counter inside the loop (`count = count + 1`).

You can change any part. This one counts by 5, from 5 to 25:

```python
n = 5
while n <= 25:
    print(n)
    n = n + 5
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 5
> 10
> 15
> 20
> 25
> ```

`n = n + 5` is used so often that Python has a short way to write it: `n += 5`. The same works for
the others: `-=`, `*=`. From now on, you'll see `+=` a lot.

## Counting down

The step can go down too.

```python
seconds = 5
while seconds > 0:
    print(seconds)
    seconds -= 1
print("Time's up")
```

> **Try it:** Type this and press **Run**.
>
> You should see:
>
> ```text
> 5
> 4
> 3
> 2
> 1
> Time's up
> ```

## The loop that never ends

If you forget the step, the counter never changes, the question is always `True`, and the loop
runs forever. This is called an **infinite loop**.

```python
count = 1
while count <= 5:
    print(count)
```

This prints `1` again and again, without end. If it happens to you, press **Stop**. Then look for
the missing step, and check that it moves the counter towards the end, not away from it.

## Looping on input

The number of rounds can come from the person using the program.

```python
n = int(input())
i = 1
while i <= n:
    print(f"Lap {i}")
    i += 1
```

> **Try it:** Type this and press **Run**. Type `3` and press Enter.
>
> You should see:
>
> ```text
> 3
> Lap 1
> Lap 2
> Lap 3
> ```

Run it again and type `0`. The question `1 <= 0` is `False` from the very start, so the block never
runs at all. That's allowed.

## Your turn

Now solve the exercise: read a number and count down from it to 1, then print `Go!`.

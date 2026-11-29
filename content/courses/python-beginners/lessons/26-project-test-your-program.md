---
slug: project-test-your-program
title: "Project: test your own program"
section: Putting it together
minutes: 20
exercise: py1-split-the-bill
---

A program that works for one input isn't finished. Real users type strange things: zero, one
item, huge numbers, the same value twice. In this last lesson, you'll write a small program and
then try to break it on purpose, before anyone else does.

## The program: sharing a bill

Four friends eat out. The bill is 1000 rupees, and they split it equally. Here's a first version:

```python
total = int(input())
people = int(input())
share = total / people
print(f"Each pays {share:.2f}")
```

> **Try it:** Type this in the editor and press **Run**. Type `1000` and press Enter, then `4` and
> press Enter.
>
> You should see:
>
> ```text
> 1000
> 4
> Each pays 250.00
> ```

It works. But does it always work?

## Try to break it

Make a list of odd inputs and predict what should happen for each, before you run it.

- **The share isn't a whole number.** 1000 split 3 ways is 333.33. Fine, that's why we used
  `:.2f`.
- **Only one person.** They pay everything. Fine.
- **Zero people.** Dividing by zero is impossible. What does the program do?

```text
ZeroDivisionError: division by zero
```

The program crashes. A person would never split a bill between zero people, but a typo could do
it, and a crash is a bad answer.

## Fix it with a check

When you find an input that breaks the program, decide what the right answer is, then add a check
for it.

```python
total = int(input())
people = int(input())
if people <= 0:
    print("Need at least one person")
else:
    share = total / people
    print(f"Each pays {share:.2f}")
```

> **Try it:** Type this and press **Run**. Type `1000` and press Enter, then `0` and press Enter.
>
> You should see:
>
> ```text
> 1000
> 0
> Need at least one person
> ```

Now run it with `1000` and `3`, then `500` and `1`, to make sure the normal cases still work. After
every fix, test the old cases again, because fixes can break things too.

## The habit: edge cases

The odd inputs that sit at the edges, like zero, one, empty, the biggest, the smallest and ties,
are called **edge cases**. Bugs love them. Before you call any program finished, ask:

1. What if there's only one item, or none at all?
2. What if a value is 0, or negative?
3. What if two values are the same?
4. What if the numbers are very big?

The hidden tests in every exercise you've solved checked exactly these things. From now on, think
of them yourself, before you press **Submit**.

## Where to go from here

You've come a long way: from `print("Hello")` to planning, building and testing whole programs.

What comes next:

- **Practice.** The Puzzles and Drills pages have problems sorted by difficulty. A few each day will
  make all of this feel natural.
- **Python, the Next Step.** Dictionaries, handling errors with `try`, files, and solving harder
  problems step by step.

## Your turn

Now solve the last exercise: friends paid different amounts for a trip, and you'll work out who
owes money and who gets some back. Think about the edge cases before you submit.

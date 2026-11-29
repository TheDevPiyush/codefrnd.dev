---
slug: project-plan-before-you-code
title: "Project: plan before you code"
section: Putting it together
minutes: 20
exercise: py1-report-card
---

You now know enough Python to write real programs. The hard part is no longer the code, it's
knowing where to start. In this lesson, you'll build a cricket scorecard from start to end, the
way programmers actually do it: plan first, then build in small steps, running after each one.

## Step 0: plan on paper

Before typing anything, answer three questions.

**What comes in?** The number of batters, then one line per batter: name, runs and balls faced.

```text
3
Rohit 45 30
Virat 82 60
Gill 10 12
```

**What goes out?** Each batter with their strike rate (runs per 100 balls), then the team total and
the top scorer.

**What are the steps?** Read each batter. Work out the strike rate. Keep a running total. Keep the
top scorer so far. Print at the end.

Every step is something you've already learned. Planning turned a scary problem into a list of
small, familiar ones.

## Step 1: read and print each line

Start with the smallest thing that runs. Just read the input and show it back.

```python
n = int(input())
for i in range(n):
    parts = input().split()
    name = parts[0]
    runs = int(parts[1])
    balls = int(parts[2])
    print(name, runs, balls)
```

> **Try it:** Type this in the editor and press **Run**. Type `2`, then `Rohit 45 30` and
> `Virat 82 60`, pressing Enter after each.
>
> You should see:
>
> ```text
> 2
> Rohit 45 30
> Rohit 45 30
> Virat 82 60
> Virat 82 60
> ```

It looks silly, but it proves the reading works. If something is wrong, you find out now, in 7
lines, not later in 30.

## Step 2: a function for the strike rate

Strike rate is a small question with one answer, so it gets its own function.

```python
def strike_rate(runs, balls):
    return runs / balls * 100

n = int(input())
for i in range(n):
    parts = input().split()
    name = parts[0]
    runs = int(parts[1])
    balls = int(parts[2])
    print(f"{name}: {runs} ({balls}) SR {strike_rate(runs, balls):.2f}")
```

> **Try it:** Type this and press **Run**. Type `2`, then `Rohit 45 30` and `Virat 82 60`, pressing
> Enter after each.
>
> You should see:
>
> ```text
> 2
> Rohit 45 30
> Rohit: 45 (30) SR 150.00
> Virat 82 60
> Virat: 82 (60) SR 136.67
> ```

## Step 3: the total and the top scorer

Now add the patterns from the loops section: a running total, and the best so far. For the top
scorer, keep both the best runs and the name that goes with them.

```python
def strike_rate(runs, balls):
    return runs / balls * 100

n = int(input())
total = 0
best_runs = -1
best_name = ""
for i in range(n):
    parts = input().split()
    name = parts[0]
    runs = int(parts[1])
    balls = int(parts[2])
    print(f"{name}: {runs} ({balls}) SR {strike_rate(runs, balls):.2f}")
    total += runs
    if runs > best_runs:
        best_runs = runs
        best_name = name
print(f"Total: {total}")
print(f"Top scorer: {best_name}")
```

> **Try it:** Type this and press **Run**. Type `3`, then `Rohit 45 30`, `Virat 82 60` and
> `Gill 10 12`, pressing Enter after each.
>
> You should see:
>
> ```text
> 3
> Rohit 45 30
> Rohit: 45 (30) SR 150.00
> Virat 82 60
> Virat: 82 (60) SR 136.67
> Gill 10 12
> Gill: 10 (12) SR 83.33
> Total: 137
> Top scorer: Virat
> ```

Why does `best_runs` start at `-1`? So that even a batter with 0 runs beats it, and `best_name` is
never left empty. Because the check is `>` and not `>=`, if two batters tie, the first one keeps
the top spot.

## What just happened

You never wrote the whole program at once. Each step added a few lines to something that already
worked, and you ran it every time. When something breaks, you know it's in the lines you just
added. That habit will save you more time than any Python trick.

## Your turn

Now solve the exercise: a report card. Plan it the same way: what comes in, what goes out, what are
the steps. Your `grade` function from lesson 23 will come in handy.

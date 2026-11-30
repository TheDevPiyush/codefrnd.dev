---
slug: project-plan-before-you-code
title: "Project: plan before you code"
section: Putting it together
minutes: 20
exercise: c1-canteen-bill
---

You know enough C now to build complete programs. The hard part of a bigger program isn't the
syntax, it's knowing where to start. This lesson shows a way that works: plan on paper, then build
in small steps and run after each one.

The program: a class attendance report. For each student, read their roll number and the days
they were present, print their percentage, and mark who is below 75%. At the end, say how many are
short.

## Step 0: plan

Before writing code, write down three things.

**Input.** The first line has the number of working days and the number of students. Then one line
per student: roll number and days present.

```text
40 3
11 36
12 28
13 31
```

**Output.** One line per student, then a summary:

```text
Roll 11: 90.00%
Roll 12: 70.00% SHORT
Roll 13: 77.50%
Short of attendance: 1
```

**Steps.** In plain words: read days and students; for each student, read a line, work out the
percentage, print it, and if it's under 75, add SHORT and count them; at the end, print the count.

With this on paper, each step becomes a few lines of code.

## Step 1: read and echo

First, just read the input and print it back. It sounds too simple, but it proves the reading is
right before anything depends on it.

```c
#include <stdio.h>

int main(void) {
    int days, students;
    scanf("%d %d", &days, &students);
    for (int i = 0; i < students; i++) {
        int roll, present;
        scanf("%d %d", &roll, &present);
        printf("Roll %d: %d of %d\n", roll, present, days);
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `40 3` and press Enter, then `11 36`,
> `12 28` and `13 31`, pressing Enter after each.
>
> You should see:
>
> ```text
> 40 3
> 11 36
> 12 28
> 13 31
> Roll 11: 36 of 40
> Roll 12: 28 of 40
> Roll 13: 31 of 40
> ```

## Step 2: a function for the percentage

The percentage is a small calculation with a trap (whole number division), so it gets its own
function. Then `main` only has to call it.

```c
#include <stdio.h>

double percentage(int present, int days) {
    return (double) present * 100 / days;
}

int main(void) {
    int days, students;
    scanf("%d %d", &days, &students);
    for (int i = 0; i < students; i++) {
        int roll, present;
        scanf("%d %d", &roll, &present);
        printf("Roll %d: %.2f%%\n", roll, percentage(present, days));
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `40 3` and press Enter, then `11 36`,
> `12 28` and `13 31`, pressing Enter after each.
>
> You should see:
>
> ```text
> 40 3
> 11 36
> 12 28
> 13 31
> Roll 11: 90.00%
> Roll 12: 70.00%
> Roll 13: 77.50%
> ```

## Step 3: decide, and count

Now the decision and the count. A counter starts at 0 before the loop, as always.

```c
#include <stdio.h>

double percentage(int present, int days) {
    return (double) present * 100 / days;
}

int main(void) {
    int days, students;
    scanf("%d %d", &days, &students);
    int short_count = 0;
    for (int i = 0; i < students; i++) {
        int roll, present;
        scanf("%d %d", &roll, &present);
        double p = percentage(present, days);
        printf("Roll %d: %.2f%%", roll, p);
        if (p < 75) {
            printf(" SHORT");
            short_count++;
        }
        printf("\n");
    }
    printf("Short of attendance: %d\n", short_count);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `40 3` and press Enter, then `11 36`,
> `12 28` and `13 31`, pressing Enter after each.
>
> You should see:
>
> ```text
> 40 3
> 11 36
> 12 28
> 13 31
> Roll 11: 90.00%
> Roll 12: 70.00% SHORT
> Roll 13: 77.50%
> Short of attendance: 1
> ```

## What just happened

Three steps, each one small and run before moving on. When something went wrong, you'd know it was
in the few lines you just added. That's the whole trick, and it works for programs of any size:
plan the input, output and steps, then build one step at a time.

## Your turn

Now solve the exercise: a canteen bill from item codes and quantities. Plan it on paper first:
input, output, steps.

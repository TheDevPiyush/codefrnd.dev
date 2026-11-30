---
slug: arrays-and-functions
title: Arrays and functions
section: Functions
minutes: 15
exercise: c1-marks-report
---

Real programs split the work into small functions, each with one job: read the data, add it up,
find the best. With arrays, there's one thing to know first: how to pass an array to a function.

## Passing an array

Write the parameter as `int a[]`, and pass the array's size as a second parameter. A function
can't find out an array's size on its own, so you always send it along.

```c
#include <stdio.h>

int total(int a[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += a[i];
    }
    return sum;
}

int main(void) {
    int week[7] = {120, 80, 0, 150, 90, 60, 200};
    int sum = total(week, 7);
    printf("Spent this week: %d\n", sum);
    printf("Per day: %.2f\n", (double) sum / 7);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Spent this week: 700
> Per day: 100.00
> ```

You pass the array by its name, `week`, with no brackets.

## A function can change the array

Remember: an array's name is the address of its first box. So the function works on **your**
array, not a copy, and anything it changes stays changed.

```c
#include <stdio.h>

void add_grace(int a[], int n, int extra) {
    for (int i = 0; i < n; i++) {
        a[i] += extra;
        if (a[i] > 100) {
            a[i] = 100;
        }
    }
}

int main(void) {
    int marks[4] = {38, 72, 99, 55};
    add_grace(marks, 4, 3);
    for (int i = 0; i < 4; i++) {
        printf("%d ", marks[i]);
    }
    printf("\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 41 75 100 58
> ```

## Functions working together

Splitting a problem into functions makes each part small enough to get right, and `main` reads
like a list of steps. A function can call other functions too.

```c
#include <stdio.h>

void read_values(int a[], int n) {
    for (int i = 0; i < n; i++) {
        scanf("%d", &a[i]);
    }
}

int index_of_max(int a[], int n) {
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] > a[best]) {
            best = i;
        }
    }
    return best;
}

int main(void) {
    int n;
    scanf("%d", &n);
    int runs[50];
    read_values(runs, n);
    int best = index_of_max(runs, n);
    printf("Best: %d runs in match %d\n", runs[best], best + 1);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `5` and press Enter, then type
> `34 71 12 71 50` and press Enter.
>
> You should see:
>
> ```text
> 5
> 34 71 12 71 50
> Best: 71 runs in match 2
> ```

Each function has a name that says what it does, so `main` is easy to follow without reading
inside them. When a function gets long or does two jobs, split it.

## Your turn

Now solve the exercise: a marks report with a total, an average and the topper, built from small
functions.

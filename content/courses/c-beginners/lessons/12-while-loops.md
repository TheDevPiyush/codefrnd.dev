---
slug: while-loops
title: while loops
section: Loops
minutes: 15
exercise: c1-reverse-number
---

Printing 1 to 5 with five `printf`s is fine. Printing 1 to 1000 isn't. A **loop** runs the same
lines again and again, as long as a condition stays true.

## while

```c
#include <stdio.h>

int main(void) {
    int count = 1;
    while (count <= 5) {
        printf("%d\n", count);
        count++;
    }
    printf("Done\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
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

`while` looks like `if`: a condition in brackets, then a block. The difference is that after the
block runs, C goes back up and checks the condition **again**. It keeps going until the condition is
false, then carries on after the `}`.

## Start, check, step

Almost every loop has three parts. Get one wrong and the loop misbehaves.

1. **Start**: `int count = 1;` sets things up before the loop.
2. **Check**: `count <= 5` decides whether to go round again.
3. **Step**: `count++;` changes something, so the check is false one day.

Forget the step and `count` stays 1 forever. The loop never ends. That's an **infinite loop**. If
your program seems stuck and prints the same thing again and again, press **Stop** and look for
the missing step.

```c
#include <stdio.h>

int main(void) {
    int seconds = 10;
    while (seconds > 0) {
        printf("%d ", seconds);
        seconds -= 2;
    }
    printf("Launch\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 10 8 6 4 2 Launch
> ```

The step can be anything that moves towards the end: here it counts down in twos.

## Taking a number apart

A `while` loop with `% 10` and `/ 10` takes a number apart one digit at a time. `n % 10` is the
last digit, and `n / 10` removes it. When `n` reaches 0, there are no digits left.

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int digits = 0;
    while (n > 0) {
        printf("Last digit: %d\n", n % 10);
        n = n / 10;
        digits++;
    }
    printf("Digits: %d\n", digits);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `4071` and press Enter.
>
> You should see:
>
> ```text
> 4071
> Last digit: 1
> Last digit: 7
> Last digit: 0
> Last digit: 4
> Digits: 4
> ```

You'll use this trick often: sum of digits, reversing a number, checking for a palindrome.

## Your turn

Now solve the exercise: print a number with its digits in reverse order.

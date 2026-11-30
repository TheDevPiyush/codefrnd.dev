---
slug: and-or-not
title: "&&, || and !"
section: Making decisions
minutes: 15
exercise: c1-scholarship
---

Some decisions depend on more than one thing. You get a discount if you're a student **and** it's
a weekday. The shop is closed if it's Sunday **or** a holiday. C joins conditions with `&&`, `||`
and `!`.

## && means "and"

`a && b` is true only when **both** sides are true.

```c
#include <stdio.h>

int main(void) {
    int marks, attendance;
    scanf("%d %d", &marks, &attendance);
    if (marks >= 40 && attendance >= 75) {
        printf("Promoted\n");
    } else {
        printf("Not promoted\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `68 70` and press Enter.
>
> You should see:
>
> ```text
> 68 70
> Not promoted
> ```

Good marks, but attendance is under 75, so the whole condition is false. Try `68 80`.

## Ranges

To check if a number is **between** two values, use `&&` with two comparisons. You can't write
`18 <= age <= 60` like in maths: C reads it in a different way and gets it wrong without any error.

```c
#include <stdio.h>

int main(void) {
    int age = 25;
    if (age >= 18 && age <= 60) {
        printf("Can donate blood\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Can donate blood
> ```

## || means "or"

`a || b` is true when **at least one** side is true.

```c
#include <stdio.h>

int main(void) {
    char day = 'S';
    int holiday = 0;
    if (day == 'S' || holiday) {
        printf("Shop closed\n");
    } else {
        printf("Shop open\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Shop closed
> ```

## ! means "not"

`!` flips a condition: `!(a > b)` is true when `a > b` is false. You'll mostly use it with
yes-or-no variables like `holiday`: `!holiday` reads as "not a holiday".

```c
#include <stdio.h>

int main(void) {
    int holiday = 0;
    int raining = 1;
    if (!holiday && !raining) {
        printf("Cricket practice today\n");
    } else {
        printf("No practice\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> No practice
> ```

## C stops early

C reads `&&` and `||` from left to right and stops as soon as it knows the answer. In `a && b`, if
`a` is false, the whole thing is false, so `b` isn't even checked. This is called
**short-circuiting**, and it's handy: `count > 0 && total / count > 50` never divides by zero,
because the division only happens when `count > 0`.

## Your turn

Now solve the exercise: decide if a student gets a scholarship, from their marks, family income
and attendance.

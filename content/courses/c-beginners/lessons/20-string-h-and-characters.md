---
slug: string-h-and-characters
title: string.h and characters
section: Arrays and text
minutes: 15
exercise: c1-password-check
---

Because strings are arrays, some things that look simple don't work with them: you can't compare
two strings with `==` or copy one with `=`. `string.h` has functions for that, and `ctype.h` has
small helpers for single characters.

## Comparing strings with strcmp

`==` on two arrays compares **where they are in memory**, not the letters, so it's almost always
false. Use `strcmp(a, b)` instead. It gives back **0 when the strings are the same**.

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char answer[20];
    scanf("%19s", answer);
    if (strcmp(answer, "Delhi") == 0) {
        printf("Correct\n");
    } else {
        printf("Wrong, it's Delhi\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `Delhi` and press Enter.
>
> You should see:
>
> ```text
> Delhi
> Correct
> ```

Run it again with `delhi`. Capitals count, so it's wrong. The `== 0` is easy to forget: on its
own, `if (strcmp(a, b))` is true when the strings are **different**.

## Copying and joining

`strcpy(to, from)` copies a string, and `strcat(to, more)` adds one to the end of another. The
array you write into must be big enough for the result and its `'\0'`.

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char full[40];
    strcpy(full, "Rahul");
    strcat(full, " ");
    strcat(full, "Verma");
    printf("%s (%d characters)\n", full, (int) strlen(full));
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Rahul Verma (11 characters)
> ```

## Checking each character

`ctype.h` has questions you can ask about one character: `isdigit(c)`, `isalpha(c)` (a letter),
`isupper(c)`, `islower(c)`, `isspace(c)`. Each gives back true (not 0) or false (0). Loop over the
string until `'\0'` and ask about each one.

```c
#include <stdio.h>
#include <ctype.h>

int main(void) {
    char text[] = "Room 204, Block B";
    int letters = 0, digits = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isalpha(text[i])) {
            letters++;
        } else if (isdigit(text[i])) {
            digits++;
        }
    }
    printf("Letters: %d, digits: %d\n", letters, digits);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Letters: 10, digits: 3
> ```

`char text[] = "..."` lets C work out the size from the text, including the `'\0'`.

## Changing case

`toupper(c)` gives back the capital version of a letter, and `tolower(c)` the small one. Anything
that isn't a letter comes back unchanged.

```c
#include <stdio.h>
#include <ctype.h>

int main(void) {
    char shout[] = "chai is ready!";
    for (int i = 0; shout[i] != '\0'; i++) {
        shout[i] = toupper(shout[i]);
    }
    printf("%s\n", shout);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> CHAI IS READY!
> ```

## Your turn

Now solve the exercise: check a password against four rules and say which ones it misses.

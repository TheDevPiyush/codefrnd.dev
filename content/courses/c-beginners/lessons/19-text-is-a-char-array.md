---
slug: text-is-a-char-array
title: Text is a char array
section: Arrays and text
minutes: 15
exercise: c1-name-tag
---

C has no special type for text. A piece of text, called a **string**, is just an array of `char`s,
with one hidden extra character at the end to mark where it stops.

## A string is chars in a row

```c
#include <stdio.h>

int main(void) {
    char city[10] = "Pune";
    printf("%s\n", city);
    printf("First letter: %c\n", city[0]);
    city[0] = 'D';
    printf("%s\n", city);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Pune
> First letter: P
> Dune
> ```

`char city[10]` makes room for up to 10 characters. `"Pune"` fills the first boxes: `city[0]` is
`'P'`, `city[1]` is `'u'`, and so on. `%s` prints the whole string, and since it's an array, you can
change one letter by its index.

Double quotes `"Pune"` are a string. Single quotes `'P'` are one character. They're different
things in C.

## The hidden '\0'

How does `printf` know where `"Pune"` ends inside 10 boxes? After the last letter, C stores a
special character `'\0'` (a zero), and everything that reads a string stops there. So `"Pune"`
takes **5** boxes: `P`, `u`, `n`, `e`, `\0`.

```c
#include <stdio.h>

int main(void) {
    char word[10] = "Pune";
    int count = 0;
    while (word[count] != '\0') {
        count++;
    }
    printf("%s has %d letters\n", word, count);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Pune has 4 letters
> ```

This loop counts letters until it meets `'\0'`. Always leave room for it: a 10-letter word needs
an array of at least 11.

## Reading one word

`scanf` with `%s` reads one word: it stops at a space. There's no `&` this time, because an array's
name already tells `scanf` where the boxes are. Put the size minus one between `%` and `s`, so a
long word can't overflow the array.

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[20];
    scanf("%19s", name);
    printf("Hello %s\n", name);
    printf("Your name has %d letters\n", (int) strlen(name));
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `Priya` and press Enter.
>
> You should see:
>
> ```text
> Priya
> Hello Priya
> Your name has 5 letters
> ```

`strlen` from `string.h` does what our loop did: it counts the characters before `'\0'`. It gives
back a special kind of whole number, so we write `(int)` before it to print it with `%d`.

## Reading a whole line

For text with spaces, like a full name, use `fgets`. It reads the whole line, including the Enter
at the end, which arrives as a `'\n'` character. Usually you remove that `'\n'` straight away.

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[100];
    fgets(line, sizeof line, stdin);
    int len = strlen(line);
    if (len > 0 && line[len - 1] == '\n') {
        line[len - 1] = '\0';
        len--;
    }
    printf("[%s] has %d characters\n", line, len);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `Asha Kumari Rao` and press Enter.
>
> You should see:
>
> ```text
> Asha Kumari Rao
> [Asha Kumari Rao] has 15 characters
> ```

`fgets(line, sizeof line, stdin)` means "read a line into `line`, at most as much as fits, from the
keyboard (`stdin`)". `sizeof line` is the array's size, 100. The `if` replaces the last character
with `'\0'` when it's a `'\n'`, which cuts the string one character earlier.

## Your turn

Now solve the exercise: read a full name and print it in a box that fits it exactly.

---
slug: compile-errors
title: Compile errors
section: Getting started
minutes: 15
exercise: c1-fix-the-bugs
---

Sooner or later you'll press **Run** and get an error instead of your output. Every programmer does,
every day. This lesson shows you how to read C's error messages, so they help you instead of
scaring you.

## The compiler checks first

Remember from lesson 1: before anything runs, the compiler reads your whole file. If it finds a
mistake, it stops and runs **nothing**, not even the lines that were fine. That's a **compile
error**.

Here's a program missing the `;` at the end of line 4:

```c
#include <stdio.h>

int main(void) {
    printf("Hello\n")
    return 0;
}
```

You'll see something like:

```text
main.c: In function 'main':
main.c:4:22: error: expected ';' before 'return'
    4 |     printf("Hello\n")
      |                      ^
      |                      ;
    5 |     return 0;
```

## Reading the message

Every compile error has the same parts:

1. `main.c:4:22` is the file, the **line number** (4) and the position in the line (22). Go to
   that line first.
2. After `error:` is what the compiler expected or didn't understand.
3. The copied line with a `^` under it points at the exact spot. Here gcc even shows the `;` it
   wanted.

Here's the fixed program:

```c
#include <stdio.h>

int main(void) {
    printf("Hello\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Then delete the `;` after `printf(...)` and
> run it again to see the error for yourself. Put it back when you're done.
>
> You should see (with the `;`):
>
> ```text
> Hello
> ```

## Missing quotes and braces

A missing closing quote gives `missing terminating " character`. A missing `}` at the end gives
`expected declaration or statement at end of input`, pointing at the last line, even though the
brace is missing somewhere earlier. When you see that one, count your `{` and `}`.

## A missing #include

If you forget `#include <stdio.h>`, the compiler doesn't know what `printf` is:

```text
main.c:2:5: error: implicit declaration of function 'printf'
```

"Implicit declaration" is a long way of saying "I've never heard of this function". It also
appears when you misspell a name, like `prinft`. C is **case sensitive** too: `Printf` and
`printf` are different words.

```c
#include <stdio.h>

int main(void) {
    printf("Roll number: %d\n", 21);
    printf("Attendance: %d%%\n", 82);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Then change `printf` to `Printf` on one
> line, run it, and read the error. Change it back when you're done.
>
> You should see (before you change anything):
>
> ```text
> Roll number: 21
> Attendance: 82%
> ```

## A simple way to fix any error

1. Find the **first** error. One mistake can cause several messages, and fixing the first often
   fixes the rest.
2. Go to its line number. Look at that line, and at the line just above it. A missing `;` is
   often reported on the **next** line.
3. Fix **one** thing, then press **Run** again.

Most beginner errors are a missing `;`, a missing quote or brace, or a misspelled name.

## Your turn

Now solve the exercise: the starter program has three small mistakes. Fix them one at a time, using
the error messages, until it compiles and prints the bill.

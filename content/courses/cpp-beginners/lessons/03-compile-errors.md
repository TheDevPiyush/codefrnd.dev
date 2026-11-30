---
slug: compile-errors
title: Compile errors
section: Getting started
minutes: 15
exercise: cpp1-fix-the-bugs
---

Sooner or later you'll press **Run** and get an error instead of your output. Every programmer does,
every day. This lesson shows you how to read C++'s error messages, so they help you instead of
scaring you.

## The compiler checks first

Remember from lesson 1: before anything runs, the compiler reads your whole file. If it finds a
mistake, it stops and runs **nothing**, not even the lines that were fine. That's a **compile
error**.

Here's a program missing the `;` at the end of line 5:

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello" << endl
    return 0;
}
```

You'll see something like:

```text
main.cpp: In function 'int main()':
main.cpp:5:28: error: expected ';' before 'return'
    5 |     cout << "Hello" << endl
      |                            ^
      |                            ;
```

## Reading the message

Every compile error has the same parts:

1. `main.cpp:5:28` is the file, the **line number** (5) and the position in the line (28). Go to
   that line first.
2. After `error:` is what the compiler expected or didn't understand.
3. The copied line with a `^` under it points at the exact spot. Here g++ even shows the `;` it
   wanted.

Here's the fixed program:

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Then delete the `;` after `endl` and run it
> again to see the error for yourself. Put it back when you're done.
>
> You should see (with the `;`):
>
> ```text
> Hello
> ```

## "was not declared in this scope"

This is the message you'll see most. It means the compiler has never heard of a name. Usually it's
one of three things:

- a spelling or capital letter mistake: `Cout` instead of `cout` (C++ is **case sensitive**);
- a variable used before the line that makes it;
- a missing `#include` or `using namespace std;`, so `cout` or `string` isn't known.

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Roll number: " << 21 << endl;
    cout << "Attendance: " << 82 << "%" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Then change `cout` to `Cout` on one line,
> run it, and read the error. Change it back when you're done.
>
> You should see (before you change anything):
>
> ```text
> Roll number: 21
> Attendance: 82%
> ```

## Long messages

C++ error messages can be very long, especially when you use a value of the wrong type. Don't read
all of it. Find the first line that says `error:` and look at its line number. The rest is usually
the compiler explaining where it got confused.

## A simple way to fix any error

1. Find the **first** error. One mistake can cause several messages, and fixing the first often
   fixes the rest.
2. Go to its line number. Look at that line, and at the line just above it. A missing `;` is often
   reported on the **next** line.
3. Fix **one** thing, then press **Run** again.

Most beginner errors are a missing `;`, a missing quote or brace, or a misspelled name.

## Your turn

Now solve the exercise: the starter program has three small mistakes. Fix them one at a time, using
the error messages, until it compiles and prints the bill.

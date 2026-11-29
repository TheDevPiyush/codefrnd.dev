---
slug: compile-errors
title: Compile errors
section: Getting started
minutes: 15
exercise: java1-fix-the-bugs
---

Sooner or later you'll press **Run** and get an error instead of your output. Every programmer does,
every day. Java is strict, and that's a good thing: it finds many mistakes before your program even
starts. This lesson shows you how to read its messages.

## Java checks first, then runs

Remember compiling from lesson 1: before running anything, Java checks your whole program. If it
finds a mistake, it stops and runs **nothing**, not even the lines that were fine. That's a
**compile error**.

Here's a program missing a `;` at the end of line 3:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello")
    }
}
```

You'll see:

```text
Main.java:3: error: ';' expected
        System.out.println("Hello")
                                   ^
1 error
```

## Reading the message

Every compile error has the same parts:

1. `Main.java:3` is the file and the **line number**. Go there first.
2. After `error:` is what Java expected or didn't understand.
3. The copied line with a `^` under it points at the exact spot.
4. The last line says how many errors there are.

Here's the fixed program:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Then delete the `;` and run it again to see
> the error for yourself. Put it back when you're done.
>
> You should see (with the `;`):
>
> ```text
> Hello
> ```

## Missing quotes and braces

A missing closing quote gives:

```text
Main.java:3: error: unclosed string literal
```

A missing `}` usually gives `reached end of file while parsing`, pointing at the last line, even
though the brace is missing somewhere earlier. When you see that one, count your `{` and `}`.

## Capital letters matter

Java is **case sensitive**: `System` and `system` are different words. Write `system.out.println`
and you get:

```text
Main.java:3: error: package system does not exist
```

The message looks strange, but the `^` points right at `system`. Other common ones are `String`
(capital S), `println` (all small) and `Main` (capital M).

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Roll number: " + 21);
        System.out.println("Attendance: " + 82 + "%");
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Then change `System` to `system` on one line,
> run it, and read the error. Change it back when you're done.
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
2. Go to its line number. Look at that line, and at the line just above it.
3. Fix **one** thing, then press **Run** again.

Most beginner errors are a missing `;`, a missing quote or brace, or a wrong capital letter.

## Your turn

Now solve the exercise: the starter program has three small mistakes. Fix them one at a time, using
the error messages, until it compiles and prints the bill.

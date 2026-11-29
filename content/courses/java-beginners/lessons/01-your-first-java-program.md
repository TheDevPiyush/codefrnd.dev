---
slug: your-first-java-program
title: Your first Java program
section: Getting started
minutes: 12
code: |
  public class Main {
      public static void main(String[] args) {
          System.out.println("Hello");
      }
  }
---

A program is a list of instructions for the computer. You write them, and the computer follows them
exactly, one by one. Java is one of the most used languages in the world: Android apps, bank
systems and huge websites run on it.

Java asks for a bit more writing than some languages, even for a tiny program. That can look scary
at first. This lesson shows you which parts matter now, and which parts you can treat as a frame
for the moment.

## The editor and the Run button

Next to this lesson is an editor, with a program already in it:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}
```

> **Try it:** Press **Run**.
>
> You should see:
>
> ```text
> Hello
> ```

When you press **Run**, Java first checks and translates your whole program. This step is called
**compiling**. Then it runs it. Anything your program prints appears in the output area below the
editor.

## The frame and the picture

Think of the program as a picture in a frame.

The frame is these lines:

```text
public class Main {
    public static void main(String[] args) {

    }
}
```

Every program in this course has this frame. `main` is where Java starts running. For now, you
don't need to know what `public`, `static`, `void` or `String[] args` mean. You'll understand all of
them by the end of the course. Just copy the frame and leave it alone.

The picture is what goes **inside** `main`: your instructions. That's where you'll work.

## Printing text

`System.out.println` prints a line. You put what you want to print inside the brackets. Text goes
inside double quotes. Java calls a piece of text a **String**.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Good morning, Asha");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Good morning, Asha
> ```

Put your own name in place of `Asha` and run it again.

## Many lines, top to bottom

Java runs the lines inside `main` from top to bottom. Each instruction ends with a semicolon `;`,
like a full stop at the end of a sentence.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Wake up");
        System.out.println("Drink chai");
        System.out.println("Go to class");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Wake up
> Drink chai
> Go to class
> ```

Move the `"Drink chai"` line to the top and run it again. The output follows the order of the lines.

## Braces and spaces

The curly braces `{ }` group lines together. Every `{` needs a matching `}`. The frame has two
pairs: one for `class Main`, one for `main`.

The spaces at the start of lines don't matter to Java. They're there for people, so you can see at
a glance what's inside what. Keep them tidy anyway: messy code is hard to fix.

## What you can do now

You can write a Java program that prints lines of text. In the next lesson, you'll print numbers
and let Java do some maths.

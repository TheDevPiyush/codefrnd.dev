---
slug: reading-input
title: Reading input
section: Values and types
minutes: 15
exercise: java1-hello-city
---

Your programs so far printed the same thing every time. Now they'll ask for input and use the
answer. In Java, you read input with a **Scanner**.

## Making a Scanner

A Scanner reads what the person types. It needs one line at the very top of the file, and one line
inside `main`:

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        System.out.println("Hello " + name);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. The program waits. Click the output area,
> type `Asha` and press Enter.
>
> You should see:
>
> ```text
> Asha
> Hello Asha
> ```

`import java.util.Scanner;` tells Java where to find Scanner. `Scanner sc = new Scanner(System.in);`
makes one, called `sc`, that reads from the keyboard (`System.in`). Make it once, at the start of
`main`, and use it for all your input.

## Reading numbers

Scanner has a method for each type. `nextInt()` reads a whole number, `nextDouble()` a decimal.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Age: ");
        int age = sc.nextInt();
        System.out.println("Next year you'll be " + (age + 1));
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `19` and press Enter.
>
> You should see:
>
> ```text
> Age: 19
> Next year you'll be 20
> ```

The `print("Age: ")` is a **prompt**: it tells the person what to type. Using `print` instead of
`println` keeps the answer on the same line.

If someone types `nineteen`, `nextInt` can't read it as a number, and the program stops with an
`InputMismatchException`.

## next and nextLine

There are two ways to read text:

- `next()` reads one **word**: it stops at a space.
- `nextLine()` reads the whole **line**, spaces and all.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String first = sc.next();
        String rest = sc.nextLine();
        System.out.println("First word: " + first);
        System.out.println("Rest:" + rest);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `Asha Kumari Rao` and press Enter.
>
> You should see:
>
> ```text
> Asha Kumari Rao
> First word: Asha
> Rest: Kumari Rao
> ```

## The nextInt then nextLine trap

This one confuses everyone once. `nextInt()` reads the number but **not** the Enter after it. If
you call `nextLine()` next, it reads that leftover Enter and gives you an empty String.

The fix: after `nextInt()`, call `sc.nextLine();` once on its own to use up the rest of the line,
then read the real line.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int roll = sc.nextInt();
        sc.nextLine();
        String name = sc.nextLine();
        System.out.println(roll + ": " + name);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `21` and press Enter, then
> `Priya Iyer` and press Enter.
>
> You should see:
>
> ```text
> 21
> Priya Iyer
> 21: Priya Iyer
> ```

Delete the `sc.nextLine();` line and run it again with the same input. The name comes out empty.

## Input in exercises

From now on, exercises give your program input, like a person typing. The checker types the answers
and compares what your program prints. So in exercises, **don't print prompts** like `"Age: "`.
Just read.

## Your turn

Now solve the exercise: read a name and a city, then print a sentence with both.

---
slug: returning-values
title: Returning values
section: Methods
minutes: 15
exercise: java1-electricity-bill
---

`Math.max(78, 91)` doesn't print anything. It **gives back** 91, and you decide what to do with it.
Methods that work something out should do the same: `return` their answer.

## return

Instead of `void`, write the type of the value the method gives back. Then `return` it.

```java
public class Main {
    static int area(int length, int width) {
        return length * width;
    }

    public static void main(String[] args) {
        int room = area(12, 10);
        System.out.println(room);
        System.out.println(area(3, 4) + area(5, 5));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 120
> 37
> ```

The call `area(3, 4)` **becomes** the value 12, so you can store it, print it or do maths with it.

If you forget the `return`, Java won't compile: `missing return statement`. A method that promises
an `int` must always give one back.

## Any type can be returned

```java
public class Main {
    static double average(int a, int b, int c) {
        return (a + b + c) / 3.0;
    }

    static String grade(int marks) {
        if (marks >= 75) {
            return "Distinction";
        }
        if (marks >= 40) {
            return "Pass";
        }
        return "Fail";
    }

    public static void main(String[] args) {
        System.out.printf("%.2f%n", average(78, 91, 65));
        System.out.println(grade(91) + ", " + grade(52) + ", " + grade(18));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 78.00
> Distinction, Pass, Fail
> ```

`return` ends the method straight away. In `grade`, once a `return` runs, the lines below it are
skipped, so no `else` is needed.

Dividing by `3.0` instead of `3` keeps the decimals, as in lesson 7.

## Methods that answer yes or no

A method returning `boolean` reads beautifully inside an `if`.

```java
public class Main {
    static boolean isEven(int n) {
        return n % 2 == 0;
    }

    public static void main(String[] args) {
        for (int n = 1; n <= 6; n++) {
            if (isEven(n)) {
                System.out.print(n + " ");
            }
        }
        System.out.println();
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 2 4 6
> ```

`return n % 2 == 0;` returns the comparison itself, which is already `true` or `false`.

## Return, don't print

A method that prints its answer can only ever print it. A method that returns its answer can be
used anywhere: in maths, in an `if`, in another method. So the rule is: methods that **work
something out** return it, and `main` does the printing.

## Your turn

Now solve the exercise: write a method that works out an electricity bill using slab rates.

---
slug: maths-with-numbers
title: Maths with numbers
section: Values and types
minutes: 15
exercise: java1-seconds-to-time
---

Java does maths a little differently from your calculator. The type of the numbers decides the type
of the answer, and that matters most for division.

## Dividing two ints

When both sides are `int`, `/` gives an `int`. The decimal part is simply thrown away.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(7.0 / 2);
        System.out.println(7 % 2);
        System.out.println(17 / 5 + " each, " + 17 % 5 + " left over");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 3
> 3.5
> 1
> 3 each, 2 left over
> ```

`7 / 2` is `3`, not `3.5`, because both are `int`. With `7.0`, one side is a `double`, so the
answer is a `double`: `3.5`.

`%` gives the **remainder**: 17 samosas between 5 friends is 3 each (`17 / 5`), with 2 left over
(`17 % 5`). `%` is also how you check even and odd (`n % 2`) and get the last digit (`n % 10`).

## The average trap

Here's a classic bug. The average of 3 marks:

```java
public class Main {
    public static void main(String[] args) {
        int total = 235;
        int subjects = 3;
        double wrong = total / subjects;
        double right = (double) total / subjects;
        System.out.println(wrong);
        System.out.println(right);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 78.0
> 78.33333333333333
> ```

`wrong` is `78.0`: the division happened between two `int`s (giving `78`) **before** being stored in
a `double`. `(double) total` turns `total` into a `double` first, so the division keeps its
decimals. Putting a type in brackets like this is called a **cast**.

## Printing two decimal places

`78.33333333333333` is too long for a report. `System.out.printf` prints with a format: `%.2f`
means "a decimal number with 2 places". `%n` is a new line.

```java
public class Main {
    public static void main(String[] args) {
        double average = 235.0 / 3;
        System.out.printf("Average: %.2f%n", average);
        System.out.printf("Price: %.2f%n", 90.0);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Average: 78.33
> Price: 90.00
> ```

`%.2f` always shows two digits, even `90.00`. That's what you want for money and marks.

## The Math helpers

Java has a set of ready-made maths methods under the name `Math`:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(Math.max(78, 91));
        System.out.println(Math.min(78, 91));
        System.out.println(Math.abs(-8));
        System.out.println(Math.pow(2, 10));
        System.out.println(Math.sqrt(144));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 91
> 78
> 8
> 1024.0
> 12.0
> ```

`Math.pow` and `Math.sqrt` always give a `double`, which is why you see `1024.0` and `12.0`.

## Your turn

Now solve the exercise: read a number of seconds and print it as hours, minutes and seconds. `/`
and `%` on `int`s are all you need.

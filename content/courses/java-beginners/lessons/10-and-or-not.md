---
slug: and-or-not
title: "&&, || and !"
section: Making decisions
minutes: 13
exercise: java1-triangle
---

One question is often not enough. "Good marks **and** good attendance." "Saturday **or** Sunday."
Java combines conditions with `&&` (and), `||` (or) and `!` (not).

## && : both must be true

```java
public class Main {
    public static void main(String[] args) {
        int marks = 65;
        int attendance = 80;
        if (marks >= 40 && attendance >= 75) {
            System.out.println("Allowed for exams");
        } else {
            System.out.println("Not allowed");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Allowed for exams
> ```

Change `attendance` to `60`. With `&&`, one false part makes the whole thing false.

## || : at least one must be true

```java
public class Main {
    public static void main(String[] args) {
        String day = "Saturday";
        if (day.equals("Saturday") || day.equals("Sunday")) {
            System.out.println("Weekend");
        } else {
            System.out.println("Weekday");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Weekend
> ```

Each side of `||` must be a full question. `day.equals("Saturday") || "Sunday"` doesn't compile,
because `"Sunday"` on its own isn't true or false.

## ! : not

`!` flips `true` to `false` and back.

```java
public class Main {
    public static void main(String[] args) {
        boolean raining = false;
        if (!raining) {
            System.out.println("Let's play cricket");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Let's play cricket
> ```

## Checking a range

"Between 0 and 100" needs two comparisons joined with `&&`. Java doesn't allow the maths-style
`0 <= marks <= 100`.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int marks = sc.nextInt();
        if (marks >= 0 && marks <= 100) {
            System.out.println("Valid marks");
        } else {
            System.out.println("Invalid marks");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `120` and press Enter.
>
> You should see:
>
> ```text
> 120
> Invalid marks
> ```

## Java stops checking early

With `&&`, if the left side is `false`, the answer is already `false`, so Java doesn't even look at
the right side. With `||`, if the left side is `true`, it stops too. This is useful for safety
checks: in `count > 0 && total / count > 50`, the division only happens when `count` isn't zero.

## Your turn

Now solve the exercise: decide whether three lengths can make a triangle, and if they can, what kind
of triangle it is.

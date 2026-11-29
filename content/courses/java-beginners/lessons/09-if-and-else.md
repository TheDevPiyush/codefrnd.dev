---
slug: if-and-else
title: if and else
section: Making decisions
minutes: 15
exercise: java1-ticket-price
---

A `boolean` tells you something is true. `if` lets your program **do** something different because
of it.

## if

```java
public class Main {
    public static void main(String[] args) {
        int marks = 72;
        if (marks >= 40) {
            System.out.println("You passed");
        }
        System.out.println("Result printed");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> You passed
> Result printed
> ```

Change `marks` to `30` and run it again. `You passed` disappears, and `Result printed` stays.

The question goes in round brackets `( )`. The lines that depend on it go in curly braces `{ }`.
They run only when the question is `true`. Everything after the closing `}` runs either way.

## else

`else` gives the program something to do when the answer is `false`. Exactly one of the two blocks
runs.

```java
public class Main {
    public static void main(String[] args) {
        int battery = 12;
        if (battery < 20) {
            System.out.println("Battery low, plug in the charger");
        } else {
            System.out.println("Battery is fine");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Battery low, plug in the charger
> ```

## else if: more than two paths

For more than two cases, chain them with `else if`. Java checks from the top and runs only the
**first** block whose question is true.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age = sc.nextInt();
        if (age < 5) {
            System.out.println("Ticket: free");
        } else if (age < 18) {
            System.out.println("Ticket: 50 rupees");
        } else if (age < 60) {
            System.out.println("Ticket: 100 rupees");
        } else {
            System.out.println("Ticket: 60 rupees");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `15` and press Enter.
>
> You should see:
>
> ```text
> 15
> Ticket: 50 rupees
> ```

Run it again with `3`, `30` and `65`.

## The order matters

When the questions overlap, the first true one wins. Put the strictest check first.

```java
public class Main {
    public static void main(String[] args) {
        int marks = 95;
        if (marks >= 40) {
            System.out.println("Pass");
        } else if (marks >= 90) {
            System.out.println("Distinction");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Pass
> ```

95 should be a distinction, but `95 >= 40` is true first, so the second check is never reached.
Swap the two checks and run it again.

## Comparing text in an if

Remember: Strings use `.equals()`.

```java
public class Main {
    public static void main(String[] args) {
        String day = "Sunday";
        if (day.equals("Sunday")) {
            System.out.println("Holiday");
        } else {
            System.out.println("Class at 9");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Holiday
> ```

## Your turn

Now solve the exercise: work out a cinema ticket price from a person's age and the day of the week.

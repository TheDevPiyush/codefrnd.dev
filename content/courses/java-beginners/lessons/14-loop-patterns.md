---
slug: loop-patterns
title: Loop patterns
section: Loops
minutes: 15
exercise: java1-class-stats
---

Loops get really useful when each round reads a new value. Then you can total a bill, count the
students who passed, or find the lowest score. Three small patterns do almost all of that work.

## Reading n values

Read how many values are coming, then loop that many times, reading one each round.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            int price = sc.nextInt();
            System.out.println("Got " + price);
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `3` and press Enter, then `15`, `12` and
> `40`, pressing Enter after each.
>
> You should see:
>
> ```text
> 3
> 15
> Got 15
> 12
> Got 12
> 40
> Got 40
> ```

`for (int i = 0; i < n; i++)` runs exactly `n` times. Starting at 0 and using `<` is the usual Java
way to say "n times".

## Pattern 1: the running total

Declare the total **before** the loop, add to it **inside**, use it **after**.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int total = 0;
        for (int i = 0; i < n; i++) {
            total += sc.nextInt();
        }
        System.out.println("Bill: " + total);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `3`, then `15`, `12` and `40`, pressing
> Enter after each.
>
> You should see:
>
> ```text
> 3
> 15
> 12
> 40
> Bill: 67
> ```

If you declare `total` inside the loop, it starts again at 0 every round. And Java won't even let
you use it after the loop.

## Pattern 2: counting

A count is a total that only goes up by 1 when something is true.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int passed = 0;
        for (int i = 0; i < n; i++) {
            int marks = sc.nextInt();
            if (marks >= 40) {
                passed++;
            }
        }
        System.out.println(passed + " of " + n + " passed");
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `4`, then `78`, `32`, `65` and `39`,
> pressing Enter after each.
>
> You should see:
>
> ```text
> 4
> 78
> 32
> 65
> 39
> 2 of 4 passed
> ```

## Pattern 3: the largest and smallest so far

Keep the best value seen so far. Start it with the **first** value, then compare each new one.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int first = sc.nextInt();
        int highest = first;
        int lowest = first;
        for (int i = 1; i < n; i++) {
            int marks = sc.nextInt();
            highest = Math.max(highest, marks);
            lowest = Math.min(lowest, marks);
        }
        System.out.println("Highest: " + highest + ", lowest: " + lowest);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `4`, then `65`, `91`, `38` and `88`,
> pressing Enter after each.
>
> You should see:
>
> ```text
> 4
> 65
> 91
> 38
> 88
> Highest: 91, lowest: 38
> ```

The loop starts at `i = 1` because the first value was already read. `Math.max` and `Math.min` do
the comparing for you: they return the bigger or smaller of two numbers.

## Your turn

Now solve the exercise: read a class's marks and print the total, the average and the lowest mark.

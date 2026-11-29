---
slug: for-loops
title: for loops
section: Loops
minutes: 13
exercise: java1-odd-numbers
---

Counting loops are so common that Java has a loop that puts the start, the check and the step on one
line: `for`.

## The for loop

```java
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            System.out.println("Lap " + i);
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Lap 1
> Lap 2
> Lap 3
> Lap 4
> Lap 5
> ```

Inside the brackets are three parts, separated by `;`:

1. `int i = 1` runs once, at the start.
2. `i <= 5` is checked before every round. When it's false, the loop ends.
3. `i++` runs after every round.

It's the same as a `while` loop, but you can't forget the step, because it's right there in the
first line.

## Counting in other ways

Change the parts to count from anywhere, in any step, up or down.

```java
public class Main {
    public static void main(String[] args) {
        for (int i = 2; i <= 10; i += 2) {
            System.out.print(i + " ");
        }
        System.out.println();
        for (int i = 10; i >= 1; i -= 3) {
            System.out.print(i + " ");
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
> 2 4 6 8 10
> 10 7 4 1
> ```

`print` keeps the numbers on one line, and the `println()` after each loop ends the line.

## Using the loop variable

`i` is a normal `int`, so you can do maths with it inside the loop.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= 5; i++) {
            System.out.println(n + " x " + i + " = " + n * i);
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `7` and press Enter.
>
> You should see:
>
> ```text
> 7
> 7 x 1 = 7
> 7 x 2 = 14
> 7 x 3 = 21
> 7 x 4 = 28
> 7 x 5 = 35
> ```

## i lives only inside the loop

A variable declared in the `for` line, like `i`, only exists inside that loop. Use it after the loop
and you get `cannot find symbol`. If you need a value after the loop, declare its variable
**before** the loop.

```java
public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 100; i++) {
            total += i;
        }
        System.out.println("1 + 2 + ... + 100 = " + total);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1 + 2 + ... + 100 = 5050
> ```

`total` was declared before the loop, so it's still there after it.

Use `for` when you know how many rounds you need. Use `while` when you don't, like "until the digits
run out".

## Your turn

Now solve the exercise: print every odd number from 1 to n on one line.

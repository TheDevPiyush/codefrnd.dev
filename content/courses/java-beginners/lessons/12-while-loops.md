---
slug: while-loops
title: while loops
section: Loops
minutes: 14
exercise: java1-digit-sum
---

Printing 1 to 100 with 100 `println` lines would be silly. A **loop** repeats a block for you. The
simplest loop in Java is `while`.

## Repeat while it's true

`while` looks like `if`, but after running its block, it goes back and asks the question again. It
stops when the answer becomes `false`.

```java
public class Main {
    public static void main(String[] args) {
        int count = 1;
        while (count <= 5) {
            System.out.println(count);
            count++;
        }
        System.out.println("Done");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 2
> 3
> 4
> 5
> Done
> ```

`count++` adds 1 to `count`. It's short for `count += 1`. (`count--` takes 1 away.)

Every counting loop has three parts: a **start** (`int count = 1`), a **check** (`count <= 5`) and a
**step** (`count++`). Forget the step, and the check stays true forever: an **infinite loop**. If
your program never stops, press **Stop** and look for the missing step.

## Counting down

```java
public class Main {
    public static void main(String[] args) {
        int seconds = 3;
        while (seconds > 0) {
            System.out.println(seconds + "...");
            seconds--;
        }
        System.out.println("Go!");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 3...
> 2...
> 1...
> Go!
> ```

## Taking a number apart

Here's a loop that doesn't count at all. Remember `% 10` gives the last digit, and `/ 10` removes it.
Repeat that until nothing is left, and you visit every digit.

```java
public class Main {
    public static void main(String[] args) {
        int n = 4729;
        while (n > 0) {
            System.out.println(n % 10);
            n = n / 10;
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 9
> 2
> 7
> 4
> ```

The digits come out last first: 9, 2, 7, 4. Each round, `n` loses its last digit: 4729, 472, 47, 4,
then 0, and the loop stops.

## How many digits?

The same loop can count instead of print.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int digits = 0;
        while (n > 0) {
            digits++;
            n = n / 10;
        }
        System.out.println(digits + " digits");
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `98765` and press Enter.
>
> You should see:
>
> ```text
> 98765
> 5 digits
> ```

Try `0`. It says `0 digits`, because the loop never runs. That's an **edge case**: a special input
where the usual logic gives a strange answer. You'd need an `if` to handle it.

## Your turn

Now solve the exercise: add up the digits of a number.

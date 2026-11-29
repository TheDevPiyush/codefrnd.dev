---
slug: break-and-continue
title: break and continue
section: Loops
minutes: 13
exercise: java1-guess-check
---

Sometimes you can't know in advance how many rounds a loop needs: "keep asking until the password is
right". For that, you need a way out of the middle of a loop: `break`.

## break: leave the loop now

```java
public class Main {
    public static void main(String[] args) {
        for (int n = 1; n <= 100; n++) {
            if (n * n > 50) {
                break;
            }
            System.out.print(n + " ");
        }
        System.out.println();
        System.out.println("Stopped");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1 2 3 4 5 6 7
> Stopped
> ```

When `n` is 8, `8 * 8 = 64` is more than 50, so `break` ends the loop right there, before 8 is
printed.

## while (true): until something happens

A loop with `while (true)` would run forever, unless a `break` inside stops it. This is the usual
shape for "keep reading until...".

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int total = 0;
        while (true) {
            int price = sc.nextInt();
            if (price == 0) {
                break;
            }
            total += price;
        }
        System.out.println("Bill: " + total);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `15`, `10`, `20` and then `0`, pressing
> Enter after each.
>
> You should see:
>
> ```text
> 15
> 10
> 20
> 0
> Bill: 45
> ```

The `0` is a signal meaning "done". It's never added, because `break` comes first.

## continue: skip this round

`continue` skips the rest of the block for this round only, and jumps to the next round.

```java
public class Main {
    public static void main(String[] args) {
        for (int n = 1; n <= 10; n++) {
            if (n % 3 == 0) {
                continue;
            }
            System.out.print(n + " ");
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
> 1 2 4 5 7 8 10
> ```

The multiples of 3 are skipped, and the loop carries on.

## An ATM PIN with three tries

Here's `break` doing real work: stop as soon as the PIN is right, or after three wrong tries.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int pin = 4321;
        boolean correct = false;
        for (int tries = 1; tries <= 3; tries++) {
            int guess = sc.nextInt();
            if (guess == pin) {
                correct = true;
                break;
            }
            System.out.println("Wrong PIN");
        }
        System.out.println(correct ? "Welcome" : "Card blocked");
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `1111` and press Enter, then `4321` and
> press Enter.
>
> You should see:
>
> ```text
> 1111
> Wrong PIN
> 4321
> Welcome
> ```

The last line uses a short form of `if`/`else`: `condition ? a : b` gives `a` when the condition is
true and `b` when it's false. Here it picks which word to print.

## Your turn

Now solve the exercise: compare a list of guesses with a secret number, saying "higher" or "lower"
for each, until one is right.

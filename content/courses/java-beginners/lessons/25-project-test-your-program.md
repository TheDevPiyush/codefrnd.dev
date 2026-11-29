---
slug: project-test-your-program
title: "Project: test your own program"
section: Putting it together
minutes: 20
exercise: java1-atm-notes
---

A program that works for one input isn't finished. People type strange things: zero, negative
numbers, amounts that don't make sense. In this last lesson, you'll write a small ATM program and
then try to break it on purpose, before anyone else does.

## The program: withdraw money

The account has a balance. The person asks for an amount. If there's enough money, it's paid out.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int balance = 5000;
        int amount = sc.nextInt();
        balance -= amount;
        System.out.println("Paid " + amount + ", balance " + balance);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2000` and press Enter.
>
> You should see:
>
> ```text
> 2000
> Paid 2000, balance 3000
> ```

It works. But does it always work?

## Try to break it

Make a list of odd inputs, and decide what **should** happen for each before you run it:

- **More than the balance**, like `9000`. It pays out and the balance becomes `-4000`. A real ATM
  would refuse.
- **Zero or negative**, like `-500`. Taking away a negative **adds** money. The balance grows to 5500. That's a serious bug.
- **Not a multiple of 100**, like `250`. The machine only has notes, so it can't pay 50.

None of these crash. The program just quietly gives wrong answers, which is worse.

## Fix it with checks

For each input that breaks it, decide the right answer, then add a check before the real work.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int balance = 5000;
        int amount = sc.nextInt();
        if (amount <= 0) {
            System.out.println("Enter an amount above 0");
        } else if (amount % 100 != 0) {
            System.out.println("Amount must be a multiple of 100");
        } else if (amount > balance) {
            System.out.println("Not enough balance");
        } else {
            balance -= amount;
            System.out.println("Paid " + amount + ", balance " + balance);
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `-500` and press Enter.
>
> You should see:
>
> ```text
> -500
> Enter an amount above 0
> ```

Now run it again with `250`, `9000` and `2000`. After every fix, test the old inputs too, because a
fix can break something that used to work.

## The habit: edge cases

The odd inputs at the edges are called **edge cases**: zero, one, negative numbers, the biggest
allowed value, exactly the limit (here, exactly `5000`), and values that are "almost right". Bugs
love them. Before you call any program finished, ask:

1. What if the value is 0, or negative?
2. What if it's exactly at a limit?
3. What if there's only one item, or none?
4. What if it's far too big?

The hidden tests in every exercise you solved were checking exactly these. From now on, think of
them yourself before you press **Submit**.

## Where to go from here

You've come from `System.out.println("Hello")` to planning, building and testing whole programs.

What comes next:

- **Practice.** The Puzzles and Drills pages have problems by difficulty. A few each day will make
  Java feel natural.
- **Java, the Next Step.** Classes and objects (the "class" in `class Main`), `ArrayList` and
  `HashMap`, handling errors with `try` and `catch`, and solving bigger problems.

## Your turn

Now solve the last exercise: work out the fewest notes an ATM needs to pay an amount, and refuse
amounts it can't pay.

---
slug: methods-working-together
title: Methods working together
section: Methods
minutes: 15
exercise: java1-perfect-numbers
---

Big problems are hard to solve all at once. Programmers split them into small questions, write a
method for each, and let the methods use each other. This lesson shows how that looks in practice.

## A method calling a method

```java
public class Main {
    static int square(int n) {
        return n * n;
    }

    static int sumOfSquares(int a, int b) {
        return square(a) + square(b);
    }

    public static void main(String[] args) {
        System.out.println(sumOfSquares(3, 4));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 25
> ```

`sumOfSquares` doesn't care how squaring works. It just asks `square`.

## Local variables stay local

A variable declared inside a method exists only while that method runs. Other methods can't see
it, even `main`. That's why values go **in** through parameters and come **out** through `return`.

```java
public class Main {
    static int total(int[] values) {
        int sum = 0;
        for (int v : values) {
            sum += v;
        }
        return sum;
    }

    public static void main(String[] args) {
        int[] bills = {120, 45, 60};
        int sum = total(bills);
        System.out.println(sum);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 225
> ```

There are two variables called `sum` here, one in each method, and they never mix. Each method has
its own workspace. Notice also that a method can take an array as a parameter.

## Breaking a problem down

"Print every prime number up to 30." Split it:

1. A method that answers one small question: is this number prime?
2. A loop that asks it about every number.

```java
public class Main {
    static boolean isPrime(int n) {
        if (n < 2) {
            return false;
        }
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        for (int n = 1; n <= 30; n++) {
            if (isPrime(n)) {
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
> 2 3 5 7 11 13 17 19 23 29
> ```

`isPrime` tries divisors only while `d * d <= n`. If `n` has a divisor bigger than its square root,
it must also have one smaller, which the loop would already have found. That makes it much faster
for big numbers.

The loop in `main` reads like plain English: "for each number, if it's prime, print it". Good methods
make code read that way.

## Your turn

Now solve the exercise: find every perfect number up to n, using a method that adds up a number's
divisors.

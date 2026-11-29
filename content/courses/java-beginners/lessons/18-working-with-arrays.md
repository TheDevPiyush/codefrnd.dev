---
slug: working-with-arrays
title: Working with arrays
section: Arrays and text
minutes: 14
exercise: java1-rainfall
---

Once the values are in an array, you can go over them as many times as you like: total them, find
the biggest, count some of them, sort them. This lesson shows the tools for that.

## The for-each loop

When you only need each value, not its index, there's a shorter loop:

```java
public class Main {
    public static void main(String[] args) {
        int[] prices = {15, 12, 40, 60};
        int total = 0;
        for (int p : prices) {
            total += p;
        }
        System.out.println("Total: " + total);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Total: 127
> ```

Read `for (int p : prices)` as "for each `p` in `prices`". Each round, `p` is the next value.

## When you need the index

The for-each loop doesn't tell you **where** a value is. For "which day was the hottest?", you need
the index, so use the normal `for` loop.

```java
public class Main {
    public static void main(String[] args) {
        int[] temps = {31, 34, 29, 36, 33};
        int hottest = 0;
        for (int i = 1; i < temps.length; i++) {
            if (temps[i] > temps[hottest]) {
                hottest = i;
            }
        }
        System.out.println("Hottest: day " + (hottest + 1) + ", " + temps[hottest] + " degrees");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Hottest: day 4, 36 degrees
> ```

Instead of keeping the biggest **value**, this keeps the **index** of the biggest. Then you have
both: `hottest` is where, and `temps[hottest]` is what. People count days from 1, so we print
`hottest + 1`.

## Counting matches

```java
public class Main {
    public static void main(String[] args) {
        int[] marks = {78, 32, 65, 39, 91};
        int failed = 0;
        for (int m : marks) {
            if (m < 40) {
                failed++;
            }
        }
        System.out.println(failed + " students need a retest");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 2 students need a retest
> ```

## Sorting and printing

Try printing an array directly, with `System.out.println(marks)`. You don't get the values. You get
an odd code like this, which can be different every time:

```text
[I@6d06d69c
```

Java has ready-made helpers for arrays in `java.util.Arrays`. `Arrays.toString` turns an array into
readable text. `Arrays.sort` puts it in order, smallest first.

```java
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] marks = {78, 91, 65, 88};
        System.out.println(Arrays.toString(marks));
        Arrays.sort(marks);
        System.out.println(Arrays.toString(marks));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> [78, 91, 65, 88]
> [65, 78, 88, 91]
> ```

`Arrays.sort` changes the array itself: after it, the old order is gone.

## Your turn

Now solve the exercise: read a week of rainfall and find the wettest day and the number of dry days.

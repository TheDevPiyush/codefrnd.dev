---
slug: arrays
title: Arrays
section: Arrays and text
minutes: 15
exercise: java1-reverse-order
---

A loop can read many marks, but each new one replaces the last. To keep **all** of them, so you can
sort them, print them backwards or compare them later, you need an **array**: one variable that
holds many values of the same type.

## Making an array

```java
public class Main {
    public static void main(String[] args) {
        int[] marks = {78, 91, 65, 88};
        System.out.println(marks[0]);
        System.out.println(marks[3]);
        System.out.println(marks.length);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 78
> 88
> 4
> ```

`int[]` means "an array of `int`s". Each value has a position number, its **index**, starting at
**0**. So `marks[0]` is the first value, and in an array of 4, the last is `marks[3]`.
`marks.length` is how many values it holds (no brackets after `length` for arrays).

## Changing a value

```java
public class Main {
    public static void main(String[] args) {
        String[] friends = {"Asha", "Rahul", "Priya"};
        friends[1] = "Kabir";
        System.out.println(friends[0] + ", " + friends[1] + ", " + friends[2]);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Asha, Kabir, Priya
> ```

## Going past the end

Ask for an index that doesn't exist, and the program stops with:

```text
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 4 out of bounds for length 4
```

The message tells you exactly what happened: you asked for index 4, but the array has length 4, so
the last index is 3. The last index is always `length - 1`.

## An empty array of a fixed size

When the values come from input, you don't know them in advance. Make an array of the right size
with `new int[n]`, then fill it. A new `int` array starts full of zeros.

An array's size is fixed once it's made. It can't grow or shrink. (The intermediate course shows
`ArrayList`, which can.)

```java
public class Main {
    public static void main(String[] args) {
        int[] squares = new int[5];
        for (int i = 0; i < squares.length; i++) {
            squares[i] = (i + 1) * (i + 1);
        }
        for (int i = 0; i < squares.length; i++) {
            System.out.print(squares[i] + " ");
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
> 1 4 9 16 25
> ```

`for (int i = 0; i < squares.length; i++)` visits every index, from 0 up to `length - 1`. You'll
write this line all the time.

## Reading input into an array

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] marks = new int[n];
        for (int i = 0; i < n; i++) {
            marks[i] = sc.nextInt();
        }
        System.out.println("First: " + marks[0] + ", last: " + marks[n - 1]);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `3` and press Enter, then type
> `78 91 65` and press Enter.
>
> You should see:
>
> ```text
> 3
> 78 91 65
> First: 78, last: 65
> ```

`nextInt()` doesn't care whether numbers are on one line or on separate lines. It reads the next
number either way.

## Your turn

Now solve the exercise: read some numbers and print them in reverse order.

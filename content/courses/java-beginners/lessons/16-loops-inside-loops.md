---
slug: loops-inside-loops
title: Loops inside loops
section: Loops
minutes: 14
exercise: java1-hollow-square
---

A loop can contain another loop. The outer loop goes through the rows, and for each row, the inner
loop goes through the columns. That's how you print grids, tables and patterns.

## Rows and columns

```java
public class Main {
    public static void main(String[] args) {
        for (int row = 1; row <= 3; row++) {
            for (int col = 1; col <= 4; col++) {
                System.out.print(row + "-" + col + " ");
            }
            System.out.println();
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1-1 1-2 1-3 1-4
> 2-1 2-2 2-3 2-4
> 3-1 3-2 3-3 3-4
> ```

For **each** of the 3 rows, the inner loop runs all 4 times. That's 12 `print`s. The `println()`
after the inner loop ends each row.

## A rectangle of stars

```java
public class Main {
    public static void main(String[] args) {
        int rows = 3;
        int cols = 6;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ******
> ******
> ******
> ```

## Rows of different lengths

Let the inner loop use the outer loop's variable, and each row can be a different length.

```java
public class Main {
    public static void main(String[] args) {
        for (int row = 1; row <= 4; row++) {
            for (int col = 1; col <= row; col++) {
                System.out.print(col);
            }
            System.out.println();
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 12
> 123
> 1234
> ```

## Different characters in different places

An `if` inside the inner loop decides what to print at each spot. Here, the first and last columns
get `|`, and everything else gets `.`:

```java
public class Main {
    public static void main(String[] args) {
        int width = 6;
        for (int row = 1; row <= 3; row++) {
            for (int col = 1; col <= width; col++) {
                if (col == 1 || col == width) {
                    System.out.print("|");
                } else {
                    System.out.print(".");
                }
            }
            System.out.println();
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> |....|
> |....|
> |....|
> ```

Think of each spot as "row, column", and ask: what goes here? That question solves most pattern
problems.

## Your turn

Now solve the exercise: print a square of stars that's hollow inside.

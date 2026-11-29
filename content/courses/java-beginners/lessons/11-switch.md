---
slug: switch
title: switch
section: Making decisions
minutes: 12
exercise: java1-day-name
---

When you compare one value against many fixed options, a long `else if` chain gets hard to read.
`switch` lists the options neatly, one per line.

## switch with numbers

```java
public class Main {
    public static void main(String[] args) {
        int floor = 2;
        switch (floor) {
            case 0 -> System.out.println("Reception");
            case 1 -> System.out.println("Library");
            case 2 -> System.out.println("Computer lab");
            default -> System.out.println("No such floor");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Computer lab
> ```

`switch (floor)` looks at the value of `floor`. Each `case` is one possible value, and the arrow
`->` says what to do for it. `default` catches every value that has no `case`. Change `floor` to
`7` and run it.

## switch with text

`switch` works on Strings too, and it compares the text properly (no `.equals()` needed).

```java
public class Main {
    public static void main(String[] args) {
        String size = "M";
        switch (size) {
            case "S" -> System.out.println("Small: 180 rupees");
            case "M" -> System.out.println("Medium: 240 rupees");
            case "L" -> System.out.println("Large: 300 rupees");
            default -> System.out.println("Unknown size");
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Medium: 240 rupees
> ```

## Several values, one answer

One `case` can list several values, separated by commas. A `case` can also run several lines if you
put them in braces.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int month = sc.nextInt();
        switch (month) {
            case 12, 1, 2 -> System.out.println("Winter");
            case 3, 4, 5 -> System.out.println("Summer");
            case 6, 7, 8, 9 -> {
                System.out.println("Monsoon");
                System.out.println("Carry an umbrella");
            }
            default -> System.out.println("Autumn");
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
> Monsoon
> Carry an umbrella
> ```

## switch or if?

Use `switch` when you compare **one** value against a list of exact options: a day number, a menu
choice, a size. Use `if` for ranges (`marks >= 90`) or for questions that combine different values,
which `switch` can't do.

You may see an older style of `switch` online, with `case 1:` and `break;` on every case. It works,
but it's easy to get wrong. The arrow style here is newer and safer.

## Your turn

Now solve the exercise: turn a day number into the day's name, with a message for numbers that
aren't a day.

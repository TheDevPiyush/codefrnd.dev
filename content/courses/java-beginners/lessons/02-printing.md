---
slug: printing
title: Printing
section: Getting started
minutes: 13
exercise: java1-bus-pass
---

`System.out.println` can do more than print one piece of text. Let's see what else it can do, and
one surprise that catches almost every beginner.

## println and print

`println` prints, then moves to a new line. `print` prints and stays on the same line.

```java
public class Main {
    public static void main(String[] args) {
        System.out.print("Chai ");
        System.out.print("and ");
        System.out.println("samosa");
        System.out.println("Done");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Chai and samosa
> Done
> ```

The first three pieces end up on one line, because only the last one is `println`.

## Joining text with +

`+` joins two Strings into one. It doesn't add a space, so add one yourself, inside the quotes.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Rahul" + " " + "Sharma");
        System.out.println("Class: " + "B.Tech first year");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Rahul Sharma
> Class: B.Tech first year
> ```

## Numbers and maths

Numbers are written without quotes. Java can do maths with `+`, `-`, `*` and `/`.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println(25);
        System.out.println(3 * 15);
        System.out.println("3 chai cost " + 3 * 12 + " rupees");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 25
> 45
> 3 chai cost 36 rupees
> ```

Java does `*` before `+`, like in school maths, so `3 * 12` becomes `36` first, and then it's
joined to the text.

## The + surprise

Now look at this, and guess the output before you run it:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Total: " + 2 + 3);
        System.out.println("Total: " + (2 + 3));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Total: 23
> Total: 5
> ```

`+` works from left to right. `"Total: " + 2` is text, so the result is the text `"Total: 2"`. Then
`+ 3` joins a 3 onto that text: `"Total: 23"`. Once there's text on the left, `+` joins instead of
adding.

Brackets fix it: `(2 + 3)` is worked out first, as a number, and then joined. When you mix text and
maths, put the maths in brackets.

## Empty lines

`System.out.println()` with nothing inside prints an empty line.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("MENU");
        System.out.println();
        System.out.println("Samosa: " + 15);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> MENU
>
> Samosa: 15
> ```

## Your turn

Now solve the exercise: print a bus pass line by line, exactly as shown. Let Java work out the fare
for you, and watch out for the `+` surprise.

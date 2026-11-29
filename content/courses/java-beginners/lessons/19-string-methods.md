---
slug: string-methods
title: String methods
section: Arrays and text
minutes: 15
exercise: java1-initials
---

A String is a row of characters, a lot like an array. Strings come with many methods for reading
pieces of them, searching them and changing them. Here are the ones you'll use most.

## Characters by position

`charAt(i)` gives the character at index `i`. Like arrays, indexes start at 0. `length()` gives the
number of characters (with brackets, unlike arrays).

```java
public class Main {
    public static void main(String[] args) {
        String name = "Priya";
        System.out.println(name.charAt(0));
        System.out.println(name.charAt(name.length() - 1));
        System.out.println(name.length());
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> P
> a
> 5
> ```

## Pieces of a String

`substring(a, b)` gives the characters from index `a` up to, but **not** including, `b`.
`substring(a)` gives everything from `a` to the end. `indexOf` finds where something first appears,
or gives `-1` if it isn't there.

```java
public class Main {
    public static void main(String[] args) {
        String roll = "2024CS017";
        System.out.println(roll.substring(0, 4));
        System.out.println(roll.substring(4, 6));
        System.out.println(roll.substring(6));
        String email = "asha@college.in";
        System.out.println(email.indexOf("@"));
        System.out.println(email.substring(0, email.indexOf("@")));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 2024
> CS
> 017
> 4
> asha
> ```

The last line is a common trick: everything before the `@` is the username.

## Changing case, spaces and text

```java
public class Main {
    public static void main(String[] args) {
        String city = "  New Delhi ";
        System.out.println("[" + city + "]");
        System.out.println("[" + city.trim() + "]");
        System.out.println(city.trim().toUpperCase());
        System.out.println("98765-43210".replace("-", ""));
        System.out.println("Masala Dosa".contains("Dosa"));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> [  New Delhi ]
> [New Delhi]
> NEW DELHI
> 9876543210
> true
> ```

`trim()` removes spaces at both ends. Methods can be chained: `city.trim().toUpperCase()` trims
first, then makes the result capital.

## Strings never change

None of these methods change the original String. They all give back a **new** one. So this does
nothing useful:

```java
public class Main {
    public static void main(String[] args) {
        String name = "asha";
        name.toUpperCase();
        System.out.println(name);
        name = name.toUpperCase();
        System.out.println(name);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> asha
> ASHA
> ```

The first `toUpperCase()` made a new String and threw it away. To keep the result, store it.

## Splitting into words

`split(" ")` breaks a String into an array of pieces wherever there's a space. `split(",")` breaks
it at commas. To split on one or more spaces, use `split(" +")`.

```java
public class Main {
    public static void main(String[] args) {
        String line = "chai,samosa,vada pav";
        String[] items = line.split(",");
        System.out.println(items.length);
        for (String item : items) {
            System.out.println(item);
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 3
> chai
> samosa
> vada pav
> ```

## Your turn

Now solve the exercise: turn a full name into initials with dots.

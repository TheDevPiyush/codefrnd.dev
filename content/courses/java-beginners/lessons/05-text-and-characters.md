---
slug: text-and-characters
title: Text and characters
section: Values and types
minutes: 13
exercise: java1-greeting-card
---

You've printed plenty of Strings. Now let's store them in variables, measure them, and meet their
smaller cousin, the `char`.

## Strings in variables

```java
public class Main {
    public static void main(String[] args) {
        String first = "Rahul";
        String last = "Sharma";
        String full = first + " " + last;
        System.out.println(full);
        System.out.println(full.length());
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Rahul Sharma
> 12
> ```

`full.length()` gives the number of characters, spaces included. The dot means "ask this String
something". Things you call with a dot, like `.length()`, are called **methods**. Strings have many
of them; you'll meet more in section 5.

## Numbers inside text

`+` with a String on one side turns the other side into text. That's how you build sentences from
numbers.

```java
public class Main {
    public static void main(String[] args) {
        String item = "Masala Dosa";
        int price = 60;
        int plates = 2;
        String line = plates + " x " + item + " = " + (price * plates);
        System.out.println(line);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 2 x Masala Dosa = 120
> ```

Notice the brackets around `price * plates`. Here `*` would happen first anyway, but brackets make
it obvious, and they save you from the `+` surprise when you add numbers.

## char: a single character

A `char` holds exactly one character, written in **single** quotes. A String uses double quotes and
can hold any number of characters.

```java
public class Main {
    public static void main(String[] args) {
        char grade = 'A';
        char section = 'B';
        System.out.println("Grade: " + grade);
        System.out.println("Section " + section + ", Grade " + grade);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Grade: A
> Section B, Grade A
> ```

`'A'` is a `char`. `"A"` is a String that happens to have one character. Java treats them
differently, and mixing them up gives an `incompatible types` error.

## final: values that never change

Some values should never change, like the number of days in a week, or a fixed fee. Put `final` in
front, and Java will refuse any later change. By habit, these names are written in capitals.

```java
public class Main {
    public static void main(String[] args) {
        final int HOSTEL_FEE = 45000;
        int students = 3;
        System.out.println("Total: " + HOSTEL_FEE * students);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Total: 135000
> ```

Add a line `HOSTEL_FEE = 50000;` and run it: `cannot assign a value to final variable HOSTEL_FEE`.

## Your turn

Now solve the exercise: build a framed greeting card from three variables.

---
slug: variables-and-types
title: Variables and types
section: Values and types
minutes: 14
exercise: java1-water-tank
---

Programs need to remember values: a score, a price, a name. A **variable** is a name for a value.
In Java, every variable also has a **type**, which says what kind of value it can hold. This is the
biggest difference between Java and some other languages, so let's take it slowly.

## Making a variable

To make a variable, write its type, its name, `=`, and its value.

```java
public class Main {
    public static void main(String[] args) {
        int marks = 87;
        System.out.println(marks);
        System.out.println("Asha scored " + marks);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 87
> Asha scored 87
> ```

`int marks = 87;` means "make a variable called `marks` that holds whole numbers, and put 87 in it".
Making a variable is called **declaring** it.

## The basic types

| Type      | Holds                 | Example                  |
| --------- | --------------------- | ------------------------ |
| `int`     | whole numbers         | `int age = 19;`          |
| `double`  | numbers with decimals | `double price = 12.5;`   |
| `boolean` | `true` or `false`     | `boolean passed = true;` |
| `String`  | text                  | `String name = "Asha";`  |

`String` starts with a capital S. The others are all small letters. (You'll see why in a later
course.)

```java
public class Main {
    public static void main(String[] args) {
        String name = "Priya";
        int age = 19;
        double height = 5.4;
        boolean hostel = true;
        System.out.println(name + " is " + age + ", " + height + " ft, hostel: " + hostel);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Priya is 19, 5.4 ft, hostel: true
> ```

## Changing a value

After a variable is declared, you change it without writing the type again. The new value replaces
the old one.

```java
public class Main {
    public static void main(String[] args) {
        int battery = 100;
        battery = battery - 30;
        System.out.println("After class: " + battery);
        battery -= 25;
        System.out.println("Evening: " + battery);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> After class: 70
> Evening: 45
> ```

`battery = battery - 30` means: work out the right side (`100 - 30`), then store it in `battery`.
`battery -= 25` is a short way to write `battery = battery - 25`. There's also `+=`, `*=` and `/=`.

## A variable keeps its type

An `int` can only ever hold whole numbers. Try to put text in it, and Java refuses before running
anything:

```text
Main.java:3: error: incompatible types: String cannot be converted to int
```

This is Java protecting you. A value of the wrong kind can't sneak into your program and cause
strange bugs later.

Using a variable that doesn't exist (or is misspelled) gives `cannot find symbol`. Check the
spelling and the capital letters.

## Naming variables

Names can use letters, digits and `_`, and can't start with a digit. Java programmers join words by
starting each new word with a capital letter: `totalMarks`, `batteryLeft`, `isHosteler`. This is
called **camelCase**. Pick names that say what the value is.

## Your turn

Now solve the exercise: track the water in a tank as it gets used through the day, with a variable
that changes step by step.

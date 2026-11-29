---
slug: your-own-methods
title: Your own methods
section: Methods
minutes: 14
exercise: java1-banner
---

You've used many methods already: `println`, `nextInt`, `length`, `Math.max`. Now you'll write your
own. A method is a named piece of work: write it once, then use it whenever you need it.

## Writing a method

A method goes inside `class Main`, next to `main`, not inside it.

```java
public class Main {
    static void line() {
        System.out.println("--------------------");
    }

    public static void main(String[] args) {
        line();
        System.out.println("Report card");
        line();
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> --------------------
> Report card
> --------------------
> ```

`static void line()` creates a method called `line`. Its body, in braces, is the work it does.
Writing `line();` **calls** it: Java jumps into the method, runs its body, then comes back.

For now, write `static` in front of every method. `void` means the method doesn't give back a
value; it just does something. You'll see methods that do give back values in the next lesson.

## Parameters

A method can take values to work with. In the brackets, list each **parameter** with its type, just
like declaring a variable.

```java
public class Main {
    static void greet(String name, int year) {
        System.out.println("Hi " + name + ", welcome to year " + year);
    }

    public static void main(String[] args) {
        greet("Asha", 1);
        greet("Rahul", 2);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Hi Asha, welcome to year 1
> Hi Rahul, welcome to year 2
> ```

The values you pass must match the parameters in number, order and type. `greet(1, "Asha")` doesn't
compile.

## A method that uses a loop

The body can hold anything: variables, `if`s, loops.

```java
public class Main {
    static void stars(int count) {
        for (int i = 0; i < count; i++) {
            System.out.print("*");
        }
        System.out.println();
    }

    public static void main(String[] args) {
        stars(3);
        stars(7);
        stars(5);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ***
> *******
> *****
> ```

## Now main makes sense

Look at `main` again: `public static void main(String[] args)`. You can read most of it now. It's a
method called `main`, `static` like yours, `void` because it returns nothing, and it takes one
parameter, `args`, an array of Strings. Java calls `main` for you when the program starts. `public`
means code outside the class can call it, which Java needs.

## Your turn

Now solve the exercise: write a method that prints a word inside a border, and call it for two
words.

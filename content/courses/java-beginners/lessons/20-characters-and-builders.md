---
slug: characters-and-builders
title: Characters and builders
section: Arrays and text
minutes: 14
exercise: java1-palindrome
---

Many text problems come down to looking at a String one character at a time: counting digits,
checking a password, reversing a word. This lesson puts `char`, loops and a new tool,
`StringBuilder`, together.

## Looping over characters

```java
public class Main {
    public static void main(String[] args) {
        String word = "chai";
        for (int i = 0; i < word.length(); i++) {
            System.out.println(i + ": " + word.charAt(i));
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 0: c
> 1: h
> 2: a
> 3: i
> ```

## What kind of character is it?

The `Character` helpers answer yes or no questions about a `char`: `isDigit`, `isLetter`,
`isUpperCase`, `isWhitespace`. `Character.toUpperCase` and `toLowerCase` change one character.

```java
public class Main {
    public static void main(String[] args) {
        String password = "Chai@2024";
        int letters = 0;
        int digits = 0;
        int others = 0;
        for (int i = 0; i < password.length(); i++) {
            char c = password.charAt(i);
            if (Character.isLetter(c)) {
                letters++;
            } else if (Character.isDigit(c)) {
                digits++;
            } else {
                others++;
            }
        }
        System.out.println(letters + " letters, " + digits + " digits, " + others + " other");
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 4 letters, 4 digits, 1 other
> ```

## Building a String piece by piece

You could build text with `result = result + c` in a loop, but each `+` makes a brand-new String,
which is slow for long text. `StringBuilder` is made for building: you `append` pieces, then call
`toString()` at the end.

```java
public class Main {
    public static void main(String[] args) {
        String phone = "98765-43210";
        StringBuilder digitsOnly = new StringBuilder();
        for (int i = 0; i < phone.length(); i++) {
            char c = phone.charAt(i);
            if (Character.isDigit(c)) {
                digitsOnly.append(c);
            }
        }
        System.out.println(digitsOnly.toString());
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 9876543210
> ```

## Reversing

`StringBuilder` can also reverse its text in one step.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        String reversed = new StringBuilder(word).reverse().toString();
        System.out.println(reversed);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `samosa` and press Enter.
>
> You should see:
>
> ```text
> samosa
> asomas
> ```

`new StringBuilder(word)` starts a builder with the word in it, `.reverse()` flips it, and
`.toString()` turns it back into a normal String.

## Your turn

Now solve the exercise: check whether a word reads the same backwards, ignoring capital letters.

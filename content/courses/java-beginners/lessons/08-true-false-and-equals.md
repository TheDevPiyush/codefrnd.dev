---
slug: true-false-and-equals
title: true, false and equals
section: Making decisions
minutes: 13
exercise: java1-same-word
---

Programs make decisions: is the password right, did the student pass, is the battery low. Each
decision starts with a question whose answer is `true` or `false`. Java has a type just for that:
`boolean`.

## Comparisons give booleans

| Sign | Means                    |
| ---- | ------------------------ |
| `==` | is equal to              |
| `!=` | is not equal to          |
| `<`  | is less than             |
| `>`  | is greater than          |
| `<=` | is less than or equal to |
| `>=` | is greater than or equal |

```java
public class Main {
    public static void main(String[] args) {
        int marks = 72;
        boolean passed = marks >= 40;
        System.out.println(passed);
        System.out.println(marks == 100);
        System.out.println(marks != 100);
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> true
> false
> true
> ```

`=` **stores** a value. `==` **asks** whether two values are equal. Mixing them up is one of the most
common beginner mistakes.

## Comparing text: use equals

Here's a trap that's special to Java. `==` works for numbers, `char`s and `boolean`s. But for
Strings, it doesn't check whether the **text** is the same. It checks something else (whether they
are the very same object in memory), and it can say `false` for two Strings with identical text.

To compare text, always use `.equals()`:

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String answer = sc.next();
        System.out.println(answer == "Delhi");
        System.out.println(answer.equals("Delhi"));
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `Delhi` and press Enter.
>
> You should see:
>
> ```text
> Delhi
> false
> true
> ```

You typed exactly `Delhi`, but `==` still said `false`. `.equals()` compares the text, and gets it
right. The rule is simple: **Strings use `.equals()`, never `==`.**

## Ignoring capital letters

`.equals()` is exact: `"Delhi"` and `"delhi"` are different. When capitals shouldn't matter, use
`.equalsIgnoreCase()`.

```java
public class Main {
    public static void main(String[] args) {
        String city = "delhi";
        System.out.println(city.equals("Delhi"));
        System.out.println(city.equalsIgnoreCase("Delhi"));
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> false
> true
> ```

## Comparing chars

A `char` is a single character, so `==` works fine on it, with single quotes.

```java
public class Main {
    public static void main(String[] args) {
        char grade = 'B';
        System.out.println(grade == 'A');
        System.out.println(grade == 'B');
    }
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> false
> true
> ```

## Your turn

Now solve the exercise: read two words and print whether they're the same word, ignoring capital
letters.

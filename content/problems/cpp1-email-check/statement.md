Check an email address and split it into its two parts.

An email is valid here if:

- it has exactly one `@`,
- there's at least one character before the `@` (the **user name**),
- the part after the `@` (the **domain**) has a `.` in it, and doesn't start or end with `.`.

**Input:** one email address, with no spaces.

**Output:** for a valid email, two lines:

```text
User: asha.rao
Domain: gmail.com
```

Otherwise, `Invalid email`.

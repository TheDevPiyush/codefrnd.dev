s = [c.lower() for c in input() if c.isascii() and c.isalnum()]
print("yes" if s == s[::-1] else "no")

line = input()
print("".join(c.lower() if "A" <= c <= "Z" else c.upper() if "a" <= c <= "z" else c for c in line))

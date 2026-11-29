a, b = map(int, input().split())
x, y = a, b
while y:
    x, y = y, x % y
print(f"GCD: {x}")
print(f"LCM: {a // x * b}")

def is_armstrong(x):
    digits = str(x)
    return sum(int(d) ** len(digits) for d in digits) == x


n = int(input())
print(" ".join(str(x) for x in range(1, n + 1) if is_armstrong(x)))

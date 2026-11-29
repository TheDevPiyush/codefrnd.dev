def is_prime(n):
    if n < 2:
        return False
    for d in range(2, n):
        if n % d == 0:
            return False
    return True


n = int(input())
count = 0
for i in range(1, n + 1):
    if is_prime(i):
        count += 1
print(count)

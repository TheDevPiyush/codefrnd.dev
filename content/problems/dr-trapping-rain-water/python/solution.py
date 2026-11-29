input()
h = list(map(int, input().split()))
n = len(h)
left = [0] * n
right = [0] * n
for i in range(n):
    left[i] = max(h[i], left[i - 1] if i else 0)
for i in range(n - 1, -1, -1):
    right[i] = max(h[i], right[i + 1] if i < n - 1 else 0)
print(sum(min(left[i], right[i]) - h[i] for i in range(n)))

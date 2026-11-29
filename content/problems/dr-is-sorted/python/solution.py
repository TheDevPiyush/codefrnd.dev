input()
a = list(map(int, input().split()))
print("yes" if all(a[i - 1] <= a[i] for i in range(1, len(a))) else "no")

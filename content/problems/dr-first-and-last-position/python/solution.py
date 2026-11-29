n, x = map(int, input().split())
a = input().split()
spots = [i for i, v in enumerate(a) if v == str(x)]
print(spots[0], spots[-1]) if spots else print(-1, -1)

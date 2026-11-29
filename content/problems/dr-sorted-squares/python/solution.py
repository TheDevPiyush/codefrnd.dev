input()
print(" ".join(map(str, sorted(x * x for x in map(int, input().split())))))

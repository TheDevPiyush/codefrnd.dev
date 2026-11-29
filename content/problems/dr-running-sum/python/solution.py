input()
total = 0
out = []
for x in map(int, input().split()):
    total += x
    out.append(total)
print(" ".join(map(str, out)))

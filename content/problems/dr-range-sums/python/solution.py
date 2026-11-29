import sys

data = sys.stdin.read().split()
n = int(data[0])
prefix = [0]
for x in data[1:n + 1]:
    prefix.append(prefix[-1] + int(x))
q = int(data[n + 1])
out = []
for k in range(q):
    l, r = int(data[n + 2 + 2 * k]), int(data[n + 3 + 2 * k])
    out.append(str(prefix[r + 1] - prefix[l]))
print("\n".join(out))

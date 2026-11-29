import heapq

n, m = map(int, input().split())
after = [[] for _ in range(n + 1)]
waiting = [0] * (n + 1)
for _ in range(m):
    a, b = map(int, input().split())
    after[a].append(b)
    waiting[b] += 1
ready = [t for t in range(1, n + 1) if waiting[t] == 0]
heapq.heapify(ready)
order = []
while ready:
    t = heapq.heappop(ready)
    order.append(t)
    for nxt in after[t]:
        waiting[nxt] -= 1
        if waiting[nxt] == 0:
            heapq.heappush(ready, nxt)
print(" ".join(map(str, order)) if len(order) == n else "impossible")

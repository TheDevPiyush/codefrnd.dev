n = int(input())
row = [1]
for i in range(n):
    print(" ".join(map(str, row)))
    row = [1] + [row[j - 1] + row[j] for j in range(1, len(row))] + [1]

n = int(input())
names = []
paid = []
for i in range(n):
    parts = input().split()
    names.append(parts[0])
    paid.append(int(parts[1]))

share = sum(paid) / n
print(f"Share: {share:.2f}")
for i in range(n):
    difference = round(paid[i] - share, 2)
    if difference > 0:
        print(f"{names[i]} gets back {difference:.2f}")
    elif difference < 0:
        print(f"{names[i]} owes {-difference:.2f}")
    else:
        print(f"{names[i]} is settled")

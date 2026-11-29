n = int(input())
first = int(input())
total = first
highest = first
for i in range(n - 1):
    marks = int(input())
    total += marks
    if marks > highest:
        highest = marks
print(f"Total: {total}")
print(f"Average: {total / n:.2f}")
print(f"Highest: {highest}")

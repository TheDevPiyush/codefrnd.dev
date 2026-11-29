def grade(marks):
    if marks >= 90:
        return "A"
    if marks >= 75:
        return "B"
    if marks >= 60:
        return "C"
    if marks >= 40:
        return "D"
    return "F"


n = int(input())
total = 0
best_marks = -1
best_name = ""
for i in range(n):
    parts = input().split()
    name = parts[0]
    marks = int(parts[1])
    print(name, marks, grade(marks))
    total += marks
    if marks > best_marks:
        best_marks = marks
        best_name = name
print(f"Class average: {total / n:.2f}")
print(f"Topper: {best_name}")

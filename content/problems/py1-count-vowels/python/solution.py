line = input()
vowels = 0
for ch in line:
    if ch in "aeiouAEIOU":
        vowels += 1
print(vowels)

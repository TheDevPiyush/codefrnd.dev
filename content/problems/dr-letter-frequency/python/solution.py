word = input().strip()
for ch in sorted(set(word)):
    print(ch, word.count(ch))

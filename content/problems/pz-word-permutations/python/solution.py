word = input().strip()
counts = {}
for ch in word:
    counts[ch] = counts.get(ch, 0) + 1
letters = sorted(counts)
out = []


def build(prefix):
    if len(prefix) == len(word):
        out.append(prefix)
        return
    for ch in letters:
        if counts[ch]:
            counts[ch] -= 1
            build(prefix + ch)
            counts[ch] += 1


build("")
print("\n".join(out))

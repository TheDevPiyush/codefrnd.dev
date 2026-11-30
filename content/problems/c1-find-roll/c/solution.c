#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int rolls[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &rolls[i]);
    }
    int wanted;
    scanf("%d", &wanted);
    int found_at = -1;
    for (int i = 0; i < n; i++) {
        if (rolls[i] == wanted) {
            found_at = i;
            break;
        }
    }
    if (found_at == -1) {
        printf("Not found\n");
    } else {
        printf("Found at position %d\n", found_at + 1);
    }
    return 0;
}

#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int row = 1; row <= n; row++) {
        for (int s = 1; s <= n - row; s++) {
            printf(" ");
        }
        for (int d = 1; d <= row; d++) {
            printf("%d", d);
        }
        for (int d = row - 1; d >= 1; d--) {
            printf("%d", d);
        }
        printf("\n");
    }
    return 0;
}

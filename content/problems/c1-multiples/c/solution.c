#include <stdio.h>

int main(void) {
    int k, n;
    scanf("%d %d", &k, &n);
    if (k > n) {
        printf("None\n");
        return 0;
    }
    for (int m = k; m <= n; m += k) {
        printf("%d ", m);
    }
    printf("\n");
    return 0;
}

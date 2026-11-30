#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int first;
    scanf("%d", &first);
    int total = first, highest = first, lowest = first;
    for (int i = 1; i < n; i++) {
        int t;
        scanf("%d", &t);
        total += t;
        if (t > highest) {
            highest = t;
        }
        if (t < lowest) {
            lowest = t;
        }
    }
    printf("Average: %.2f\n", (double) total / n);
    printf("Highest: %d\n", highest);
    printf("Lowest: %d\n", lowest);
    return 0;
}

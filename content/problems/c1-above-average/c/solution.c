#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int marks[100];
    int total = 0;
    for (int i = 0; i < n; i++) {
        scanf("%d", &marks[i]);
        total += marks[i];
    }
    double average = (double) total / n;
    int above = 0;
    for (int i = 0; i < n; i++) {
        if (marks[i] > average) {
            above++;
        }
    }
    printf("Average: %.2f\n", average);
    printf("Above average: %d\n", above);
    return 0;
}

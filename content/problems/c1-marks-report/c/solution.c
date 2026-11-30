#include <stdio.h>

int total(int marks[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += marks[i];
    }
    return sum;
}

int topper(int marks[], int n) {
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (marks[i] > marks[best]) {
            best = i;
        }
    }
    return best;
}

int main(void) {
    int n;
    scanf("%d", &n);
    int marks[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &marks[i]);
    }
    int sum = total(marks, n);
    int best = topper(marks, n);
    printf("Total: %d\n", sum);
    printf("Average: %.2f\n", (double) sum / n);
    printf("Topper: student %d with %d\n", best + 1, marks[best]);
    return 0;
}

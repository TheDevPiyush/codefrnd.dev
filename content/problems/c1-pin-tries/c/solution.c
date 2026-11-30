#include <stdio.h>

int main(void) {
    int pin;
    scanf("%d", &pin);
    for (int attempt = 1; attempt <= 3; attempt++) {
        int guess;
        scanf("%d", &guess);
        if (guess == pin) {
            printf("PIN accepted\n");
            break;
        }
        if (attempt == 3) {
            printf("Card blocked\n");
        } else {
            printf("Wrong PIN, %d tries left\n", 3 - attempt);
        }
    }
    return 0;
}

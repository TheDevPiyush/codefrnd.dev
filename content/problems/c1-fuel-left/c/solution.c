#include <stdio.h>

int main(void) {
    int fuel = 5000;
    printf("Start: %d ml\n", fuel);
    fuel -= 1200;
    printf("After trip 1: %d ml\n", fuel);
    fuel -= 850;
    printf("After trip 2: %d ml\n", fuel);
    fuel -= 1430;
    printf("After trip 3: %d ml\n", fuel);
    return 0;
}

#include <stdio.h>
#include <string.h>

int main(void) {
    char name[100];
    fgets(name, sizeof name, stdin);
    int len = strlen(name);
    if (len > 0 && name[len - 1] == '\n') {
        name[len - 1] = '\0';
        len--;
    }
    printf("+");
    for (int i = 0; i < len + 2; i++) {
        printf("-");
    }
    printf("+\n");
    printf("| %s |\n", name);
    printf("+");
    for (int i = 0; i < len + 2; i++) {
        printf("-");
    }
    printf("+\n");
    return 0;
}

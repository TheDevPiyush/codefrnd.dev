#include <stdio.h>
#include <string.h>

void print_line(char c, int length) {
    for (int i = 0; i < length; i++) {
        printf("%c", c);
    }
    printf("\n");
}

int main(void) {
    char title[100];
    fgets(title, sizeof title, stdin);
    int len = strlen(title);
    if (len > 0 && title[len - 1] == '\n') {
        title[len - 1] = '\0';
        len--;
    }
    char c;
    scanf(" %c", &c);
    print_line(c, len + 4);
    printf("  %s\n", title);
    print_line(c, len + 4);
    return 0;
}

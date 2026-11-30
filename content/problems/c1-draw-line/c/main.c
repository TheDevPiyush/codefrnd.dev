#include <stdio.h>
#include <string.h>

void print_line(char c, int length) {
    // Print c, length times, then a new line.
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
    // Use print_line to frame the title.
    return 0;
}

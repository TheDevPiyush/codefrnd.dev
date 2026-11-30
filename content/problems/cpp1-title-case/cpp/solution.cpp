#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    for (int i = 0; i < line.size(); i++) {
        if (i == 0 || line[i - 1] == ' ') {
            line[i] = toupper(line[i]);
        } else {
            line[i] = tolower(line[i]);
        }
    }
    cout << line << endl;
    return 0;
}

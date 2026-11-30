#include <iostream>
#include <string>
using namespace std;

void banner(string word) {
    string border(word.size() + 4, '*');
    cout << border << endl;
    cout << "* " << word << " *" << endl;
    cout << border << endl;
}

int main() {
    string first, second;
    cin >> first >> second;
    banner(first);
    banner(second);
    return 0;
}

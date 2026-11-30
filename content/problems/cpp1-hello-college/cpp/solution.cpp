#include <iostream>
#include <string>
using namespace std;

int main() {
    string name, college;
    getline(cin, name);
    getline(cin, college);
    cout << name << " from " << college << " says hello!" << endl;
    return 0;
}

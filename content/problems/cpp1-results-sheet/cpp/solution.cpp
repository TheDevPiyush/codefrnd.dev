#include <iostream>
#include <string>
using namespace std;

bool passed(int a, int b, int c) {
    return a >= 35 && b >= 35 && c >= 35;
}

int main() {
    int n;
    cin >> n;
    string top_name;
    int top_total = -1;
    for (int i = 0; i < n; i++) {
        string name;
        int m1, m2, m3;
        cin >> name >> m1 >> m2 >> m3;
        int total = m1 + m2 + m3;
        bool pass = passed(m1, m2, m3);
        cout << name << ": " << total << (pass ? " PASS" : " FAIL") << endl;
        if (pass && total > top_total) {
            top_total = total;
            top_name = name;
        }
    }
    if (top_total == -1) {
        cout << "Class topper: none" << endl;
    } else {
        cout << "Class topper: " << top_name << " with " << top_total << endl;
    }
    return 0;
}

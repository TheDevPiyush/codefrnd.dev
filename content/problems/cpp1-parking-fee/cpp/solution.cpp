#include <iostream>
using namespace std;

int fee(int first_two, int per_hour, int cap, int hours) {
    int total = first_two + max(hours - 2, 0) * per_hour;
    return min(total, cap);
}

int main() {
    char vehicle;
    int hours;
    cin >> vehicle >> hours;
    if (hours < 1 || hours > 24) {
        cout << "Invalid" << endl;
    } else if (vehicle == 'B') {
        cout << "Fee: " << fee(10, 5, 60, hours) << endl;
    } else if (vehicle == 'C') {
        cout << "Fee: " << fee(30, 20, 200, hours) << endl;
    } else {
        cout << "Invalid" << endl;
    }
    return 0;
}

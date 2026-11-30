#include <iostream>
using namespace std;

int main() {
    int need;
    cin >> need;
    if (need <= 0) {
        cout << "No pack needed" << endl;
    } else if (need <= 1) {
        cout << "Buy the 1 GB pack for 19 rupees" << endl;
    } else if (need <= 3) {
        cout << "Buy the 3 GB pack for 49 rupees" << endl;
    } else if (need <= 6) {
        cout << "Buy the 6 GB pack for 89 rupees" << endl;
    } else if (need <= 12) {
        cout << "Buy the 12 GB pack for 149 rupees" << endl;
    } else {
        cout << "No single pack is enough" << endl;
    }
    return 0;
}

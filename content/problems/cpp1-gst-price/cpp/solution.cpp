#include <iostream>
#include <iomanip>
using namespace std;

double gst_rate(char category) {
    switch (category) {
        case 'F': return 5;
        case 'E': return 18;
        case 'L': return 28;
        default: return 12;
    }
}

double price_with_gst(int price, char category) {
    return price + price * gst_rate(category) / 100;
}

int main() {
    int n;
    cin >> n;
    cout << fixed << setprecision(2);
    double total = 0;
    for (int i = 1; i <= n; i++) {
        int price;
        char category;
        cin >> price >> category;
        double final_price = price_with_gst(price, category);
        cout << "Item " << i << ": " << final_price << endl;
        total += final_price;
    }
    cout << "Total: " << total << endl;
    return 0;
}

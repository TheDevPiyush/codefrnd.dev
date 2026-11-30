#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int total = 0, best_over = 0, best_runs = -1, maidens = 0;
    for (int i = 1; i <= n; i++) {
        int runs;
        cin >> runs;
        total += runs;
        if (runs > best_runs) {
            best_runs = runs;
            best_over = i;
        }
        if (runs == 0) {
            maidens++;
        }
    }
    cout << "Total: " << total << endl;
    cout << "Best over: " << best_over << " (" << best_runs << " runs)" << endl;
    cout << "Maidens: " << maidens << endl;
    return 0;
}

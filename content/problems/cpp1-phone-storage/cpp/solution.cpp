#include <iostream>
using namespace std;

int main() {
    int free_mb = 12000;
    cout << "Free space: " << free_mb << " MB" << endl;
    free_mb -= 1850;
    cout << "After WhatsApp: " << free_mb << " MB" << endl;
    free_mb -= 720;
    cout << "After Instagram: " << free_mb << " MB" << endl;
    free_mb -= 2430;
    cout << "After BGMI: " << free_mb << " MB" << endl;
    return 0;
}

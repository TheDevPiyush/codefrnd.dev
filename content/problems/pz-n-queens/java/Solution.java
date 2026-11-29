import java.util.*;

public class Main {
    static int n;

    static int place(int row, int cols, int d1, int d2) {
        if (row == n) return 1;
        int count = 0;
        for (int c = 0; c < n; c++) {
            int a = 1 << c, b = 1 << (row - c + n), d = 1 << (row + c);
            if ((cols & a) != 0 || (d1 & b) != 0 || (d2 & d) != 0) continue;
            count += place(row + 1, cols | a, d1 | b, d2 | d);
        }
        return count;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        System.out.println(place(0, 0, 0, 0));
    }
}

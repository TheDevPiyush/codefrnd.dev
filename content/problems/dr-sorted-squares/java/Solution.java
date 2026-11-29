import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int[] squares = new int[n];
        int lo = 0, hi = n - 1;
        for (int w = n - 1; w >= 0; w--) {
            if (Math.abs(a[lo]) > Math.abs(a[hi])) squares[w] = a[lo] * a[lo++];
            else squares[w] = a[hi] * a[hi--];
        }
        a = squares;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) out.append(' ');
            out.append(a[i]);
        }
        System.out.println(out);
    }
}

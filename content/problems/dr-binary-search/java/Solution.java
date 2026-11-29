import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int q = sc.nextInt();
        StringBuilder out = new StringBuilder();
        for (int k = 0; k < q; k++) {
            int i = Arrays.binarySearch(a, sc.nextInt());
            out.append(i >= 0 ? i : -1).append('\n');
        }
        System.out.print(out);
    }
}

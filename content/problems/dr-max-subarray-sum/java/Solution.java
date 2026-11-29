import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        long here = a[0], best = a[0];
        for (int i = 1; i < n; i++) {
            here = Math.max(a[i], here + a[i]);
            best = Math.max(best, here);
        }
        System.out.println(best);
    }
}

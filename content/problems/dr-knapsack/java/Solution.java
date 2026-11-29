import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), W = sc.nextInt();
        long[] best = new long[W + 1];
        for (int i = 0; i < n; i++) {
            int w = sc.nextInt();
            long v = sc.nextLong();
            for (int cap = W; cap >= w; cap--) best[cap] = Math.max(best[cap], best[cap - w] + v);
        }
        System.out.println(best[W]);
    }
}

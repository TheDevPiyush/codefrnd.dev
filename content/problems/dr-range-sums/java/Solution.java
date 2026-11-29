import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] prefix = new long[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + sc.nextLong();
        int q = sc.nextInt();
        StringBuilder out = new StringBuilder();
        for (int k = 0; k < q; k++) {
            int l = sc.nextInt(), r = sc.nextInt();
            out.append(prefix[r + 1] - prefix[l]).append('\n');
        }
        System.out.print(out);
    }
}

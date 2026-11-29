import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        Set<Integer> seen = new HashSet<>();
        StringBuilder out = new StringBuilder();
        for (int x : a) {
            if (seen.add(x)) {
                if (out.length() > 0) out.append(' ');
                out.append(x);
            }
        }
        System.out.println(out);
    }
}

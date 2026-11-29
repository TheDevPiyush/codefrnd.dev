import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Set<Integer> a = new HashSet<>();
        for (int i = 0; i < n; i++) a.add(sc.nextInt());
        int m = sc.nextInt();
        TreeSet<Integer> common = new TreeSet<>();
        for (int i = 0; i < m; i++) {
            int x = sc.nextInt();
            if (a.contains(x)) common.add(x);
        }
        StringBuilder out = new StringBuilder();
        for (int x : common) {
            if (out.length() > 0) out.append(' ');
            out.append(x);
        }
        System.out.println(common.isEmpty() ? "none" : out.toString());
    }
}

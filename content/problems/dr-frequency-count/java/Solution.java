import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        TreeMap<Integer, Integer> counts = new TreeMap<>();
        for (int x : a) counts.merge(x, 1, Integer::sum);
        StringBuilder out = new StringBuilder();
        for (Map.Entry<Integer, Integer> e : counts.entrySet()) {
            out.append(e.getKey()).append(' ').append(e.getValue()).append('\n');
        }
        System.out.print(out);
    }
}

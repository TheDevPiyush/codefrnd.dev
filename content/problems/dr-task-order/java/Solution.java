import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        List<List<Integer>> after = new ArrayList<>();
        for (int i = 0; i <= n; i++) after.add(new ArrayList<>());
        int[] waiting = new int[n + 1];
        for (int i = 0; i < m; i++) {
            int a = sc.nextInt(), b = sc.nextInt();
            after.get(a).add(b);
            waiting[b]++;
        }
        PriorityQueue<Integer> ready = new PriorityQueue<>();
        for (int t = 1; t <= n; t++) if (waiting[t] == 0) ready.add(t);
        StringBuilder out = new StringBuilder();
        int done = 0;
        while (!ready.isEmpty()) {
            int t = ready.poll();
            if (done++ > 0) out.append(' ');
            out.append(t);
            for (int next : after.get(t)) if (--waiting[next] == 0) ready.add(next);
        }
        System.out.println(done == n ? out.toString() : "impossible");
    }
}

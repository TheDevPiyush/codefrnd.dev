import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        List<List<int[]>> roads = new ArrayList<>();
        for (int i = 0; i <= n; i++) roads.add(new ArrayList<>());
        for (int i = 0; i < m; i++) {
            int u = sc.nextInt(), v = sc.nextInt(), w = sc.nextInt();
            roads.get(u).add(new int[] {v, w});
            roads.get(v).add(new int[] {u, w});
        }
        long[] dist = new long[n + 1];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[1] = 0;
        PriorityQueue<long[]> heap = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        heap.add(new long[] {0, 1});
        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            int u = (int) top[1];
            if (top[0] > dist[u]) continue;
            for (int[] road : roads.get(u)) {
                long nd = top[0] + road[1];
                if (nd < dist[road[0]]) {
                    dist[road[0]] = nd;
                    heap.add(new long[] {nd, road[0]});
                }
            }
        }
        StringBuilder out = new StringBuilder();
        for (int t = 1; t <= n; t++) {
            if (t > 1) out.append(' ');
            out.append(dist[t] == Long.MAX_VALUE ? -1 : dist[t]);
        }
        System.out.println(out);
    }
}

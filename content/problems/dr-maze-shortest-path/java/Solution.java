import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int R = sc.nextInt(), C = sc.nextInt();
        char[][] g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = sc.next().toCharArray();
        int[][] dist = new int[R][C];
        for (int[] row : dist) Arrays.fill(row, -1);
        dist[0][0] = 0;
        ArrayDeque<int[]> queue = new ArrayDeque<>();
        queue.add(new int[] {0, 0});
        int[][] moves = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!queue.isEmpty()) {
            int[] cell = queue.poll();
            for (int[] m : moves) {
                int nr = cell[0] + m[0], nc = cell[1] + m[1];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == '.' && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[cell[0]][cell[1]] + 1;
                    queue.add(new int[] {nr, nc});
                }
            }
        }
        System.out.println(dist[R - 1][C - 1]);
    }
}

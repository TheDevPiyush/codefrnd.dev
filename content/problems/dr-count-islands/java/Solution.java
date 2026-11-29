import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int R = sc.nextInt(), C = sc.nextInt();
        char[][] g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = sc.next().toCharArray();
        int islands = 0;
        int[][] moves = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int r = 0; r < R; r++) {
            for (int c = 0; c < C; c++) {
                if (g[r][c] != '#') continue;
                islands++;
                g[r][c] = '.';
                ArrayDeque<int[]> stack = new ArrayDeque<>();
                stack.push(new int[] {r, c});
                while (!stack.isEmpty()) {
                    int[] cell = stack.pop();
                    for (int[] m : moves) {
                        int ny = cell[0] + m[0], nx = cell[1] + m[1];
                        if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == '#') {
                            g[ny][nx] = '.';
                            stack.push(new int[] {ny, nx});
                        }
                    }
                }
            }
        }
        System.out.println(islands);
    }
}

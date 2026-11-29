import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int[] stack = new int[n + 1];
        int top = 0;
        long best = 0;
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : a[i];
            while (top > 0 && a[stack[top - 1]] >= h) {
                int height = a[stack[--top]];
                int left = top == 0 ? -1 : stack[top - 1];
                best = Math.max(best, (long) height * (i - left - 1));
            }
            stack[top++] = i;
        }
        System.out.println(best);
    }
}

import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int lo = 0, hi = n - 1, leftMax = 0, rightMax = 0;
        long water = 0;
        while (lo <= hi) {
            if (a[lo] <= a[hi]) {
                leftMax = Math.max(leftMax, a[lo]);
                water += leftMax - a[lo++];
            } else {
                rightMax = Math.max(rightMax, a[hi]);
                water += rightMax - a[hi--];
            }
        }
        System.out.println(water);
    }
}

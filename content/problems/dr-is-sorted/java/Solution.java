import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        boolean sorted = true;
        for (int i = 1; i < n; i++) if (a[i - 1] > a[i]) sorted = false;
        System.out.println(sorted ? "yes" : "no");
    }
}

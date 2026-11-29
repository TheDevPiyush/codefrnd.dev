import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), x = sc.nextInt();
        int first = -1, last = -1;
        for (int i = 0; i < n; i++) {
            if (sc.nextInt() == x) {
                if (first == -1) first = i;
                last = i;
            }
        }
        System.out.println(first + " " + last);
    }
}

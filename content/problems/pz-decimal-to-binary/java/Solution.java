import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        if (n == 0) {
            System.out.println(0);
        } else {
            StringBuilder bits = new StringBuilder();
            while (n > 0) {
                bits.append(n % 2);
                n /= 2;
            }
            System.out.println(bits.reverse());
        }
    }
}

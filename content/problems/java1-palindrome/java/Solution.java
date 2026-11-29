import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next().toLowerCase();
        String reversed = new StringBuilder(word).reverse().toString();
        System.out.println(word.equals(reversed) ? "yes" : "no");
    }
}

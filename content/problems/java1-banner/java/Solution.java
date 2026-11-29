import java.util.Scanner;

public class Main {
    static void banner(String word) {
        StringBuilder border = new StringBuilder("+");
        for (int i = 0; i < word.length() + 2; i++) {
            border.append('-');
        }
        border.append('+');
        System.out.println(border);
        System.out.println("| " + word + " |");
        System.out.println(border);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String first = sc.next();
        String second = sc.next();
        banner(first);
        banner(second);
    }
}

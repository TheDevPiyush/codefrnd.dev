import java.util.Scanner;

public class Main {
    static void banner(String word) {
        // Print the word inside a border.
        System.out.println(word);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String first = sc.next();
        String second = sc.next();
        banner(first);
        banner(second);
    }
}

import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();
        StringBuilder out = new StringBuilder();
        for (char c : line.toCharArray()) {
            if (c >= 'A' && c <= 'Z') out.append((char) (c + 32));
            else if (c >= 'a' && c <= 'z') out.append((char) (c - 32));
            else out.append(c);
        }
        System.out.println(out);
    }
}

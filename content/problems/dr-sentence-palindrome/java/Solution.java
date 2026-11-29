import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();
        StringBuilder clean = new StringBuilder();
        for (char c : line.toCharArray()) {
            if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) clean.append(c);
            else if (c >= 'A' && c <= 'Z') clean.append((char) (c + 32));
        }
        String s = clean.toString();
        System.out.println(s.equals(clean.reverse().toString()) ? "yes" : "no");
    }
}

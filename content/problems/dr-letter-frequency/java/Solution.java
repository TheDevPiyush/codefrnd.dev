import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        int[] count = new int[26];
        for (char c : word.toCharArray()) count[c - 'a']++;
        for (int i = 0; i < 26; i++) if (count[i] > 0) System.out.println((char) ('a' + i) + " " + count[i]);
    }
}

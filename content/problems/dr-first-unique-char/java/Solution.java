import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;
        int answer = -1;
        for (int i = 0; i < s.length(); i++) {
            if (count[s.charAt(i) - 'a'] == 1) {
                answer = i;
                break;
            }
        }
        System.out.println(answer);
    }
}

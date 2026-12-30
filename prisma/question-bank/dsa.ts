import { mcq, coding, McqSeed, CodingSeed } from "./types";

const D = "dsa";

export const dsaMcqs: McqSeed[] = [
  mcq("DSA-001", D, "Arrays & Strings", "BEGINNER", "What is the time complexity of accessing an element by index in an array?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 0, "Arrays store elements contiguously, allowing constant-time address calculation."),
  mcq("DSA-002", D, "Arrays & Strings", "BEGINNER", "What is the worst-case time complexity of inserting at the beginning of a dynamic array?", ["O(1)", "O(log n)", "O(n)", "O(n^2)"], 2, "Every existing element must shift right by one position, taking O(n)."),
  mcq("DSA-003", D, "Arrays & Strings", "INTERMEDIATE", "Which technique solves the maximum subarray sum problem in O(n) time?", ["Binary Search", "Kadane's Algorithm", "Floyd-Warshall", "Trie traversal"], 1, "Kadane's Algorithm maintains the best subarray ending at the current index in O(n) time and O(1) space."),
  mcq("DSA-004", D, "Arrays & Strings", "INTERMEDIATE", "When is the sliding window technique most effective?", ["On arbitrary unsorted graphs", "On contiguous subarrays or substrings with a monotonic condition", "On binary trees", "For matrix multiplication"], 1, "Sliding window avoids re-scanning overlapping contiguous ranges, achieving O(n) complexity."),
  mcq("DSA-005", D, "Arrays & Strings", "INTERMEDIATE", "What is the space complexity of a prefix sum array for N integers?", ["O(1)", "O(log n)", "O(n)", "O(n^2)"], 2, "A prefix sum array stores N (or N+1) cumulative totals, taking O(n) space."),
  mcq("DSA-006", D, "Arrays & Strings", "ADVANCED", "Which string matching algorithm avoids backtracking in the text using a prefix (LPS) array?", ["Naive scan", "KMP (Knuth-Morris-Pratt)", "Bubble sort", "Selection search"], 1, "KMP achieves O(n + m) worst-case string search using the longest proper prefix-suffix table."),
  mcq("DSA-007", D, "Arrays & Strings", "INTERMEDIATE", "What is the optimal time complexity to solve Two Sum on an unsorted array?", ["O(n^2)", "O(n log n)", "O(n)", "O(1)"], 2, "A hash map stores seen values and finds complements in O(n) average time and O(n) space."),
  mcq("DSA-008", D, "Linked Lists & Stacks", "BEGINNER", "Which data structure follows the LIFO (Last In, First Out) principle?", ["Queue", "Stack", "Heap", "Graph"], 1, "Stacks push and pop from the same top end (LIFO)."),
  mcq("DSA-009", D, "Linked Lists & Stacks", "BEGINNER", "Which data structure is used for level-order traversal (BFS)?", ["Stack", "Queue", "Binary Search Tree", "Hash Set"], 1, "A FIFO queue ensures nodes are visited in order of distance from the root."),
  mcq("DSA-010", D, "Linked Lists & Stacks", "INTERMEDIATE", "Which algorithm detects a cycle in a singly linked list in O(1) extra space?", ["HashSet tracking", "Floyd's Tortoise and Hare (slow/fast pointers)", "Merge Sort", "Binary Search"], 1, "If a cycle exists, the fast pointer advancing 2 steps eventually meets the slow pointer advancing 1 step."),
  mcq("DSA-011", D, "Linked Lists & Stacks", "INTERMEDIATE", "What is the time complexity of deleting a node at the head of a singly linked list?", ["O(1)", "O(log n)", "O(n)", "O(n^2)"], 0, "Updating the head pointer to head.next takes constant O(1) time."),
  mcq("DSA-012", D, "Linked Lists & Stacks", "INTERMEDIATE", "Which structure evaluates postfix (Reverse Polish) expressions cleanly?", ["Queue", "Stack", "Priority Queue", "Union-Find"], 1, "Operands are pushed onto a stack and operators pop their required operands."),
  mcq("DSA-013", D, "Linked Lists & Stacks", "ADVANCED", "What is a monotonic stack commonly used to find in O(n) time?", ["Shortest path in weighted graph", "Next greater or next smaller element for each index", "Minimum spanning tree", "Median of stream"], 1, "Each element is pushed and popped at most once, solving next-greater-element problems in O(n)."),
  mcq("DSA-014", D, "Linked Lists & Stacks", "INTERMEDIATE", "Which data structure best implements an LRU Cache with O(1) get and put?", ["Sorted array", "HashMap + Doubly Linked List", "Stack + Queue", "Min-Heap"], 1, "The HashMap provides O(1) lookup and the doubly linked list moves/evicts nodes in O(1)."),
  mcq("DSA-015", D, "Trees & Heaps", "BEGINNER", "In which traversal of a Binary Search Tree (BST) are nodes visited in sorted ascending order?", ["Preorder", "Inorder", "Postorder", "Level-order"], 1, "Inorder (Left -> Root -> Right) visits BST keys in non-decreasing sorted order."),
  mcq("DSA-016", D, "Trees & Heaps", "BEGINNER", "What is the worst-case height of an unbalanced BST with N nodes?", ["O(log n)", "O(n)", "O(1)", "O(sqrt(n))"], 1, "Inserting sorted data creates a skewed linked-list-like tree of height N."),
  mcq("DSA-017", D, "Trees & Heaps", "INTERMEDIATE", "What is the time complexity of inserting an element into a binary heap of size N?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 1, "Insertion appends at the leaf and sifts up along the tree height O(log n)."),
  mcq("DSA-018", D, "Trees & Heaps", "INTERMEDIATE", "What is the time complexity of building a binary heap from an unsorted array using Floyd's heapify?", ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"], 0, "Bottom-up heapify runs in linear O(n) time."),
  mcq("DSA-019", D, "Trees & Heaps", "INTERMEDIATE", "Which self-balancing BST guarantees worst-case O(log n) lookup, insert, and delete?", ["Naive BST", "AVL Tree / Red-Black Tree", "Linked List", "Hash Map"], 1, "AVL and Red-Black trees rebalance via rotations to keep height O(log n)."),
  mcq("DSA-020", D, "Trees & Heaps", "ADVANCED", "What is the primary use case of a Trie (prefix tree)?", ["Matrix inversion", "Fast prefix matching and autocomplete across strings", "Shortest path in dense graphs", "Sorting floating-point numbers"], 1, "A Trie searches words/prefixes in O(L) where L is the word length."),
  mcq("DSA-021", D, "Trees & Heaps", "ADVANCED", "Which data structure efficiently answers range sum queries AND point updates in O(log n)?", ["Prefix sum array", "Segment Tree or Fenwick Tree (BIT)", "Hash Table", "Stack"], 1, "Segment Trees and Fenwick Trees support both updates and range aggregates in O(log n)."),
  mcq("DSA-022", D, "Trees & Heaps", "INTERMEDIATE", "How do you find the K largest elements in a stream of N numbers efficiently?", ["Sort after every insertion", "Maintain a Min-Heap of size K", "Use a Stack", "Scan linearly each query"], 1, "A Min-Heap of size K keeps the K largest elements with O(N log K) total time."),
  mcq("DSA-023", D, "Graphs & BFS/DFS", "BEGINNER", "What is the time complexity of BFS on a graph with V vertices and E edges using an adjacency list?", ["O(V)", "O(E)", "O(V + E)", "O(V * E)"], 2, "Every vertex is enqueued once and every edge is explored at most twice (undirected) or once (directed)."),
  mcq("DSA-024", D, "Graphs & BFS/DFS", "INTERMEDIATE", "Which algorithm finds shortest paths in a graph with non-negative edge weights?", ["Kruskal's", "Dijkstra's Algorithm", "DFS", "Topological Sort"], 1, "Dijkstra greedily finalizes the closest unvisited node; it requires non-negative edge weights."),
  mcq("DSA-025", D, "Graphs & BFS/DFS", "INTERMEDIATE", "Why does Dijkstra's algorithm fail with negative edge weights?", ["It runs infinitely on trees", "Once a vertex is finalized, a later negative edge could offer a shorter path", "It cannot store negative ints", "Priority queues crash"], 1, "Use Bellman-Ford when negative edge weights may exist."),
  mcq("DSA-026", D, "Graphs & BFS/DFS", "INTERMEDIATE", "Topological sorting is only possible on which type of graph?", ["Undirected cyclic graph", "Directed Acyclic Graph (DAG)", "Complete graph", "Disconnected tree"], 1, "A cycle makes linear dependency ordering impossible."),
  mcq("DSA-027", D, "Graphs & BFS/DFS", "INTERMEDIATE", "Which data structure powers Kruskal's Minimum Spanning Tree algorithm to detect cycles quickly?", ["Stack", "Disjoint Set Union (Union-Find)", "Trie", "Queue"], 1, "Union-Find with path compression and union by rank runs in near O(1) amortized time per operation."),
  mcq("DSA-028", D, "Graphs & BFS/DFS", "ADVANCED", "What is the time complexity of Bellman-Ford on a graph with V vertices and E edges?", ["O(V + E)", "O(E log V)", "O(V * E)", "O(V^3)"], 2, "Bellman-Ford relaxes all E edges V - 1 times, taking O(V * E), and can detect negative cycles."),
  mcq("DSA-029", D, "Graphs & BFS/DFS", "ADVANCED", "Which algorithm computes all-pairs shortest paths in O(V^3) time?", ["BFS", "Floyd-Warshall", "Prim's", "Kahn's Algorithm"], 1, "Floyd-Warshall uses DP over intermediate vertices k to compute shortest paths between all pairs."),
  mcq("DSA-030", D, "Graphs & BFS/DFS", "INTERMEDIATE", "Which algorithm finds shortest path in an UNWEIGHTED graph?", ["DFS", "BFS", "Prim's", "Bellman-Ford"], 1, "BFS explores vertices in non-decreasing edge distance from the source."),
  mcq("DSA-031", D, "Dynamic Programming", "BEGINNER", "What are the two defining properties of a problem suited for Dynamic Programming?", ["Sorting and Searching", "Optimal substructure and overlapping subproblems", "Randomness and Hashing", "Concurrency and Locks"], 1, "DP caches solutions to overlapping subproblems that build up an optimal solution."),
  mcq("DSA-032", D, "Dynamic Programming", "INTERMEDIATE", "What is the difference between memoization and tabulation?", ["Memoization is bottom-up; tabulation is top-down", "Memoization is top-down recursion with caching; tabulation is bottom-up iterative", "Tabulation cannot be optimized", "They are identical"], 1, "Memoization computes lazily top-down; tabulation fills a DP table iteratively bottom-up."),
  mcq("DSA-033", D, "Dynamic Programming", "INTERMEDIATE", "What is the time complexity of the standard 0/1 Knapsack DP with N items and capacity W?", ["O(N + W)", "O(N * W)", "O(2^N)", "O(N log W)"], 1, "0/1 Knapsack fills a state space of N items by W capacities (pseudo-polynomial time)."),
  mcq("DSA-034", D, "Dynamic Programming", "INTERMEDIATE", "What is the optimal time complexity to find Longest Increasing Subsequence (LIS)?", ["O(n^2)", "O(n log n)", "O(n)", "O(2^n)"], 1, "Patience sorting with binary search achieves O(n log n) LIS length."),
  mcq("DSA-035", D, "Dynamic Programming", "INTERMEDIATE", "In Coin Change (minimum coins), why can a greedy approach fail?", ["Greedy always works", "For non-canonical coin systems (e.g., 1, 3, 4 for target 6), greedy picks 4+1+1 instead of 3+3", "DP cannot handle zeros", "Greedy is slower"], 1, "Only canonical coin sets guarantee greedy optimality; DP guarantees the global minimum."),
  mcq("DSA-036", D, "Dynamic Programming", "ADVANCED", "How can the space complexity of 0/1 Knapsack be reduced from O(N * W) to O(W)?", ["Iterate capacity W backwards in a 1D array", "Iterate capacity W forwards", "Use recursion", "Sort items alphabetically"], 0, "Updating dp[w] for w from W down to weight[i] prevents reusing the same item multiple times."),
  mcq("DSA-037", D, "Dynamic Programming", "INTERMEDIATE", "What is the recurrence for Edit Distance when characters s[i] and t[j] differ?", ["1 + min(insert, delete, replace)", "max(insert, delete)", "0", "dp[i-1][j-1]"], 0, "You pay cost 1 plus the optimal distance from inserting, deleting, or replacing one character."),
  mcq("DSA-038", D, "Sorting & Searching", "BEGINNER", "What is the time complexity of Binary Search on a sorted array of N elements?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 1, "Binary Search halves the search interval on every comparison."),
  mcq("DSA-039", D, "Sorting & Searching", "BEGINNER", "Which sorting algorithm has guaranteed O(n log n) time in best, average, and worst cases?", ["Quick Sort", "Merge Sort", "Bubble Sort", "Insertion Sort"], 1, "Merge Sort always splits evenly and merges in O(n), guaranteeing O(n log n)."),
  mcq("DSA-040", D, "Sorting & Searching", "INTERMEDIATE", "What is the worst-case time complexity of Quick Sort with naive pivot selection?", ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"], 2, "Already sorted data with a fixed first/last pivot yields unbalanced partitions and O(n^2) time."),
  mcq("DSA-041", D, "Sorting & Searching", "INTERMEDIATE", "What does it mean for a sorting algorithm to be 'stable'?", ["It never crashes", "Equal elements retain their original relative order", "It uses O(1) memory", "It runs in O(n) time"], 1, "Merge Sort and Insertion Sort are stable; standard Quick Sort and Heap Sort are not."),
  mcq("DSA-042", D, "Sorting & Searching", "INTERMEDIATE", "Which sort is fastest in practice on nearly sorted small arrays?", ["Insertion Sort", "Selection Sort", "Heap Sort", "Radix Sort"], 0, "Insertion Sort runs in nearly O(n) on almost-sorted input with tiny constant factors."),
  mcq("DSA-043", D, "Sorting & Searching", "ADVANCED", "What is the theoretical lower bound for comparison-based sorting of N elements?", ["Omega(n)", "Omega(n log n)", "Omega(n^2)", "Omega(log n)"], 1, "Decision tree height requires log2(n!) = Omega(n log n) comparisons."),
  mcq("DSA-044", D, "Sorting & Searching", "ADVANCED", "Which non-comparison sort can sort integers in a small known range K in O(N + K) time?", ["Quick Sort", "Counting Sort", "Merge Sort", "Bubble Sort"], 1, "Counting Sort tallies frequencies directly into buckets instead of comparing elements."),
  mcq("DSA-045", D, "Arrays & Strings", "BEGINNER", "Which notation represents an asymptotic upper bound on algorithm growth?", ["Big-Omega (Ω)", "Big-O (O)", "Little-o (o)", "Theta-min"], 1, "Big-O bounds worst-case/upper growth rate as input size tends to infinity."),
  mcq("DSA-046", D, "Trees & Heaps", "INTERMEDIATE", "What is the maximum number of nodes at level L (root is level 0) of a binary tree?", ["L", "2L", "2^L", "2^(L+1)"], 2, "Each level doubles the possible nodes, giving 2^L at level L."),
  mcq("DSA-047", D, "Graphs & BFS/DFS", "INTERMEDIATE", "In DFS on a directed graph, which edge type proves a cycle exists?", ["Tree edge", "Forward edge", "Back edge", "Cross edge"], 2, "A back edge points to an ancestor currently on the recursion stack, confirming a cycle."),
  mcq("DSA-048", D, "Sorting & Searching", "INTERMEDIATE", "How should you compute the midpoint of [lo, hi] safely to avoid integer overflow?", ["(lo + hi) / 2", "lo + (hi - lo) / 2", "hi - lo", "(lo * hi) / 2"], 1, "lo + Math.floor((hi - lo) / 2) avoids overflowing 32-bit signed integers."),
  mcq("DSA-049", D, "Linked Lists & Stacks", "BEGINNER", "Which operation is slower on a singly linked list compared to an array?", ["Insert at head", "Delete at head", "Random index access", "Dynamic resizing"], 2, "Linked lists require O(n) sequential traversal for index access."),
  mcq("DSA-050", D, "Dynamic Programming", "BEGINNER", "How many distinct ways are there to climb N stairs taking 1 or 2 steps at a time?", ["Same as Fibonacci(N+1)", "N^2", "2^N", "N!"], 0, "dp[n] = dp[n-1] + dp[n-2] with dp[1]=1, dp[2]=2."),
];

export const dsaCodings: CodingSeed[] = [
  coding(
    "DSA-C01", D, "Arrays & Strings", "BEGINNER", "Two Sum Indices",
    "Given target integer T on line 1 and space-separated integers on line 2, print the 0-based indices i j (i < j) of the two numbers adding up to T. Print -1 if none.",
    "Line 1: target T. Line 2: space-separated integers.",
    "Two space-separated indices i j, or -1.",
    "2 <= N <= 10^5",
    "Use a hash map storing value -> index as you scan once in O(n) time.",
    [
      { input: "9\n2 7 11 15", expectedOutput: "0 1", description: "Pair at start" },
      { input: "6\n3 2 4", expectedOutput: "1 2", description: "Pair in middle/end" },
      { input: "10\n1 2 3", expectedOutput: "-1", isHidden: true, description: "No solution" },
    ]
  ),
  coding(
    "DSA-C02", D, "Arrays & Strings", "INTERMEDIATE", "Maximum Subarray Sum (Kadane)",
    "Given space-separated integers (may include negatives), print the maximum sum of any non-empty contiguous subarray.",
    "A single line of space-separated integers.",
    "A single integer: maximum subarray sum.",
    "1 <= N <= 10^5, -10^5 <= a[i] <= 10^5",
    "Track currentSum = max(x, currentSum + x) and bestSum = max(bestSum, currentSum).",
    [
      { input: "-2 1 -3 4 -1 2 1 -5 4", expectedOutput: "6", description: "Classic Kadane example" },
      { input: "-5 -2 -9", expectedOutput: "-2", description: "All negative array" },
      { input: "1 2 3 4", expectedOutput: "10", isHidden: true, description: "All positive array" },
    ]
  ),
  coding(
    "DSA-C03", D, "Linked Lists & Stacks", "BEGINNER", "Valid Parentheses",
    "Given a string containing only '(', ')', '{', '}', '[', ']', print YES if balanced and properly nested, else NO.",
    "A single string of brackets.",
    "YES or NO.",
    "0 <= |S| <= 10^5",
    "Push opening brackets onto a stack and match each closing bracket against the stack top.",
    [
      { input: "({[]})", expectedOutput: "YES", description: "Nested valid" },
      { input: "(]", expectedOutput: "NO", description: "Mismatched type" },
      { input: "((())", expectedOutput: "NO", isHidden: true, description: "Unclosed bracket" },
    ]
  ),
  coding(
    "DSA-C04", D, "Sorting & Searching", "BEGINNER", "Binary Search Target",
    "Given target T on line 1 and sorted ascending integers on line 2, print the 0-based index of T or -1 if absent.",
    "Line 1: target T. Line 2: sorted space-separated integers.",
    "0-based index or -1.",
    "1 <= N <= 10^5",
    "Classic O(log n) binary search using lo + (hi - lo) // 2.",
    [
      { input: "9\n-1 0 3 5 9 12", expectedOutput: "4", description: "Found target" },
      { input: "2\n-1 0 3 5 9 12", expectedOutput: "-1", description: "Missing target" },
      { input: "1\n1", expectedOutput: "0", isHidden: true, description: "Single element" },
    ]
  ),
  coding(
    "DSA-C05", D, "Dynamic Programming", "INTERMEDIATE", "Climbing Stairs",
    "You can climb 1 or 2 steps at a time. Given N steps, print the number of distinct ways to reach the top.",
    "A single integer N.",
    "An integer count of distinct ways.",
    "1 <= N <= 45",
    "Iterative DP: ways(n) = ways(n-1) + ways(n-2) with ways(1)=1, ways(2)=2.",
    [
      { input: "2", expectedOutput: "2", description: "N=2" },
      { input: "3", expectedOutput: "3", description: "N=3" },
      { input: "10", expectedOutput: "89", isHidden: true, description: "N=10" },
    ]
  ),
  coding(
    "DSA-C06", D, "Arrays & Strings", "INTERMEDIATE", "Merge Overlapping Intervals",
    "Given N on line 1 followed by N lines of 'start end', merge all overlapping intervals and print them sorted, one per line.",
    "Line 1: integer N. Next N lines: two integers start end.",
    "Merged intervals sorted by start, one per line.",
    "1 <= N <= 10^4",
    "Sort intervals by start time, then merge whenever next.start <= current.end.",
    [
      { input: "4\n1 3\n2 6\n8 10\n15 18", expectedOutput: "1 6\n8 10\n15 18", description: "Single merge" },
      { input: "2\n1 4\n4 5", expectedOutput: "1 5", description: "Touching endpoints" },
      { input: "3\n5 10\n1 3\n2 6", expectedOutput: "1 10", isHidden: true, description: "Unsorted chain merge" },
    ]
  ),
  coding(
    "DSA-C07", D, "Dynamic Programming", "ADVANCED", "Coin Change (Min Coins)",
    "Given target amount A on line 1 and coin denominations on line 2, print the fewest coins needed to make A, or -1 if impossible.",
    "Line 1: amount A. Line 2: space-separated coin values.",
    "Minimum number of coins, or -1.",
    "0 <= A <= 10^4",
    "Bottom-up 1D DP initialized to infinity with dp[0] = 0.",
    [
      { input: "11\n1 2 5", expectedOutput: "3", description: "5+5+1" },
      { input: "3\n2", expectedOutput: "-1", description: "Impossible" },
      { input: "6\n1 3 4", expectedOutput: "2", isHidden: true, description: "Non-greedy 3+3" },
    ]
  ),
  coding(
    "DSA-C08", D, "Arrays & Strings", "INTERMEDIATE", "Longest Substring Without Repeating Chars",
    "Given a string S, print the length of the longest substring with all distinct characters.",
    "A single string S.",
    "Integer length.",
    "0 <= |S| <= 10^5",
    "Sliding window with a map storing last seen index of each character.",
    [
      { input: "abcabcbb", expectedOutput: "3", description: "abc" },
      { input: "bbbbb", expectedOutput: "1", description: "All same" },
      { input: "pwwkew", expectedOutput: "3", isHidden: true, description: "wke" },
    ]
  ),
  coding(
    "DSA-C09", D, "Arrays & Strings", "INTERMEDIATE", "Move Zeroes to End",
    "Given space-separated integers, move all 0s to the end while maintaining the relative order of non-zero elements.",
    "A single line of space-separated integers.",
    "Space-separated integers with zeroes at end.",
    "1 <= N <= 10^5",
    "Use a write pointer for non-zero values, then fill the remaining tail with zeroes.",
    [
      { input: "0 1 0 3 12", expectedOutput: "1 3 12 0 0", description: "Mixed zeroes" },
      { input: "0 0 1", expectedOutput: "1 0 0", description: "Leading zeroes" },
      { input: "1 2 3", expectedOutput: "1 2 3", isHidden: true, description: "No zeroes" },
    ]
  ),
  coding(
    "DSA-C10", D, "Trees & Heaps", "ADVANCED", "Kth Largest Element",
    "Given integer K on line 1 and space-separated integers on line 2, print the K-th largest element.",
    "Line 1: integer K. Line 2: space-separated integers.",
    "The K-th largest integer.",
    "1 <= K <= N <= 10^5",
    "Use a min-heap of size K or sort descending and index K-1.",
    [
      { input: "2\n3 2 1 5 6 4", expectedOutput: "5", description: "2nd largest" },
      { input: "4\n3 2 3 1 2 4 5 5 6", expectedOutput: "4", description: "With duplicates" },
      { input: "1\n-1 -2 -3", expectedOutput: "-1", isHidden: true, description: "Negatives" },
    ]
  ),
];

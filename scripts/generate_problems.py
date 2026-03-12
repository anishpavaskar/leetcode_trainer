#!/usr/bin/env python3
"""
Generate new problem entries for problems.ts from:
1. leetcode-problems repo (JSON descriptions)
2. leetcode_elo_final.csv (elo ratings)
3. NeetCode 150 category mapping (hardcoded below)
"""
import json
import csv
import os
import sys
import re

PROBLEMS_DIR = os.path.expanduser("~/Anish_Personal_projects/leetcode-problems/problems")
CSV_PATH = os.path.expanduser("~/Anish_Personal_projects/leetcode_trainer/leetcode_elo_final.csv")

EXISTING_IDS = {1,3,11,15,23,33,42,49,55,56,57,62,72,76,84,98,102,104,125,127,133,134,139,153,198,200,207,208,211,212,215,217,235,238,253,295,297,300,322,347,417,424,435,621,739,875,904,994,1004,1143}

# NeetCode 150 category → pattern mapping
PROBLEM_CATEGORIES = {
    # Arrays & Hashing
    242: ("Hashmap", "Arrays & Hashing"),
    36: ("Hashmap", "Arrays & Hashing"),
    271: ("Hashmap", "Arrays & Hashing"),
    128: ("Hashmap", "Arrays & Hashing"),
    # Two Pointers
    167: ("Two Pointers", "Two Pointers"),
    # Sliding Window
    121: ("Greedy", "Sliding Window"),  # Best time buy/sell is greedy/one-pass
    567: ("Sliding Window", "Sliding Window"),
    239: ("Monotonic Stack", "Sliding Window"),  # Sliding window max uses deque
    # Stack
    20: ("Monotonic Stack", "Stack"),
    150: ("Monotonic Stack", "Stack"),
    155: ("Monotonic Stack", "Stack"),
    853: ("Monotonic Stack", "Stack"),
    # Binary Search
    704: ("Binary Search", "Binary Search"),
    74: ("Binary Search", "Binary Search"),
    981: ("Binary Search", "Binary Search"),
    4: ("Binary Search", "Binary Search"),
    # Linked List
    21: ("Two Pointers", "Linked List"),
    206: ("Two Pointers", "Linked List"),
    141: ("Two Pointers", "Linked List"),
    19: ("Two Pointers", "Linked List"),
    2: ("Two Pointers", "Linked List"),
    287: ("Two Pointers", "Linked List"),
    143: ("Two Pointers", "Linked List"),
    25: ("Two Pointers", "Linked List"),
    138: ("Hashmap", "Linked List"),
    146: ("Hashmap", "Linked List"),
    # Trees
    226: ("DFS", "Trees"),
    100: ("DFS", "Trees"),
    543: ("DFS", "Trees"),
    1448: ("DFS", "Trees"),
    230: ("DFS", "Trees"),
    110: ("DFS", "Trees"),
    572: ("DFS", "Trees"),
    199: ("BFS", "Trees"),
    105: ("DFS", "Trees"),
    124: ("DFS", "Trees"),
    # Tries (already exist: 208, 211, 212)
    # Heap
    1046: ("Heap", "Heap / Priority Queue"),
    973: ("Heap", "Heap / Priority Queue"),
    703: ("Heap", "Heap / Priority Queue"),
    355: ("Heap", "Heap / Priority Queue"),
    # Backtracking
    78: ("Backtracking", "Backtracking"),
    46: ("Backtracking", "Backtracking"),
    17: ("Backtracking", "Backtracking"),
    39: ("Backtracking", "Backtracking"),
    22: ("Backtracking", "Backtracking"),
    79: ("Backtracking", "Backtracking"),
    90: ("Backtracking", "Backtracking"),
    131: ("Backtracking", "Backtracking"),
    40: ("Backtracking", "Backtracking"),
    51: ("Backtracking", "Backtracking"),
    # Graphs
    695: ("DFS", "Graphs"),
    286: ("BFS", "Graphs"),
    323: ("Union Find", "Graphs"),
    261: ("Union Find", "Graphs"),
    130: ("DFS", "Graphs"),
    684: ("Union Find", "Graphs"),
    210: ("Topological Sort", "Graphs"),
    # Advanced Graphs
    743: ("BFS", "Advanced Graphs"),
    787: ("Dynamic Programming", "Advanced Graphs"),
    1584: ("Greedy", "Advanced Graphs"),  # Prim's/Kruskal's
    269: ("Topological Sort", "Advanced Graphs"),
    778: ("Binary Search", "Advanced Graphs"),  # Binary search + BFS/UF
    332: ("DFS", "Advanced Graphs"),
    # 1-D DP
    70: ("Dynamic Programming", "1-D Dynamic Programming"),
    746: ("Dynamic Programming", "1-D Dynamic Programming"),
    152: ("Dynamic Programming", "1-D Dynamic Programming"),
    647: ("Dynamic Programming", "1-D Dynamic Programming"),
    213: ("Dynamic Programming", "1-D Dynamic Programming"),
    91: ("Dynamic Programming", "1-D Dynamic Programming"),
    416: ("Dynamic Programming", "1-D Dynamic Programming"),
    5: ("Dynamic Programming", "1-D Dynamic Programming"),
    # 2-D DP
    494: ("Dynamic Programming", "2-D Dynamic Programming"),
    309: ("Dynamic Programming", "2-D Dynamic Programming"),
    329: ("Dynamic Programming", "2-D Dynamic Programming"),
    115: ("Dynamic Programming", "2-D Dynamic Programming"),
    312: ("Dynamic Programming", "2-D Dynamic Programming"),
    97: ("Dynamic Programming", "2-D Dynamic Programming"),
    10: ("Dynamic Programming", "2-D Dynamic Programming"),
    # Greedy
    53: ("Greedy", "Greedy"),
    763: ("Greedy", "Greedy"),
    846: ("Greedy", "Greedy"),
    1899: ("Greedy", "Greedy"),
    45: ("Greedy", "Greedy"),
    678: ("Greedy", "Greedy"),
    # Intervals
    252: ("Interval", "Intervals"),
    1851: ("Interval", "Intervals"),
    # Math & Geometry
    202: ("Hashmap", "Math & Geometry"),
    66: ("Prefix Sum", "Math & Geometry"),
    73: ("Hashmap", "Math & Geometry"),
    54: ("Prefix Sum", "Math & Geometry"),
    48: ("Prefix Sum", "Math & Geometry"),
    43: ("Prefix Sum", "Math & Geometry"),
    50: ("Binary Search", "Math & Geometry"),
    2013: ("Hashmap", "Math & Geometry"),
    # Bit Manipulation
    191: ("Bit Manipulation", "Bit Manipulation"),
    338: ("Bit Manipulation", "Bit Manipulation"),
    190: ("Bit Manipulation", "Bit Manipulation"),
    136: ("Bit Manipulation", "Bit Manipulation"),
    268: ("Bit Manipulation", "Bit Manipulation"),
    371: ("Bit Manipulation", "Bit Manipulation"),
    7: ("Bit Manipulation", "Bit Manipulation"),
}

# Optimal approaches for each problem
OPTIMAL_APPROACHES = {
    2: "Traverse both lists simultaneously, adding digits with carry. Create new nodes for each sum digit.",
    4: "Use binary search on the shorter array to partition both arrays such that left halves contain the smaller elements.",
    5: "Expand around each center (both odd and even length). Track longest palindrome found.",
    7: "Pop digits with modulo, push onto result. Check for overflow before each multiplication.",
    10: "Use 2D DP where dp[i][j] means s[0..i-1] matches p[0..j-1]. Handle '.' and '*' cases.",
    17: "Map digits to letters, use backtracking to generate all combinations recursively.",
    19: "Use two pointers with n-gap. When fast reaches end, slow is at the node to remove.",
    20: "Push opening brackets onto stack. For closing brackets, check if top of stack matches.",
    21: "Use a dummy head and iterate both lists, always picking the smaller node.",
    22: "Backtrack with open/close counts. Add open if count < n, add close if close < open.",
    25: "Reverse k nodes at a time using iterative reversal. Track group boundaries with pointers.",
    36: "Use hash sets for each row, column, and 3x3 box. Check for duplicates as you scan.",
    39: "Sort candidates, backtrack with index to avoid duplicates. Allow reuse of same element.",
    40: "Sort array, backtrack skipping duplicates at same recursion level. Each element used once.",
    43: "Multiply digit by digit like grade school math. Store results in array, handle carries.",
    45: "Greedy BFS: track farthest reachable position, increment jumps at each level boundary.",
    46: "Backtrack by swapping each element into the current position, recurse on remaining.",
    48: "Transpose the matrix, then reverse each row. This performs a 90-degree clockwise rotation.",
    50: "Use binary exponentiation: square the base and halve the exponent each step. Handle negative exponents.",
    51: "Backtrack row by row, tracking columns and diagonals under attack. Place one queen per row.",
    53: "Kadane's algorithm: track current sum, reset to 0 when negative. Track global max.",
    54: "Traverse in spiral order using four boundaries (top, bottom, left, right), shrinking after each pass.",
    66: "Add one from the last digit, propagate carry. If all 9s, prepend 1.",
    70: "DP where dp[i] = dp[i-1] + dp[i-2]. Base cases: dp[0]=1, dp[1]=1.",
    73: "Use first row and first column as markers. Scan matrix, mark zeros, then fill.",
    74: "Treat the 2D matrix as a sorted 1D array. Binary search with row = mid/cols, col = mid%cols.",
    78: "Backtrack: for each element, choose to include or exclude it. Build subsets incrementally.",
    79: "DFS from each cell matching first character. Mark visited cells, backtrack on failure.",
    90: "Sort array, backtrack skipping duplicate elements at the same level of recursion.",
    91: "DP where dp[i] = dp[i-1] (single digit valid) + dp[i-2] (two digits form valid 10-26).",
    97: "2D DP: dp[i][j] = true if s3[0..i+j-1] can be formed by interleaving s1[0..i-1] and s2[0..j-1].",
    100: "Recursively compare nodes: both null = true, one null = false, values must match, recurse on children.",
    105: "First element of preorder is root. Find it in inorder to split left/right subtrees. Recurse.",
    110: "DFS returning height. Return -1 if any subtree is unbalanced (height diff > 1).",
    115: "2D DP: dp[i][j] = dp[i-1][j] + (s[i]==t[j] ? dp[i-1][j-1] : 0). Count subsequence matches.",
    121: "Track minimum price seen so far. At each price, compute profit = price - min. Track max profit.",
    124: "DFS returning max single-path sum. At each node, compute path through node, update global max.",
    128: "Put all numbers in a hash set. For each number that isn't num-1 (start of sequence), count consecutive.",
    130: "BFS/DFS from border 'O' cells to mark safe ones. Then flip remaining 'O' to 'X'.",
    131: "Backtrack: try each prefix, if palindrome, recurse on suffix. Precompute palindrome checks with DP.",
    136: "XOR all numbers. Pairs cancel out (a^a=0), leaving the single number.",
    138: "Use a hashmap mapping original nodes to copies. Two passes: create nodes, then set pointers.",
    141: "Floyd's cycle detection: slow moves 1 step, fast moves 2. If they meet, cycle exists.",
    143: "Find middle with slow/fast pointers. Reverse second half. Merge two halves alternately.",
    146: "Doubly linked list + hashmap. Get/put in O(1). Move accessed nodes to front, evict from back.",
    150: "Use a stack. Push numbers, pop two operands for each operator, push result back.",
    152: "Track both max and min product ending at current position (min can become max after negative).",
    155: "Use two stacks: one for values, one for minimums. Push current min on each push.",
    167: "Two pointers from both ends. If sum too small, move left. If too large, move right.",
    190: "Reverse bits one by one: extract LSB, shift result left, OR the bit in.",
    191: "Count set bits: n & (n-1) clears lowest set bit. Count iterations until n is 0.",
    199: "BFS level by level. The last node of each level is visible from the right side.",
    202: "Use Floyd's cycle detection on the sequence of digit-square sums. Happy if reaches 1.",
    206: "Iterate through list, reverse each pointer. Track prev, curr, next. Return prev at end.",
    210: "Topological sort using BFS (Kahn's algorithm) or DFS. Return order if no cycle, else empty.",
    213: "House Robber on nums[0..n-2] and nums[1..n-1] separately (can't rob both first and last).",
    226: "Recursively swap left and right children of every node.",
    230: "Inorder traversal gives sorted order. Return the k-th element encountered.",
    239: "Use a monotonic deque storing indices. Remove smaller elements from back, expired from front.",
    242: "Count character frequencies with a hash map or array. Both strings must have identical counts.",
    252: "Sort by start time. Check if any meeting starts before the previous one ends.",
    261: "Union-Find: connect nodes, check for cycles. Valid tree has exactly n-1 edges and is connected.",
    268: "XOR all indices 0..n with all array values. Missing number remains (pairs cancel).",
    269: "Build a graph of character ordering from adjacent word pairs. Topological sort gives the alphabet.",
    271: "Encode: prefix each string with its length and a delimiter. Decode: read length, extract string.",
    286: "Multi-source BFS from all gates simultaneously. Each empty room gets distance from nearest gate.",
    287: "Floyd's cycle detection on the array treated as a linked list (val at index = next pointer).",
    309: "DP with states: hold, sold, rest. Transitions handle the cooldown day after selling.",
    312: "DP on intervals: dp[i][j] = max coins from bursting balloons i+1 to j-1. Choose last balloon to burst.",
    323: "Union-Find: union each edge, count remaining components (n - number of successful unions).",
    329: "DFS with memoization. From each cell, explore 4 directions where value increases. Cache results.",
    332: "DFS using Hierholzer's algorithm for Eulerian path. Visit smallest lexicographic neighbor first.",
    338: "dp[i] = dp[i >> 1] + (i & 1). Each number's bit count relates to its half.",
    355: "Use a hashmap for follows, priority queue for feed. Merge k sorted tweet lists.",
    371: "Use XOR for sum without carry, AND shifted left for carry. Repeat until carry is 0.",
    416: "DP on subset sums: can we reach sum/2? dp[j] = dp[j] || dp[j - nums[i]].",
    494: "DP: count ways to reach each possible sum. Offset negative sums or use hashmap.",
    543: "DFS returning depth. Diameter at each node = left_depth + right_depth. Track global max.",
    567: "Sliding window of size p. Use frequency array, compare window frequencies to target.",
    572: "For each node in main tree, check if subtree rooted there equals the given subtree.",
    647: "Expand around each center for odd and even length palindromes. Count all palindromic substrings.",
    678: "Track min and max possible open bracket count. Valid if 0 is in range at the end.",
    684: "Union-Find: process edges in order. First edge that connects already-connected nodes is redundant.",
    695: "DFS/BFS from each land cell. Track visited, count island area. Return maximum.",
    703: "Maintain a min-heap of size k. The top of the heap is always the kth largest.",
    704: "Standard binary search: compare middle element, narrow to left or right half.",
    743: "Dijkstra's algorithm from source node. Answer is the maximum shortest distance to any node.",
    746: "DP where dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2]). Start from step 0 or 1.",
    763: "Greedy: track last occurrence of each character. Extend partition end to cover all characters in current part.",
    778: "Binary search on water level + BFS/DFS to check connectivity from (0,0) to (n-1,n-1).",
    787: "BFS/Bellman-Ford limited to k+1 iterations. Track minimum cost to reach each node.",
    846: "Sort cards, use a frequency map. Greedily form groups of W consecutive cards starting from smallest.",
    853: "Sort cars by position descending. Track fleet arrival time at target. New fleet if car arrives later.",
    973: "Use a max-heap of size k, or quickselect. Compare by Euclidean distance squared.",
    981: "Use a hashmap where each key maps to a sorted list of (timestamp, value) pairs. Binary search on get.",
    1046: "Use a max-heap. Pop two largest, push their difference if non-zero. Return last stone or 0.",
    1448: "DFS tracking the max value on the path from root. A node is good if its value >= path max.",
    1584: "Prim's or Kruskal's MST. Edge weight = Manhattan distance between points.",
    1851: "Sort intervals by size, sweep line with events. Use a priority queue to track active intervals.",
    1899: "For each triple dimension, check if at least one triplet can contribute that dimension to target.",
    2013: "Use a hashmap of (x,y) pairs. For each pair, check if the other two corners of a square exist.",
}

# Optimal complexities
OPTIMAL_COMPLEXITIES = {
    2: ("O(max(m,n))", "O(max(m,n))"),
    4: ("O(log(min(m,n)))", "O(1)"),
    5: ("O(n²)", "O(1)"),
    7: ("O(log n)", "O(1)"),
    10: ("O(m·n)", "O(m·n)"),
    17: ("O(4^n)", "O(n)"),
    19: ("O(n)", "O(1)"),
    20: ("O(n)", "O(n)"),
    21: ("O(m+n)", "O(1)"),
    22: ("O(4^n/√n)", "O(n)"),
    25: ("O(n)", "O(1)"),
    36: ("O(81)", "O(81)"),
    39: ("O(2^t)", "O(t)"),
    40: ("O(2^n)", "O(n)"),
    43: ("O(m·n)", "O(m+n)"),
    45: ("O(n)", "O(1)"),
    46: ("O(n!)", "O(n)"),
    48: ("O(n²)", "O(1)"),
    50: ("O(log n)", "O(1)"),
    51: ("O(n!)", "O(n²)"),
    53: ("O(n)", "O(1)"),
    54: ("O(m·n)", "O(1)"),
    66: ("O(n)", "O(1)"),
    70: ("O(n)", "O(1)"),
    73: ("O(m·n)", "O(1)"),
    74: ("O(log(m·n))", "O(1)"),
    78: ("O(2^n)", "O(n)"),
    79: ("O(m·n·4^L)", "O(L)"),
    90: ("O(2^n)", "O(n)"),
    91: ("O(n)", "O(1)"),
    97: ("O(m·n)", "O(m·n)"),
    100: ("O(n)", "O(h)"),
    105: ("O(n)", "O(n)"),
    110: ("O(n)", "O(h)"),
    115: ("O(m·n)", "O(m·n)"),
    121: ("O(n)", "O(1)"),
    124: ("O(n)", "O(h)"),
    128: ("O(n)", "O(n)"),
    130: ("O(m·n)", "O(m·n)"),
    131: ("O(n·2^n)", "O(n)"),
    136: ("O(n)", "O(1)"),
    138: ("O(n)", "O(n)"),
    141: ("O(n)", "O(1)"),
    143: ("O(n)", "O(1)"),
    146: ("O(1)", "O(n)"),
    150: ("O(n)", "O(n)"),
    152: ("O(n)", "O(1)"),
    155: ("O(1)", "O(n)"),
    167: ("O(n)", "O(1)"),
    190: ("O(32)", "O(1)"),
    191: ("O(32)", "O(1)"),
    199: ("O(n)", "O(n)"),
    202: ("O(log n)", "O(1)"),
    206: ("O(n)", "O(1)"),
    210: ("O(V+E)", "O(V+E)"),
    213: ("O(n)", "O(1)"),
    226: ("O(n)", "O(h)"),
    230: ("O(h+k)", "O(h)"),
    239: ("O(n)", "O(k)"),
    242: ("O(n)", "O(1)"),
    252: ("O(n log n)", "O(1)"),
    261: ("O(n·α(n))", "O(n)"),
    268: ("O(n)", "O(1)"),
    269: ("O(C)", "O(C)"),
    271: ("O(n)", "O(1)"),
    286: ("O(m·n)", "O(m·n)"),
    287: ("O(n)", "O(1)"),
    309: ("O(n)", "O(1)"),
    312: ("O(n³)", "O(n²)"),
    323: ("O(n·α(n))", "O(n)"),
    329: ("O(m·n)", "O(m·n)"),
    332: ("O(E log E)", "O(E)"),
    338: ("O(n)", "O(n)"),
    355: ("O(k·n)", "O(n)"),
    371: ("O(32)", "O(1)"),
    416: ("O(n·sum)", "O(sum)"),
    494: ("O(n·sum)", "O(sum)"),
    543: ("O(n)", "O(h)"),
    567: ("O(n)", "O(1)"),
    572: ("O(m·n)", "O(h)"),
    647: ("O(n²)", "O(1)"),
    678: ("O(n)", "O(1)"),
    684: ("O(n·α(n))", "O(n)"),
    695: ("O(m·n)", "O(m·n)"),
    703: ("O(n log k)", "O(k)"),
    704: ("O(log n)", "O(1)"),
    743: ("O(E log V)", "O(V+E)"),
    746: ("O(n)", "O(1)"),
    763: ("O(n)", "O(1)"),
    778: ("O(n² log n)", "O(n²)"),
    787: ("O(k·E)", "O(V)"),
    846: ("O(n log n)", "O(n)"),
    853: ("O(n log n)", "O(n)"),
    973: ("O(n log k)", "O(k)"),
    981: ("O(log n)", "O(n)"),
    1046: ("O(n log n)", "O(n)"),
    1448: ("O(n)", "O(h)"),
    1584: ("O(n² log n)", "O(n²)"),
    1851: ("O(n log n)", "O(n)"),
    1899: ("O(n)", "O(1)"),
    2013: ("O(n²)", "O(n)"),
}


def load_elo_map():
    """Load ID -> ELO_Best from CSV"""
    elo_map = {}
    with open(CSV_PATH) as f:
        reader = csv.DictReader(f)
        for row in reader:
            try:
                elo_map[int(row['ID'])] = round(float(row['ELO_Best']))
            except (ValueError, KeyError):
                pass
    return elo_map


def load_problem_json(lc_num):
    """Load problem description from JSON file"""
    # Find file matching the number
    prefix = f"{lc_num:04d}-"
    for fname in os.listdir(PROBLEMS_DIR):
        if fname.startswith(prefix) and fname.endswith('.json'):
            with open(os.path.join(PROBLEMS_DIR, fname)) as f:
                return json.load(f)
    return None


def format_description(data):
    """Format problem description from JSON data"""
    desc = data.get('description', '').strip()
    examples = data.get('examples', [])
    constraints = data.get('constraints', [])

    # Clean HTML tags from description
    desc = re.sub(r'<[^>]+>', '', desc)
    desc = desc.replace('&nbsp;', ' ').replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
    desc = desc.replace('\u00a0', ' ')

    parts = [desc.strip()]

    for ex in examples:
        text = ex.get('example_text', '').strip()
        if text:
            parts.append(f"\nExample {ex.get('example_num', '')}:\n{text}")

    if constraints:
        parts.append("\nConstraints:\n" + "\n".join(f"- {c}" for c in constraints))

    result = "\n".join(parts)
    # Clean up multiple blank lines
    result = re.sub(r'\n{3,}', '\n\n', result)
    return result


def format_constraints_short(constraints_list):
    """Format constraints into short summary"""
    if not constraints_list:
        return ""
    # Join first few constraints
    short = ", ".join(constraints_list[:3])
    # Replace common patterns for readability
    short = short.replace('10^', '10^').replace(' <= ', ' ≤ ')
    return short


def get_cpp_snippet(data):
    """Extract C++ code snippet from problem JSON"""
    snippets = data.get('code_snippets', {})
    return snippets.get('cpp', '')


def get_difficulty_tier(difficulty):
    if difficulty == 'Easy':
        return 1
    elif difficulty == 'Medium':
        return 2
    return 3


def escape_ts_string(s):
    """Escape a string for use in TypeScript template literal"""
    s = s.replace('\\', '\\\\')
    s = s.replace('`', '\\`')
    s = s.replace('${', '\\${')
    return s


def generate_starter_code(lc_num, cpp_snippet, title, data):
    """Generate starter code with test cases"""
    if not cpp_snippet:
        return None

    # Parse the class and function signature
    lines = cpp_snippet.strip().split('\n')

    # Check if this is a tree problem
    needs_tree = any(t in str(data.get('topics', [])) for t in ['Tree', 'Binary Search Tree', 'Binary Tree'])
    needs_list = any(t in str(data.get('topics', [])) for t in ['Linked List'])
    needs_node = 'Node' in cpp_snippet and 'TreeNode' not in cpp_snippet and 'ListNode' not in cpp_snippet

    header = '#include <bits/stdc++.h>\nusing namespace std;\n'

    if needs_tree and 'TreeNode' in cpp_snippet:
        header += '\nstruct TreeNode {\n    int val;\n    TreeNode *left;\n    TreeNode *right;\n    TreeNode() : val(0), left(nullptr), right(nullptr) {}\n    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}\n};\n'

    if needs_list and 'ListNode' in cpp_snippet:
        header += '\nstruct ListNode {\n    int val;\n    ListNode *next;\n    ListNode() : val(0), next(nullptr) {}\n    ListNode(int x) : val(x), next(nullptr) {}\n    ListNode(int x, ListNode *next) : val(x), next(next) {}\n};\n'

    if needs_node:
        header += '\nclass Node {\npublic:\n    int val;\n    vector<Node*> neighbors;\n    Node() : val(0) {}\n    Node(int _val) : val(_val) {}\n    Node(int _val, vector<Node*> _neighbors) : val(_val), neighbors(_neighbors) {}\n};\n'

    # Add // Your code here to the snippet
    modified_snippet = cpp_snippet.replace('        \n', '        // Your code here\n')
    if '// Your code here' not in modified_snippet:
        # Try to add it before the closing brace of the function
        modified_snippet = re.sub(r'(\n    \})', r'\n        // Your code here\1', modified_snippet, count=1)
        if '// Your code here' not in modified_snippet:
            modified_snippet = modified_snippet.rstrip().rstrip('}').rstrip() + '\n        // Your code here\n    }\n};'

    code = f"{header}\n{modified_snippet}\n\nint main() {{\n    Solution sol;\n    // Add test cases here\n    return 0;\n}}"
    return code


def main():
    elo_map = load_elo_map()

    new_ids = sorted(set(PROBLEM_CATEGORIES.keys()) - EXISTING_IDS)

    problems = []
    missing_desc = []

    for lc_num in new_ids:
        pattern, category = PROBLEM_CATEGORIES[lc_num]
        data = load_problem_json(lc_num)

        if not data:
            missing_desc.append(lc_num)
            continue

        title = data.get('title', '')
        difficulty = data.get('difficulty', 'Medium')
        slug = data.get('problem_slug', '')
        elo = elo_map.get(lc_num, 1500)

        desc = format_description(data)
        constraints_list = data.get('constraints', [])
        constraints_short = format_constraints_short(constraints_list)

        cpp_snippet = get_cpp_snippet(data)
        starter = generate_starter_code(lc_num, cpp_snippet, title, data)

        approach = OPTIMAL_APPROACHES.get(lc_num, "")
        time_c, space_c = OPTIMAL_COMPLEXITIES.get(lc_num, ("O(?)", "O(?)"))

        problems.append({
            'id': f'lc-{lc_num}',
            'title': title,
            'lcNumber': lc_num,
            'url': f'https://leetcode.com/problems/{slug}/',
            'slug': slug,
            'description': desc,
            'constraints': constraints_short,
            'pattern': pattern,
            'tier': get_difficulty_tier(difficulty),
            'difficulty': difficulty,
            'elo': elo,
            'optimalComplexity': {'time': time_c, 'space': space_c},
            'optimalApproach': approach,
            'starterCode': starter,
            'category': category,
        })

    if missing_desc:
        print(f"// WARNING: Missing JSON files for: {missing_desc}", file=sys.stderr)

    # Output: starter codes
    print("// === NEW STARTER CODES (add to starterCode.ts) ===")
    print()
    for p in problems:
        if p['starterCode']:
            code_escaped = p['starterCode'].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
            print(f'  // LC {p["lcNumber"]} — {p["title"]}')
            print(f'  "{p["id"]}": `{code_escaped}`,')
            print()

    print("\n// === NEW PROBLEM ENTRIES (add to problems.ts rawProblems array) ===")
    print()

    current_cat = None
    for p in problems:
        if p['category'] != current_cat:
            current_cat = p['category']
            print(f'  // === {current_cat} ===')

        desc_escaped = escape_ts_string(p['description'])
        print(f'  {{')
        print(f'    id: "{p["id"]}",')
        print(f'    title: "{p["title"]}",')
        print(f'    lcNumber: {p["lcNumber"]},')
        print(f'    url: "{p["url"]}",')
        print(f'    slug: "{p["slug"]}",')
        print(f'    description: `{desc_escaped}`,')
        print(f'    constraints: "{escape_ts_string(p["constraints"])}",')
        print(f'    pattern: "{p["pattern"]}",')
        print(f'    tier: {p["tier"]},')
        print(f'    difficulty: "{p["difficulty"]}",')
        print(f'    optimalComplexity: {{ time: "{p["optimalComplexity"]["time"]}", space: "{p["optimalComplexity"]["space"]}" }},')
        print(f'    optimalApproach: "{escape_ts_string(p["optimalApproach"])}",')
        print(f'    elo: {p["elo"]},')
        print(f'  }},')

    print(f"\n// Total new problems: {len(problems)}", file=sys.stderr)
    print(f"// Missing descriptions: {missing_desc}", file=sys.stderr)


if __name__ == '__main__':
    main()

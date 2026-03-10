/** Starter code for each problem: correct LeetCode signature + test cases in main() */
export const starterCodes: Record<string, string> = {
  // LC 1 — Two Sum
  "lc-1": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {2, 7, 11, 15};
    vector<int> res1 = sol.twoSum(nums1, 9);
    cout << "[" << res1[0] << "," << res1[1] << "]" << endl; // Expected: [0,1]

    vector<int> nums2 = {3, 2, 4};
    vector<int> res2 = sol.twoSum(nums2, 6);
    cout << "[" << res2[0] << "," << res2[1] << "]" << endl; // Expected: [1,2]
    return 0;
}`,

  // LC 49 — Group Anagrams
  "lc-49": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<string> strs = {"eat","tea","tan","ate","nat","bat"};
    auto res = sol.groupAnagrams(strs);
    for (auto& group : res) {
        cout << "[";
        for (int i = 0; i < group.size(); i++) cout << (i ? "," : "") << group[i];
        cout << "] ";
    }
    cout << endl; // Expected groups: [eat,tea,ate] [tan,nat] [bat]
    return 0;
}`,

  // LC 347 — Top K Frequent Elements
  "lc-347": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {1,1,1,2,2,3};
    auto res1 = sol.topKFrequent(nums1, 2);
    for (int x : res1) cout << x << " ";
    cout << endl; // Expected: 1 2

    vector<int> nums2 = {1};
    auto res2 = sol.topKFrequent(nums2, 1);
    for (int x : res2) cout << x << " ";
    cout << endl; // Expected: 1
    return 0;
}`,

  // LC 238 — Product of Array Except Self
  "lc-238": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {1,2,3,4};
    auto res1 = sol.productExceptSelf(nums1);
    for (int x : res1) cout << x << " ";
    cout << endl; // Expected: 24 12 8 6

    vector<int> nums2 = {-1,1,0,-3,3};
    auto res2 = sol.productExceptSelf(nums2);
    for (int x : res2) cout << x << " ";
    cout << endl; // Expected: 0 0 9 0 0
    return 0;
}`,

  // LC 217 — Contains Duplicate
  "lc-217": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        // Your code here
        return false;
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {1,2,3,1};
    cout << boolalpha << sol.containsDuplicate(nums1) << endl; // Expected: true

    vector<int> nums2 = {1,2,3,4};
    cout << boolalpha << sol.containsDuplicate(nums2) << endl; // Expected: false
    return 0;
}`,

  // LC 3 — Longest Substring Without Repeating Characters
  "lc-3": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    cout << sol.lengthOfLongestSubstring("abcabcbb") << endl; // Expected: 3
    cout << sol.lengthOfLongestSubstring("bbbbb") << endl;    // Expected: 1
    cout << sol.lengthOfLongestSubstring("pwwkew") << endl;   // Expected: 3
    return 0;
}`,

  // LC 76 — Minimum Window Substring
  "lc-76": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    string minWindow(string s, string t) {
        // Your code here
        return "";
    }
};

int main() {
    Solution sol;
    cout << sol.minWindow("ADOBECODEBANC", "ABC") << endl; // Expected: BANC
    cout << sol.minWindow("a", "a") << endl;                // Expected: a
    cout << sol.minWindow("a", "aa") << endl;               // Expected: (empty)
    return 0;
}`,

  // LC 1004 — Max Consecutive Ones III
  "lc-1004": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int longestOnes(vector<int>& nums, int k) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {1,1,1,0,0,0,1,1,1,1,0};
    cout << sol.longestOnes(nums1, 2) << endl; // Expected: 6

    vector<int> nums2 = {0,0,1,1,0,0,1,1,1,0,1,1,0,0,0,1,1,1,1};
    cout << sol.longestOnes(nums2, 3) << endl; // Expected: 10
    return 0;
}`,

  // LC 904 — Fruit Into Baskets
  "lc-904": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int totalFruit(vector<int>& fruits) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> f1 = {1,2,1};
    cout << sol.totalFruit(f1) << endl; // Expected: 3

    vector<int> f2 = {0,1,2,2};
    cout << sol.totalFruit(f2) << endl; // Expected: 3

    vector<int> f3 = {1,2,3,2,2};
    cout << sol.totalFruit(f3) << endl; // Expected: 4
    return 0;
}`,

  // LC 424 — Longest Repeating Character Replacement
  "lc-424": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int characterReplacement(string s, int k) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    cout << sol.characterReplacement("ABAB", 2) << endl;  // Expected: 4
    cout << sol.characterReplacement("AABABBA", 1) << endl; // Expected: 4
    return 0;
}`,

  // LC 15 — 3Sum
  "lc-15": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {-1,0,1,2,-1,-4};
    auto res = sol.threeSum(nums1);
    for (auto& tri : res) {
        cout << "[" << tri[0] << "," << tri[1] << "," << tri[2] << "] ";
    }
    cout << endl; // Expected: [-1,-1,2] [-1,0,1]
    return 0;
}`,

  // LC 11 — Container With Most Water
  "lc-11": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int maxArea(vector<int>& height) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> h1 = {1,8,6,2,5,4,8,3,7};
    cout << sol.maxArea(h1) << endl; // Expected: 49

    vector<int> h2 = {1,1};
    cout << sol.maxArea(h2) << endl; // Expected: 1
    return 0;
}`,

  // LC 42 — Trapping Rain Water
  "lc-42": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int trap(vector<int>& height) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> h1 = {0,1,0,2,1,0,1,3,2,1,2,1};
    cout << sol.trap(h1) << endl; // Expected: 6

    vector<int> h2 = {4,2,0,3,2,5};
    cout << sol.trap(h2) << endl; // Expected: 9
    return 0;
}`,

  // LC 125 — Valid Palindrome
  "lc-125": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool isPalindrome(string s) {
        // Your code here
        return false;
    }
};

int main() {
    Solution sol;
    cout << boolalpha << sol.isPalindrome("A man, a plan, a canal: Panama") << endl; // Expected: true
    cout << boolalpha << sol.isPalindrome("race a car") << endl; // Expected: false
    return 0;
}`,

  // LC 33 — Search in Rotated Sorted Array
  "lc-33": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int search(vector<int>& nums, int target) {
        // Your code here
        return -1;
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {4,5,6,7,0,1,2};
    cout << sol.search(nums1, 0) << endl; // Expected: 4
    cout << sol.search(nums1, 3) << endl; // Expected: -1
    return 0;
}`,

  // LC 153 — Find Minimum in Rotated Sorted Array
  "lc-153": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int findMin(vector<int>& nums) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {3,4,5,1,2};
    cout << sol.findMin(nums1) << endl; // Expected: 1

    vector<int> nums2 = {4,5,6,7,0,1,2};
    cout << sol.findMin(nums2) << endl; // Expected: 0
    return 0;
}`,

  // LC 875 — Koko Eating Bananas
  "lc-875": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> p1 = {3,6,7,11};
    cout << sol.minEatingSpeed(p1, 8) << endl; // Expected: 4

    vector<int> p2 = {30,11,23,4,20};
    cout << sol.minEatingSpeed(p2, 5) << endl; // Expected: 30
    return 0;
}`,

  // LC 200 — Number of Islands
  "lc-200": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<vector<char>> grid1 = {
        {'1','1','1','1','0'},
        {'1','1','0','1','0'},
        {'1','1','0','0','0'},
        {'0','0','0','0','0'}
    };
    cout << sol.numIslands(grid1) << endl; // Expected: 1

    vector<vector<char>> grid2 = {
        {'1','1','0','0','0'},
        {'1','1','0','0','0'},
        {'0','0','1','0','0'},
        {'0','0','0','1','1'}
    };
    cout << sol.numIslands(grid2) << endl; // Expected: 3
    return 0;
}`,

  // LC 994 — Rotting Oranges
  "lc-994": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<vector<int>> g1 = {{2,1,1},{1,1,0},{0,1,1}};
    cout << sol.orangesRotting(g1) << endl; // Expected: 4

    vector<vector<int>> g2 = {{2,1,1},{0,1,1},{1,0,1}};
    cout << sol.orangesRotting(g2) << endl; // Expected: -1
    return 0;
}`,

  // LC 133 — Clone Graph
  "lc-133": `#include <bits/stdc++.h>
using namespace std;

class Node {
public:
    int val;
    vector<Node*> neighbors;
    Node() { val = 0; }
    Node(int _val) { val = _val; }
    Node(int _val, vector<Node*> _neighbors) { val = _val; neighbors = _neighbors; }
};

class Solution {
public:
    Node* cloneGraph(Node* node) {
        // Your code here
        return nullptr;
    }
};

int main() {
    // Build graph: 1--2, 1--4, 2--3, 3--4
    Node* n1 = new Node(1), *n2 = new Node(2), *n3 = new Node(3), *n4 = new Node(4);
    n1->neighbors = {n2, n4}; n2->neighbors = {n1, n3};
    n3->neighbors = {n2, n4}; n4->neighbors = {n3, n1};
    Node* clone = Solution().cloneGraph(n1);
    cout << (clone && clone != n1 ? "Cloned successfully" : "Failed") << endl;
    return 0;
}`,

  // LC 127 — Word Ladder
  "lc-127": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<string> wl1 = {"hot","dot","dog","lot","log","cog"};
    cout << sol.ladderLength("hit", "cog", wl1) << endl; // Expected: 5

    vector<string> wl2 = {"hot","dot","dog","lot","log"};
    cout << sol.ladderLength("hit", "cog", wl2) << endl; // Expected: 0
    return 0;
}`,

  // LC 417 — Pacific Atlantic Water Flow
  "lc-417": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<vector<int>> h = {{1,2,2,3,5},{3,2,3,4,4},{2,4,5,3,1},{6,7,1,4,5},{5,1,1,2,4}};
    auto res = sol.pacificAtlantic(h);
    for (auto& p : res) cout << "[" << p[0] << "," << p[1] << "] ";
    cout << endl; // Expected: [0,4] [1,3] [1,4] [2,2] [3,0] [3,1] [4,0]
    return 0;
}`,

  // LC 207 — Course Schedule
  "lc-207": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        // Your code here
        return false;
    }
};

int main() {
    Solution sol;
    vector<vector<int>> p1 = {{1,0}};
    cout << boolalpha << sol.canFinish(2, p1) << endl; // Expected: true

    vector<vector<int>> p2 = {{1,0},{0,1}};
    cout << boolalpha << sol.canFinish(2, p2) << endl; // Expected: false
    return 0;
}`,

  // LC 98 — Validate BST
  "lc-98": `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
public:
    bool isValidBST(TreeNode* root) {
        // Your code here
        return false;
    }
};

int main() {
    // Tree: [2,1,3]
    TreeNode* root = new TreeNode(2);
    root->left = new TreeNode(1);
    root->right = new TreeNode(3);
    cout << boolalpha << Solution().isValidBST(root) << endl; // Expected: true

    // Tree: [5,1,4,null,null,3,6]
    TreeNode* r2 = new TreeNode(5);
    r2->left = new TreeNode(1);
    r2->right = new TreeNode(4);
    r2->right->left = new TreeNode(3);
    r2->right->right = new TreeNode(6);
    cout << boolalpha << Solution().isValidBST(r2) << endl; // Expected: false
    return 0;
}`,

  // LC 235 — Lowest Common Ancestor of BST
  "lc-235": `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        // Your code here
        return nullptr;
    }
};

int main() {
    // BST: [6,2,8,0,4,null,null,null,null,3,5]
    TreeNode* root = new TreeNode(6);
    root->left = new TreeNode(2); root->right = new TreeNode(8);
    root->left->left = new TreeNode(0); root->left->right = new TreeNode(4);
    root->left->right->left = new TreeNode(3); root->left->right->right = new TreeNode(5);

    auto res = Solution().lowestCommonAncestor(root, root->left, root->right);
    cout << res->val << endl; // Expected: 6

    auto res2 = Solution().lowestCommonAncestor(root, root->left, root->left->right);
    cout << res2->val << endl; // Expected: 2
    return 0;
}`,

  // LC 102 — Binary Tree Level Order Traversal
  "lc-102": `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        // Your code here
        return {};
    }
};

int main() {
    TreeNode* root = new TreeNode(3);
    root->left = new TreeNode(9);
    root->right = new TreeNode(20);
    root->right->left = new TreeNode(15);
    root->right->right = new TreeNode(7);

    auto res = Solution().levelOrder(root);
    for (auto& level : res) {
        for (int x : level) cout << x << " ";
        cout << "| ";
    }
    cout << endl; // Expected: 3 | 9 20 | 15 7 |
    return 0;
}`,

  // LC 104 — Maximum Depth of Binary Tree
  "lc-104": `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
public:
    int maxDepth(TreeNode* root) {
        // Your code here
        return 0;
    }
};

int main() {
    TreeNode* root = new TreeNode(3);
    root->left = new TreeNode(9);
    root->right = new TreeNode(20);
    root->right->left = new TreeNode(15);
    root->right->right = new TreeNode(7);
    cout << Solution().maxDepth(root) << endl; // Expected: 3

    cout << Solution().maxDepth(nullptr) << endl; // Expected: 0
    return 0;
}`,

  // LC 297 — Serialize and Deserialize Binary Tree
  "lc-297": `#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Codec {
public:
    string serialize(TreeNode* root) {
        // Your code here
        return "";
    }

    TreeNode* deserialize(string data) {
        // Your code here
        return nullptr;
    }
};

int main() {
    TreeNode* root = new TreeNode(1);
    root->left = new TreeNode(2);
    root->right = new TreeNode(3);
    root->right->left = new TreeNode(4);
    root->right->right = new TreeNode(5);

    Codec codec;
    string s = codec.serialize(root);
    cout << "Serialized: " << s << endl;
    TreeNode* decoded = codec.deserialize(s);
    cout << "Root: " << (decoded ? to_string(decoded->val) : "null") << endl; // Expected: 1
    return 0;
}`,

  // LC 23 — Merge K Sorted Lists
  "lc-23": `#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        // Your code here
        return nullptr;
    }
};

int main() {
    auto make = [](initializer_list<int> v) -> ListNode* {
        ListNode dummy(0); ListNode* cur = &dummy;
        for (int x : v) { cur->next = new ListNode(x); cur = cur->next; }
        return dummy.next;
    };
    vector<ListNode*> lists = {make({1,4,5}), make({1,3,4}), make({2,6})};
    ListNode* res = Solution().mergeKLists(lists);
    while (res) { cout << res->val << " "; res = res->next; }
    cout << endl; // Expected: 1 1 2 3 4 4 5 6
    return 0;
}`,

  // LC 295 — Find Median from Data Stream
  "lc-295": `#include <bits/stdc++.h>
using namespace std;

class MedianFinder {
public:
    MedianFinder() {
        // Your code here
    }

    void addNum(int num) {
        // Your code here
    }

    double findMedian() {
        // Your code here
        return 0.0;
    }
};

int main() {
    MedianFinder mf;
    mf.addNum(1);
    mf.addNum(2);
    cout << mf.findMedian() << endl; // Expected: 1.5
    mf.addNum(3);
    cout << mf.findMedian() << endl; // Expected: 2
    return 0;
}`,

  // LC 215 — Kth Largest Element
  "lc-215": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {3,2,1,5,6,4};
    cout << sol.findKthLargest(nums1, 2) << endl; // Expected: 5

    vector<int> nums2 = {3,2,3,1,2,4,5,5,6};
    cout << sol.findKthLargest(nums2, 4) << endl; // Expected: 4
    return 0;
}`,

  // LC 621 — Task Scheduler
  "lc-621": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<char> t1 = {'A','A','A','B','B','B'};
    cout << sol.leastInterval(t1, 2) << endl; // Expected: 8

    vector<char> t2 = {'A','A','A','B','B','B'};
    cout << sol.leastInterval(t2, 0) << endl; // Expected: 6
    return 0;
}`,

  // LC 322 — Coin Change
  "lc-322": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // Your code here
        return -1;
    }
};

int main() {
    Solution sol;
    vector<int> c1 = {1,5,11};
    cout << sol.coinChange(c1, 11) << endl; // Expected: 1 (not 3 with greedy)

    vector<int> c2 = {2};
    cout << sol.coinChange(c2, 3) << endl; // Expected: -1

    vector<int> c3 = {1,2,5};
    cout << sol.coinChange(c3, 11) << endl; // Expected: 3
    return 0;
}`,

  // LC 300 — Longest Increasing Subsequence
  "lc-300": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> nums1 = {10,9,2,5,3,7,101,18};
    cout << sol.lengthOfLIS(nums1) << endl; // Expected: 4

    vector<int> nums2 = {0,1,0,3,2,3};
    cout << sol.lengthOfLIS(nums2) << endl; // Expected: 4
    return 0;
}`,

  // LC 72 — Edit Distance
  "lc-72": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int minDistance(string word1, string word2) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    cout << sol.minDistance("horse", "ros") << endl;      // Expected: 3
    cout << sol.minDistance("intention", "execution") << endl; // Expected: 5
    return 0;
}`,

  // LC 198 — House Robber
  "lc-198": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int rob(vector<int>& nums) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> n1 = {1,2,3,1};
    cout << sol.rob(n1) << endl; // Expected: 4

    vector<int> n2 = {2,7,9,3,1};
    cout << sol.rob(n2) << endl; // Expected: 12
    return 0;
}`,

  // LC 139 — Word Break
  "lc-139": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        // Your code here
        return false;
    }
};

int main() {
    Solution sol;
    vector<string> d1 = {"leet","code"};
    cout << boolalpha << sol.wordBreak("leetcode", d1) << endl; // Expected: true

    vector<string> d2 = {"apple","pen"};
    cout << boolalpha << sol.wordBreak("applepenapple", d2) << endl; // Expected: true

    vector<string> d3 = {"cats","dog","sand","and","cat"};
    cout << boolalpha << sol.wordBreak("catsandog", d3) << endl; // Expected: false
    return 0;
}`,

  // LC 62 — Unique Paths
  "lc-62": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int uniquePaths(int m, int n) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    cout << sol.uniquePaths(3, 7) << endl; // Expected: 28
    cout << sol.uniquePaths(3, 2) << endl; // Expected: 3
    return 0;
}`,

  // LC 1143 — Longest Common Subsequence
  "lc-1143": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    cout << sol.longestCommonSubsequence("abcde", "ace") << endl;   // Expected: 3
    cout << sol.longestCommonSubsequence("abc", "abc") << endl;     // Expected: 3
    cout << sol.longestCommonSubsequence("abc", "def") << endl;     // Expected: 0
    return 0;
}`,

  // LC 55 — Jump Game
  "lc-55": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool canJump(vector<int>& nums) {
        // Your code here
        return false;
    }
};

int main() {
    Solution sol;
    vector<int> n1 = {2,3,1,1,4};
    cout << boolalpha << sol.canJump(n1) << endl; // Expected: true

    vector<int> n2 = {3,2,1,0,4};
    cout << boolalpha << sol.canJump(n2) << endl; // Expected: false
    return 0;
}`,

  // LC 134 — Gas Station
  "lc-134": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
        // Your code here
        return -1;
    }
};

int main() {
    Solution sol;
    vector<int> g1 = {1,2,3,4,5}, c1 = {3,4,5,1,2};
    cout << sol.canCompleteCircuit(g1, c1) << endl; // Expected: 3

    vector<int> g2 = {2,3,4}, c2 = {3,4,3};
    cout << sol.canCompleteCircuit(g2, c2) << endl; // Expected: -1
    return 0;
}`,

  // LC 253 — Meeting Rooms II
  "lc-253": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<vector<int>> i1 = {{0,30},{5,10},{15,20}};
    cout << sol.minMeetingRooms(i1) << endl; // Expected: 2

    vector<vector<int>> i2 = {{7,10},{2,4}};
    cout << sol.minMeetingRooms(i2) << endl; // Expected: 1
    return 0;
}`,

  // LC 435 — Non-overlapping Intervals
  "lc-435": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<vector<int>> i1 = {{1,2},{2,3},{3,4},{1,3}};
    cout << sol.eraseOverlapIntervals(i1) << endl; // Expected: 1

    vector<vector<int>> i2 = {{1,2},{1,2},{1,2}};
    cout << sol.eraseOverlapIntervals(i2) << endl; // Expected: 2
    return 0;
}`,

  // LC 739 — Daily Temperatures
  "lc-739": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<int> t1 = {73,74,75,71,69,72,76,73};
    auto res = sol.dailyTemperatures(t1);
    for (int x : res) cout << x << " ";
    cout << endl; // Expected: 1 1 4 2 1 1 0 0
    return 0;
}`,

  // LC 84 — Largest Rectangle in Histogram
  "lc-84": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        // Your code here
        return 0;
    }
};

int main() {
    Solution sol;
    vector<int> h1 = {2,1,5,6,2,3};
    cout << sol.largestRectangleArea(h1) << endl; // Expected: 10

    vector<int> h2 = {2,4};
    cout << sol.largestRectangleArea(h2) << endl; // Expected: 4
    return 0;
}`,

  // LC 208 — Implement Trie
  "lc-208": `#include <bits/stdc++.h>
using namespace std;

class Trie {
public:
    Trie() {
        // Your code here
    }

    void insert(string word) {
        // Your code here
    }

    bool search(string word) {
        // Your code here
        return false;
    }

    bool startsWith(string prefix) {
        // Your code here
        return false;
    }
};

int main() {
    Trie trie;
    trie.insert("apple");
    cout << boolalpha << trie.search("apple") << endl;    // Expected: true
    cout << boolalpha << trie.search("app") << endl;      // Expected: false
    cout << boolalpha << trie.startsWith("app") << endl;   // Expected: true
    trie.insert("app");
    cout << boolalpha << trie.search("app") << endl;       // Expected: true
    return 0;
}`,

  // LC 212 — Word Search II
  "lc-212": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<vector<char>> board = {
        {'o','a','a','n'},
        {'e','t','a','e'},
        {'i','h','k','r'},
        {'i','f','l','v'}
    };
    vector<string> words = {"oath","pea","eat","rain"};
    auto res = sol.findWords(board, words);
    for (auto& w : res) cout << w << " ";
    cout << endl; // Expected: eat oath
    return 0;
}`,

  // LC 211 — Design Add and Search Words
  "lc-211": `#include <bits/stdc++.h>
using namespace std;

class WordDictionary {
public:
    WordDictionary() {
        // Your code here
    }

    void addWord(string word) {
        // Your code here
    }

    bool search(string word) {
        // Your code here (supports '.' wildcard)
        return false;
    }
};

int main() {
    WordDictionary wd;
    wd.addWord("bad");
    wd.addWord("dad");
    wd.addWord("mad");
    cout << boolalpha << wd.search("pad") << endl;  // Expected: false
    cout << boolalpha << wd.search("bad") << endl;  // Expected: true
    cout << boolalpha << wd.search(".ad") << endl;  // Expected: true
    cout << boolalpha << wd.search("b..") << endl;  // Expected: true
    return 0;
}`,

  // LC 56 — Merge Intervals
  "lc-56": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<vector<int>> i1 = {{1,3},{2,6},{8,10},{15,18}};
    auto res = sol.merge(i1);
    for (auto& iv : res) cout << "[" << iv[0] << "," << iv[1] << "] ";
    cout << endl; // Expected: [1,6] [8,10] [15,18]
    return 0;
}`,

  // LC 57 — Insert Interval
  "lc-57": `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        // Your code here
        return {};
    }
};

int main() {
    Solution sol;
    vector<vector<int>> i1 = {{1,3},{6,9}};
    vector<int> ni1 = {2,5};
    auto res = sol.insert(i1, ni1);
    for (auto& iv : res) cout << "[" << iv[0] << "," << iv[1] << "] ";
    cout << endl; // Expected: [1,5] [6,9]

    vector<vector<int>> i2 = {{1,2},{3,5},{6,7},{8,10},{12,16}};
    vector<int> ni2 = {4,8};
    auto res2 = sol.insert(i2, ni2);
    for (auto& iv : res2) cout << "[" << iv[0] << "," << iv[1] << "] ";
    cout << endl; // Expected: [1,2] [3,10] [12,16]
    return 0;
}`,
};

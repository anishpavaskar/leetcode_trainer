import type { Problem } from '../types';
import { starterCodes } from './starterCode';

const rawProblems: Problem[] = [
  // === Arrays + Hashmaps (Tier 1) ===
  {
    id: "lc-1",
    title: "Two Sum",
    lcNumber: 1,
    url: "https://leetcode.com/problems/two-sum/",
    slug: "two-sum",
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].

Example 2:
Input: nums = [3,2,4], target = 6
Output: [1,2]

Example 3:
Input: nums = [3,3], target = 6
Output: [0,1]

Constraints:
- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9
- Only one valid answer exists.`,
    constraints: "2 ≤ n ≤ 10⁴, -10⁹ ≤ nums[i] ≤ 10⁹",
    pattern: "Hashmap",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Use a hashmap to store complement values. For each number, check if target-num exists in the map.",
    elo: 1288,
  },
  {
    id: "lc-49",
    title: "Group Anagrams",
    lcNumber: 49,
    url: "https://leetcode.com/problems/group-anagrams/",
    slug: "group-anagrams",
    description: `Given an array of strings strs, group the anagrams together. You can return the answer in any order.

An anagram is a word or phrase formed by rearranging the letters of a different word or phrase, using all the original letters exactly once.

Example 1:
Input: strs = ["eat","tea","tan","ate","nat","bat"]
Output: [["bat"],["nat","tan"],["ate","eat","tea"]]
Explanation: There is no string in strs that can be rearranged to form "bat". The strings "nat" and "tan" are anagrams as they can be rearranged to form each other. The strings "ate", "eat", and "tea" are anagrams as they can be rearranged to form each other.

Example 2:
Input: strs = [""]
Output: [[""]]

Example 3:
Input: strs = ["a"]
Output: [["a"]]

Constraints:
- 1 <= strs.length <= 10^4
- 0 <= strs[i].length <= 100
- strs[i] consists of lowercase English letters.`,
    constraints: "1 ≤ strs.length ≤ 10⁴, 0 ≤ strs[i].length ≤ 100",
    pattern: "Hashmap",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n·k log k)", space: "O(n·k)" },
    optimalApproach: "Sort each string and use sorted version as hashmap key. Group strings with same sorted key.",
    elo: 1443,
  },
  {
    id: "lc-347",
    title: "Top K Frequent Elements",
    lcNumber: 347,
    url: "https://leetcode.com/problems/top-k-frequent-elements/",
    slug: "top-k-frequent-elements",
    description: `Given an integer array nums and an integer k, return the k most frequent elements. You may return the answer in any order.

Example 1:
Input: nums = [1,1,1,2,2,3], k = 2
Output: [1,2]

Example 2:
Input: nums = [1], k = 1
Output: [1]

Constraints:
- 1 <= nums.length <= 10^5
- -10^4 <= nums[i] <= 10^4
- k is in the range [1, the number of unique elements in the array].
- It is guaranteed that the answer is unique.`,
    constraints: "1 ≤ n ≤ 10⁵, 1 ≤ k ≤ unique elements",
    pattern: "Heap",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log k)", space: "O(n)" },
    optimalApproach: "Count frequencies with hashmap, then use min-heap of size k or bucket sort for O(n).",
    elo: 1395,
  },
  {
    id: "lc-238",
    title: "Product of Array Except Self",
    lcNumber: 238,
    url: "https://leetcode.com/problems/product-of-array-except-self/",
    slug: "product-of-array-except-self",
    description: `Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].

The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.

You must write an algorithm that runs in O(n) time and without using the division operation.

Example 1:
Input: nums = [1,2,3,4]
Output: [24,12,8,6]

Example 2:
Input: nums = [-1,1,0,-3,3]
Output: [0,0,9,0,0]

Constraints:
- 2 <= nums.length <= 10^5
- -30 <= nums[i] <= 30
- The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.`,
    constraints: "2 ≤ n ≤ 10⁵, -30 ≤ nums[i] ≤ 30",
    pattern: "Prefix Sum",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Two passes: left-to-right prefix products, then right-to-left suffix products multiplied in.",
    elo: 1664,
  },
  {
    id: "lc-217",
    title: "Contains Duplicate",
    lcNumber: 217,
    url: "https://leetcode.com/problems/contains-duplicate/",
    slug: "contains-duplicate",
    description: `Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.

Example 1:
Input: nums = [1,2,3,1]
Output: true
Explanation: The element 1 occurs at indices 0 and 3.

Example 2:
Input: nums = [1,2,3,4]
Output: false
Explanation: All elements are distinct.

Example 3:
Input: nums = [1,1,1,3,3,4,3,2,4,2]
Output: true

Constraints:
- 1 <= nums.length <= 10^5
- -10^9 <= nums[i] <= 10^9`,
    constraints: "1 ≤ n ≤ 10⁵, -10⁹ ≤ nums[i] ≤ 10⁹",
    pattern: "Hashmap",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Insert elements into a hashset. If element already exists, return true.",
    elo: 1246,
  },

  // === Sliding Window (Tier 1) ===
  {
    id: "lc-3",
    title: "Longest Substring Without Repeating Characters",
    lcNumber: 3,
    url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    slug: "longest-substring-without-repeating-characters",
    description: `Given a string s, find the length of the longest substring without repeating characters.

Example 1:
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.

Example 2:
Input: s = "bbbbb"
Output: 1
Explanation: The answer is "b", with the length of 1.

Example 3:
Input: s = "pwwkew"
Output: 3
Explanation: The answer is "wke", with the length of 3. Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.

Constraints:
- 0 <= s.length <= 5 * 10^4
- s consists of English letters, digits, symbols and spaces.`,
    constraints: "0 ≤ s.length ≤ 5×10⁴",
    pattern: "Sliding Window",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(min(n,m))" },
    optimalApproach: "Expand window right, shrink left when duplicate found using hashset/hashmap.",
    elo: 1662,
  },
  {
    id: "lc-76",
    title: "Minimum Window Substring",
    lcNumber: 76,
    url: "https://leetcode.com/problems/minimum-window-substring/",
    slug: "minimum-window-substring",
    description: `Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return the empty string "".

The testcases will be generated such that the answer is unique.

Example 1:
Input: s = "ADOBECODEBANC", t = "ABC"
Output: "BANC"
Explanation: The minimum window substring "BANC" includes 'A', 'B', and 'C' from string t.

Example 2:
Input: s = "a", t = "a"
Output: "a"
Explanation: The entire string s is the minimum window.

Example 3:
Input: s = "a", t = "aa"
Output: ""
Explanation: Both 'a's from t must be included in the window. Since the largest window of s only has one 'a', return empty string.

Constraints:
- m == s.length, n == t.length
- 1 <= m, n <= 10^5
- s and t consist of uppercase and lowercase English letters.`,
    constraints: "1 ≤ s.length, t.length ≤ 10⁵",
    pattern: "Sliding Window",
    tier: 1,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n)", space: "O(k)" },
    optimalApproach: "Use two pointers with character frequency maps. Expand right to satisfy, shrink left to minimize.",
    elo: 2048,
  },
  {
    id: "lc-1004",
    title: "Max Consecutive Ones III",
    lcNumber: 1004,
    url: "https://leetcode.com/problems/max-consecutive-ones-iii/",
    slug: "max-consecutive-ones-iii",
    description: `Given a binary array nums and an integer k, return the maximum number of consecutive 1's in the array if you can flip at most k 0's.

Example 1:
Input: nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2
Output: 6
Explanation: [1,1,1,0,0,1,1,1,1,1,1] — Bolded numbers were flipped from 0 to 1. The longest subarray of 1s is underlined.

Example 2:
Input: nums = [0,0,1,1,0,0,1,1,1,0,1,1,0,0,0,1,1,1,1], k = 3
Output: 10
Explanation: [0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1] — Bolded numbers were flipped from 0 to 1. The longest subarray is underlined.

Constraints:
- 1 <= nums.length <= 10^5
- nums[i] is either 0 or 1.
- 0 <= k <= nums.length`,
    constraints: "1 ≤ n ≤ 10⁵, 0 ≤ k ≤ n",
    pattern: "Sliding Window",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Sliding window tracking zero count. Shrink left when zeros exceed k.",
    elo: 1656,
  },
  {
    id: "lc-904",
    title: "Fruit Into Baskets",
    lcNumber: 904,
    url: "https://leetcode.com/problems/fruit-into-baskets/",
    slug: "fruit-into-baskets",
    description: `You are visiting a farm that has a single row of fruit trees arranged from left to right. The trees are represented by an integer array fruits where fruits[i] is the type of fruit the ith tree produces.

You want to collect as much fruit as possible. However, the owner has some strict rules:
- You only have two baskets, and each basket can only hold a single type of fruit.
- Starting from any tree of your choice, you must pick exactly one fruit from every tree while moving to the right. You must stop when you encounter a tree with fruit that cannot fit in either basket.

Return the maximum number of fruits you can pick.

Example 1:
Input: fruits = [1,2,1]
Output: 3
Explanation: We can pick from all 3 trees.

Example 2:
Input: fruits = [0,1,2,2]
Output: 3
Explanation: We can pick from trees [1,2,2]. If we started at tree 0, we would only pick [0,1].

Example 3:
Input: fruits = [1,2,3,2,2]
Output: 4
Explanation: We can pick from trees [2,3,2,2]. If we started at tree 0, we would only pick [1,2].

Constraints:
- 1 <= fruits.length <= 10^5
- 0 <= fruits[i] < fruits.length`,
    constraints: "1 ≤ n ≤ 10⁵",
    pattern: "Sliding Window",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Sliding window with hashmap tracking element counts. Shrink when distinct > 2.",
    elo: 1516,
  },
  {
    id: "lc-424",
    title: "Longest Repeating Character Replacement",
    lcNumber: 424,
    url: "https://leetcode.com/problems/longest-repeating-character-replacement/",
    slug: "longest-repeating-character-replacement",
    description: `You are given a string s and an integer k. You can choose any character of the string and change it to any other uppercase English character. You can perform this operation at most k times.

Return the length of the longest substring containing the same letter you can get after performing the above operations.

Example 1:
Input: s = "ABAB", k = 2
Output: 4
Explanation: Replace the two 'A's with two 'B's or vice versa.

Example 2:
Input: s = "AABABBA", k = 1
Output: 4
Explanation: Replace the one 'A' in the middle with 'B' and form "AABBBBA". The substring "BBBB" has the longest repeating letters, which is 4. There may exist other ways to achieve this answer too.

Constraints:
- 1 <= s.length <= 10^5
- s consists of only uppercase English letters.
- 0 <= k <= s.length`,
    constraints: "1 ≤ s.length ≤ 10⁵, 0 ≤ k ≤ s.length",
    pattern: "Sliding Window",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Sliding window tracking max frequency char. Window valid when length - maxFreq ≤ k.",
    elo: 1757,
  },

  // === Two Pointers (Tier 1) ===
  {
    id: "lc-15",
    title: "3Sum",
    lcNumber: 15,
    url: "https://leetcode.com/problems/3sum/",
    slug: "3sum",
    description: `Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.

Notice that the solution set must not contain duplicate triplets.

Example 1:
Input: nums = [-1,0,1,2,-1,-4]
Output: [[-1,-1,2],[-1,0,1]]
Explanation: nums[0] + nums[1] + nums[2] = (-1) + 0 + 1 = 0. nums[1] + nums[2] + nums[4] = 0 + 1 + (-1) = 0. nums[0] + nums[3] + nums[4] = (-1) + 2 + (-1) = 0. The distinct triplets are [-1,0,1] and [-1,-1,2]. Notice that the order of the output and the order of the triplets does not matter.

Example 2:
Input: nums = [0,1,1]
Output: []
Explanation: The only possible triplet does not sum up to 0.

Example 3:
Input: nums = [0,0,0]
Output: [[0,0,0]]
Explanation: The only possible triplet sums up to 0.

Constraints:
- 3 <= nums.length <= 3000
- -10^5 <= nums[i] <= 10^5`,
    constraints: "3 ≤ n ≤ 3000, -10⁵ ≤ nums[i] ≤ 10⁵",
    pattern: "Two Pointers",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n²)", space: "O(1)" },
    optimalApproach: "Sort array, fix one element, use two pointers for remaining pair. Skip duplicates.",
    elo: 1570,
  },
  {
    id: "lc-11",
    title: "Container With Most Water",
    lcNumber: 11,
    url: "https://leetcode.com/problems/container-with-most-water/",
    slug: "container-with-most-water",
    description: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.

Notice that you may not slant the container.

Example 1:
Input: height = [1,8,6,2,5,4,8,3,7]
Output: 49
Explanation: The vertical lines are represented by [1,8,6,2,5,4,8,3,7]. The max area of water the container can contain is 49 (between index 1 and index 8).

Example 2:
Input: height = [1,1]
Output: 1

Constraints:
- n == height.length
- 2 <= n <= 10^5
- 0 <= height[i] <= 10^4`,
    constraints: "2 ≤ n ≤ 10⁵, 0 ≤ height[i] ≤ 10⁴",
    pattern: "Two Pointers",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Start pointers at both ends. Move the shorter line inward, tracking max area.",
    elo: 1574,
  },
  {
    id: "lc-42",
    title: "Trapping Rain Water",
    lcNumber: 42,
    url: "https://leetcode.com/problems/trapping-rain-water/",
    slug: "trapping-rain-water",
    description: `Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.

Example 1:
Input: height = [0,1,0,2,1,0,1,3,2,1,2,1]
Output: 6
Explanation: The elevation map is represented by [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped.

Example 2:
Input: height = [4,2,0,3,2,5]
Output: 9

Constraints:
- n == height.length
- 1 <= n <= 2 * 10^4
- 0 <= height[i] <= 10^5`,
    constraints: "n ≤ 2×10⁴, 0 ≤ height[i] ≤ 10⁵",
    pattern: "Two Pointers",
    tier: 1,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Two pointers from ends, track leftMax and rightMax. Water at each position = min(leftMax,rightMax) - height.",
    elo: 1877,
  },
  {
    id: "lc-125",
    title: "Valid Palindrome",
    lcNumber: 125,
    url: "https://leetcode.com/problems/valid-palindrome/",
    slug: "valid-palindrome",
    description: `A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.

Given a string s, return true if it is a palindrome, or false otherwise.

Example 1:
Input: s = "A man, a plan, a canal: Panama"
Output: true
Explanation: "amanaplanacanalpanama" is a palindrome.

Example 2:
Input: s = "race a car"
Output: false
Explanation: "raceacar" is not a palindrome.

Example 3:
Input: s = " "
Output: true
Explanation: s is an empty string "" after removing non-alphanumeric characters. Since an empty string reads the same forward and backward, it is a palindrome.

Constraints:
- 1 <= s.length <= 2 * 10^5
- s consists only of printable ASCII characters.`,
    constraints: "1 ≤ s.length ≤ 2×10⁵",
    pattern: "Two Pointers",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Two pointers from both ends, skip non-alphanumeric, compare lowercase.",
    elo: 1289,
  },

  // === Binary Search (Tier 2) ===
  {
    id: "lc-33",
    title: "Search in Rotated Sorted Array",
    lcNumber: 33,
    url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    slug: "search-in-rotated-sorted-array",
    description: `There is an integer array nums sorted in ascending order (with distinct values). Prior to being passed to your function, nums is possibly rotated at an unknown pivot index k (1 <= k < nums.length) such that the resulting array is [nums[k], nums[k+1], ..., nums[n-1], nums[0], nums[1], ..., nums[k-1]] (0-indexed).

Given the array nums after the possible rotation and an integer target, return the index of target if it is in nums, or -1 if it is not in nums.

You must write an algorithm with O(log n) runtime complexity.

Example 1:
Input: nums = [4,5,6,7,0,1,2], target = 0
Output: 4

Example 2:
Input: nums = [4,5,6,7,0,1,2], target = 3
Output: -1

Example 3:
Input: nums = [1], target = 0
Output: -1

Constraints:
- 1 <= nums.length <= 5000
- -10^4 <= nums[i] <= 10^4
- All values of nums are unique.
- nums is an ascending array that is possibly rotated.`,
    constraints: "1 ≤ n ≤ 5000, -10⁴ ≤ nums[i] ≤ 10⁴",
    pattern: "Binary Search",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(log n)", space: "O(1)" },
    optimalApproach: "Modified binary search. Determine which half is sorted, check if target is in that half.",
    elo: 1683,
  },
  {
    id: "lc-153",
    title: "Find Minimum in Rotated Sorted Array",
    lcNumber: 153,
    url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
    slug: "find-minimum-in-rotated-sorted-array",
    description: `Suppose an array of length n sorted in ascending order is rotated between 1 and n times. For example, the array nums = [0,1,2,4,5,6,7] might become [4,5,6,7,0,1,2].

Given the sorted rotated array nums of unique elements, return the minimum element of this array.

You must write an algorithm that runs in O(log n) time.

Example 1:
Input: nums = [3,4,5,1,2]
Output: 1
Explanation: The original array was [1,2,3,4,5] rotated 3 times.

Example 2:
Input: nums = [4,5,6,7,0,1,2]
Output: 0
Explanation: The original array was [0,1,2,4,5,6,7] and it was rotated 4 times.

Example 3:
Input: nums = [11,13,15,17]
Output: 11
Explanation: The original array was [11,13,15,17] and it was rotated 0 times (or 4 times).

Constraints:
- n == nums.length
- 1 <= n <= 5000
- -5000 <= nums[i] <= 5000
- All the integers of nums are unique.`,
    constraints: "1 ≤ n ≤ 5000, all unique",
    pattern: "Binary Search",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(log n)", space: "O(1)" },
    optimalApproach: "Binary search comparing mid with right. If mid > right, min is in right half.",
    elo: 1810,
  },
  {
    id: "lc-875",
    title: "Koko Eating Bananas",
    lcNumber: 875,
    url: "https://leetcode.com/problems/koko-eating-bananas/",
    slug: "koko-eating-bananas",
    description: `Koko loves to eat bananas. There are n piles of bananas, the ith pile has piles[i] bananas. The guards have gone and will come back in h hours.

Koko can decide her bananas-per-hour eating speed of k. Each hour, she chooses some pile of bananas and eats k bananas from that pile. If the pile has less than k bananas, she eats all of them instead and will not eat any more bananas during this hour.

Return the minimum integer k such that she can eat all the bananas within h hours.

Example 1:
Input: piles = [3,6,7,11], h = 8
Output: 4

Example 2:
Input: piles = [30,11,23,4,20], h = 5
Output: 30

Example 3:
Input: piles = [30,11,23,4,20], h = 6
Output: 23

Constraints:
- 1 <= piles.length <= 10^4
- piles.length <= h <= 10^9
- 1 <= piles[i] <= 10^9`,
    constraints: "1 ≤ piles.length ≤ 10⁴, 1 ≤ h ≤ 10⁹",
    pattern: "Binary Search",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log m)", space: "O(1)" },
    optimalApproach: "Binary search on speed. For each speed, calculate total hours needed.",
    elo: 1766,
  },

  // === BFS/DFS (Tier 1) ===
  {
    id: "lc-200",
    title: "Number of Islands",
    lcNumber: 200,
    url: "https://leetcode.com/problems/number-of-islands/",
    slug: "number-of-islands",
    description: `Given an m x n 2D binary grid grid which represents a map of '1's (land) and '0's (water), return the number of islands.

An island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.

Example 1:
Input: grid = [
  ["1","1","1","1","0"],
  ["1","1","0","1","0"],
  ["1","1","0","0","0"],
  ["0","0","0","0","0"]
]
Output: 1

Example 2:
Input: grid = [
  ["1","1","0","0","0"],
  ["1","1","0","0","0"],
  ["0","0","1","0","0"],
  ["0","0","0","1","1"]
]
Output: 3

Constraints:
- m == grid.length
- n == grid[i].length
- 1 <= m, n <= 300
- grid[i][j] is '0' or '1'.`,
    constraints: "1 ≤ m,n ≤ 300",
    pattern: "DFS",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "Iterate grid, DFS/BFS from each unvisited '1' to mark connected land. Count triggers.",
    elo: 1518,
  },
  {
    id: "lc-994",
    title: "Rotting Oranges",
    lcNumber: 994,
    url: "https://leetcode.com/problems/rotting-oranges/",
    slug: "rotting-oranges",
    description: `You are given an m x n grid where each cell can have one of three values:
- 0 representing an empty cell,
- 1 representing a fresh orange, or
- 2 representing a rotten orange.

Every minute, any fresh orange that is 4-directionally adjacent to a rotten orange becomes rotten.

Return the minimum number of minutes that must elapse until no cell has a fresh orange. If this is impossible, return -1.

Example 1:
Input: grid = [[2,1,1],[1,1,0],[0,1,1]]
Output: 4

Example 2:
Input: grid = [[2,1,1],[0,1,1],[1,0,1]]
Output: -1
Explanation: The orange in the bottom left corner (row 2, column 0) is never rotten because rotting only happens 4-directionally.

Example 3:
Input: grid = [[0,2]]
Output: 0
Explanation: Since there are no fresh oranges at minute 0, the answer is 0.

Constraints:
- m == grid.length
- n == grid[i].length
- 1 <= m, n <= 10
- grid[i][j] is 0, 1, or 2.`,
    constraints: "1 ≤ m,n ≤ 10",
    pattern: "BFS",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "Multi-source BFS from all rotten oranges simultaneously. Track levels for time.",
    elo: 1433,
  },
  {
    id: "lc-133",
    title: "Clone Graph",
    lcNumber: 133,
    url: "https://leetcode.com/problems/clone-graph/",
    slug: "clone-graph",
    description: `Given a reference of a node in a connected undirected graph, return a deep copy (clone) of the graph.

Each node in the graph contains a value (int) and a list (List[Node]) of its neighbors.

Test case format: The graph is represented as an adjacency list. Each node's neighbors are represented as a list of node values.

Example 1:
Input: adjList = [[2,4],[1,3],[2,4],[1,3]]
Output: [[2,4],[1,3],[2,4],[1,3]]
Explanation: There are 4 nodes. Node 1's neighbors are 2 and 4. Node 2's neighbors are 1 and 3. Node 3's neighbors are 2 and 4. Node 4's neighbors are 1 and 3.

Example 2:
Input: adjList = [[]]
Output: [[]]
Explanation: Note that the input contains one empty list. The graph consists of only one node with val = 1 and it does not have any neighbors.

Example 3:
Input: adjList = []
Output: []
Explanation: This an empty graph, it does not have any nodes.

Constraints:
- The number of nodes in the graph is in the range [0, 100].
- 1 <= Node.val <= 100
- Node.val is unique for each node.
- There are no repeated edges and no self-loops.`,
    constraints: "0 ≤ nodes ≤ 100",
    pattern: "BFS",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(V+E)", space: "O(V)" },
    optimalApproach: "BFS/DFS with hashmap mapping original→clone. Clone neighbors recursively.",
    elo: 1996,
  },
  {
    id: "lc-127",
    title: "Word Ladder",
    lcNumber: 127,
    url: "https://leetcode.com/problems/word-ladder/",
    slug: "word-ladder",
    description: `A transformation sequence from word beginWord to word endWord using a dictionary wordList is a sequence of words beginWord -> s1 -> s2 -> ... -> sk such that:
- Every adjacent pair of words differs by a single letter.
- Every si for 1 <= i <= k is in wordList. Note that beginWord does not need to be in wordList.
- sk == endWord

Given two words beginWord and endWord, and a dictionary wordList, return the number of words in the shortest transformation sequence from beginWord to endWord, or 0 if no such sequence exists.

Example 1:
Input: beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]
Output: 5
Explanation: One shortest transformation sequence is "hit" -> "hot" -> "dot" -> "dog" -> "cog", which is 5 words long.

Example 2:
Input: beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log"]
Output: 0
Explanation: The endWord "cog" is not in wordList, therefore there is no valid transformation sequence.

Constraints:
- 1 <= beginWord.length <= 10
- endWord.length == beginWord.length
- 1 <= wordList.length <= 5000
- wordList[i].length == beginWord.length
- beginWord, endWord, and wordList[i] consist of lowercase English letters.`,
    constraints: "1 ≤ wordList.length ≤ 5000, words are lowercase",
    pattern: "BFS",
    tier: 1,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n·m²)", space: "O(n·m)" },
    optimalApproach: "BFS level-by-level. For each word, try all single-character changes and check if in wordList set.",
    elo: 1933,
  },
  {
    id: "lc-417",
    title: "Pacific Atlantic Water Flow",
    lcNumber: 417,
    url: "https://leetcode.com/problems/pacific-atlantic-water-flow/",
    slug: "pacific-atlantic-water-flow",
    description: `There is an m x n rectangular island that borders both the Pacific Ocean and Atlantic Ocean. The Pacific Ocean touches the island's left and top edges, and the Atlantic Ocean touches the island's right and bottom edges.

The island receives a lot of rain, and the rain water can flow to neighboring cells directly north, south, east, and west if the neighboring cell's height is less than or equal to the current cell's height. Water can flow from any cell adjacent to an ocean into the ocean.

Return a 2D list of grid coordinates result where result[i] = [ri, ci] denotes that rain water can flow from cell (ri, ci) to both the Pacific and Atlantic oceans.

Example 1:
Input: heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]
Output: [[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]
Explanation: The cells from which water can reach both oceans are shown.

Example 2:
Input: heights = [[1]]
Output: [[0,0]]

Constraints:
- m == heights.length
- n == heights[r].length
- 1 <= m, n <= 200
- 0 <= heights[r][c] <= 10^5`,
    constraints: "1 ≤ m,n ≤ 200",
    pattern: "DFS",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "DFS/BFS from ocean borders inward (reverse flow). Intersect cells reachable from both oceans.",
    elo: 1684,
  },
  {
    id: "lc-207",
    title: "Course Schedule",
    lcNumber: 207,
    url: "https://leetcode.com/problems/course-schedule/",
    slug: "course-schedule",
    description: `There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [ai, bi] indicates that you must take course bi first if you want to take course ai.

Return true if you can finish all courses. Otherwise, return false.

Example 1:
Input: numCourses = 2, prerequisites = [[1,0]]
Output: true
Explanation: There are a total of 2 courses to take. To take course 1 you should have finished course 0. So it is possible.

Example 2:
Input: numCourses = 2, prerequisites = [[1,0],[0,1]]
Output: false
Explanation: There are a total of 2 courses to take. To take course 1 you should have finished course 0, and to take course 0 you should also have finished course 1. So it is impossible.

Constraints:
- 1 <= numCourses <= 2000
- 0 <= prerequisites.length <= 5000
- prerequisites[i].length == 2
- 0 <= ai, bi < numCourses
- All the pairs prerequisites[i] are unique.`,
    constraints: "1 ≤ numCourses ≤ 2000",
    pattern: "Topological Sort",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(V+E)", space: "O(V+E)" },
    optimalApproach: "Build adjacency list, detect cycle using DFS with visited states or Kahn's BFS topological sort.",
    elo: 1645,
  },

  // === Trees (Tier 2) ===
  {
    id: "lc-98",
    title: "Validate BST",
    lcNumber: 98,
    url: "https://leetcode.com/problems/validate-binary-search-tree/",
    slug: "validate-binary-search-tree",
    description: `Given the root of a binary tree, determine if it is a valid binary search tree (BST).

A valid BST is defined as follows:
- The left subtree of a node contains only nodes with keys less than the node's key.
- The right subtree of a node contains only nodes with keys greater than the node's key.
- Both the left and right subtrees must also be binary search trees.

Example 1:
Input: root = [2,1,3]
Output: true

Example 2:
Input: root = [5,1,4,null,null,3,6]
Output: false
Explanation: The root node's value is 5 but its right child's value is 4.

Constraints:
- The number of nodes in the tree is in the range [1, 10^4].
- -2^31 <= Node.val <= 2^31 - 1`,
    constraints: "1 ≤ nodes ≤ 10⁴",
    pattern: "DFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "DFS with min/max bounds. Each node must be within (min, max) range, updating bounds recursively.",
    elo: 1483,
  },
  {
    id: "lc-235",
    title: "Lowest Common Ancestor of BST",
    lcNumber: 235,
    url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    description: `Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes in the BST.

The lowest common ancestor is defined between two nodes p and q as the lowest node in T that has both p and q as descendants (where we allow a node to be a descendant of itself).

Example 1:
Input: root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8
Output: 6
Explanation: The LCA of nodes 2 and 8 is 6.

Example 2:
Input: root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4
Output: 2
Explanation: The LCA of nodes 2 and 4 is 2, since a node can be a descendant of itself.

Example 3:
Input: root = [2,1], p = 2, q = 1
Output: 2

Constraints:
- The number of nodes in the tree is in the range [2, 10^5].
- -10^9 <= Node.val <= 10^9
- All Node.val are unique.
- p != q
- p and q will exist in the BST.`,
    constraints: "2 ≤ nodes ≤ 10⁵",
    pattern: "DFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(h)", space: "O(1)" },
    optimalApproach: "Exploit BST property: if both nodes < current go left, both > go right, else current is LCA.",
    elo: 1385,
  },
  {
    id: "lc-102",
    title: "Binary Tree Level Order Traversal",
    lcNumber: 102,
    url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    slug: "binary-tree-level-order-traversal",
    description: `Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).

Example 1:
Input: root = [3,9,20,null,null,15,7]
Output: [[3],[9,20],[15,7]]

Example 2:
Input: root = [1]
Output: [[1]]

Example 3:
Input: root = []
Output: []

Constraints:
- The number of nodes in the tree is in the range [0, 2000].
- -1000 <= Node.val <= 1000`,
    constraints: "0 ≤ nodes ≤ 2000",
    pattern: "BFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "BFS with queue, process level-by-level using queue size to delimit levels.",
    elo: 1433,
  },
  {
    id: "lc-104",
    title: "Maximum Depth of Binary Tree",
    lcNumber: 104,
    url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    slug: "maximum-depth-of-binary-tree",
    description: `Given the root of a binary tree, return its maximum depth.

A binary tree's maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.

Example 1:
Input: root = [3,9,20,null,null,15,7]
Output: 3

Example 2:
Input: root = [1,null,2]
Output: 2

Constraints:
- The number of nodes in the tree is in the range [0, 10^4].
- -100 <= Node.val <= 100`,
    constraints: "0 ≤ nodes ≤ 10⁴",
    pattern: "DFS",
    tier: 2,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "Recursive DFS: return 1 + max(depth(left), depth(right)). Base case: null returns 0.",
    elo: 1264,
  },
  {
    id: "lc-297",
    title: "Serialize and Deserialize Binary Tree",
    lcNumber: 297,
    url: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",
    slug: "serialize-and-deserialize-binary-tree",
    description: `Serialization is the process of converting a data structure or object into a sequence of bits so that it can be stored in a file or memory buffer, or transmitted across a network connection link to be reconstructed later in the same or another computer environment.

Design an algorithm to serialize and deserialize a binary tree. There is no restriction on how your serialization/deserialization algorithm should work. You just need to ensure that a binary tree can be serialized to a string and this string can be deserialized to the original tree structure.

Example 1:
Input: root = [1,2,3,null,null,4,5]
Output: [1,2,3,null,null,4,5]

Example 2:
Input: root = []
Output: []

Constraints:
- The number of nodes in the tree is in the range [0, 10^4].
- -1000 <= Node.val <= 1000`,
    constraints: "0 ≤ nodes ≤ 10⁴",
    pattern: "BFS",
    tier: 2,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "BFS level-order with null markers. Serialize to comma-separated string, deserialize with queue.",
    elo: 2202,
  },

  // === Heaps (Tier 2) ===
  {
    id: "lc-23",
    title: "Merge K Sorted Lists",
    lcNumber: 23,
    url: "https://leetcode.com/problems/merge-k-sorted-lists/",
    slug: "merge-k-sorted-lists",
    description: `You are given an array of k linked-lists lists, each linked-list is sorted in ascending order.

Merge all the linked-lists into one sorted linked-list and return it.

Example 1:
Input: lists = [[1,4,5],[1,3,4],[2,6]]
Output: [1,1,2,3,4,4,5,6]
Explanation: The linked-lists are: [1->4->5, 1->3->4, 2->6]. Merging them into one sorted list: 1->1->2->3->4->4->5->6.

Example 2:
Input: lists = []
Output: []

Example 3:
Input: lists = [[]]
Output: []

Constraints:
- k == lists.length
- 0 <= k <= 10^4
- 0 <= lists[i].length <= 500
- -10^4 <= lists[i][j] <= 10^4
- lists[i] is sorted in ascending order.
- The sum of lists[i].length will not exceed 10^4.`,
    constraints: "0 ≤ k ≤ 10⁴, 0 ≤ list length ≤ 500",
    pattern: "Heap",
    tier: 2,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n log k)", space: "O(k)" },
    optimalApproach: "Min-heap of size k with one node from each list. Pop min, push its next node.",
    elo: 1846,
  },
  {
    id: "lc-295",
    title: "Find Median from Data Stream",
    lcNumber: 295,
    url: "https://leetcode.com/problems/find-median-from-data-stream/",
    slug: "find-median-from-data-stream",
    description: `The median is the middle value in an ordered integer list. If the size of the list is even, there is no middle value, and the median is the mean of the two middle values.

Implement the MedianFinder class:
- MedianFinder() initializes the MedianFinder object.
- void addNum(int num) adds the integer num from the data stream to the data structure.
- double findMedian() returns the median of all elements so far.

Example 1:
Input: ["MedianFinder", "addNum", "addNum", "findMedian", "addNum", "findMedian"]
[[], [1], [2], [], [3], []]
Output: [null, null, null, 1.5, null, 2.0]
Explanation:
MedianFinder medianFinder = new MedianFinder();
medianFinder.addNum(1);    // arr = [1]
medianFinder.addNum(2);    // arr = [1, 2]
medianFinder.findMedian(); // return 1.5 (i.e., (1 + 2) / 2)
medianFinder.addNum(3);    // arr[1, 2, 3]
medianFinder.findMedian(); // return 2.0

Constraints:
- -10^5 <= num <= 10^5
- There will be at least one element in the data structure before calling findMedian.
- At most 5 * 10^4 calls will be made to addNum and findMedian.`,
    constraints: "-10⁵ ≤ num ≤ 10⁵, up to 5×10⁴ calls",
    pattern: "Heap",
    tier: 2,
    difficulty: "Hard",
    optimalComplexity: { time: "O(log n)", space: "O(n)" },
    optimalApproach: "Two heaps: max-heap for lower half, min-heap for upper half. Balance sizes after each insert.",
    elo: 1910,
  },
  {
    id: "lc-215",
    title: "Kth Largest Element",
    lcNumber: 215,
    url: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
    slug: "kth-largest-element-in-an-array",
    description: `Given an integer array nums and an integer k, return the kth largest element in the array.

Note that it is the kth largest element in the sorted order, not the kth distinct element.

Can you solve it without sorting?

Example 1:
Input: nums = [3,2,1,5,6,4], k = 2
Output: 5

Example 2:
Input: nums = [3,2,3,1,2,4,5,5,6], k = 4
Output: 4

Constraints:
- 1 <= k <= nums.length <= 10^5
- -10^4 <= nums[i] <= 10^4`,
    constraints: "1 ≤ k ≤ n ≤ 10⁵",
    pattern: "Heap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Quickselect for O(n) average, or min-heap of size k for O(n log k).",
    elo: 1558,
  },
  {
    id: "lc-621",
    title: "Task Scheduler",
    lcNumber: 621,
    url: "https://leetcode.com/problems/task-scheduler/",
    slug: "task-scheduler",
    description: `You are given an array of CPU tasks, each represented by letters A to Z, and a cooling interval n. Each cycle or interval allows the completion of one task. Tasks can be completed in any order, but there's a constraint: identical tasks must be separated by at least n intervals due to cooling time.

Return the minimum number of intervals the CPU will take to finish all the given tasks.

Example 1:
Input: tasks = ["A","A","A","B","B","B"], n = 2
Output: 8
Explanation: A possible sequence is: A -> B -> idle -> A -> B -> idle -> A -> B. After completing task A, you must wait two intervals before doing A again. The same applies to task B. In the 3rd interval, neither A nor B can be done, so you idle. By the 4th interval, you can do A again as 2 intervals have passed.

Example 2:
Input: tasks = ["A","C","A","B","D","B"], n = 1
Output: 6
Explanation: A possible sequence is: A -> B -> C -> D -> A -> B. With a cooling interval of 1, you can repeat a task after just one other task.

Example 3:
Input: tasks = ["A","A","A","B","B","B"], n = 3
Output: 10
Explanation: A possible sequence is: A -> B -> idle -> idle -> A -> B -> idle -> idle -> A -> B. There are only two types of tasks, A and B, which need to be separated by 3 intervals. This leads to idling twice between repetitions of these tasks.

Constraints:
- 1 <= tasks.length <= 10^4
- tasks[i] is an uppercase English letter.
- 0 <= n <= 100`,
    constraints: "1 ≤ tasks.length ≤ 10⁴, 0 ≤ n ≤ 100",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Count max frequency. Answer = max(tasks.length, (maxFreq-1)*(n+1) + countOfMaxFreq).",
    elo: 1795,
  },

  // === Dynamic Programming (Tier 2) ===
  {
    id: "lc-322",
    title: "Coin Change",
    lcNumber: 322,
    url: "https://leetcode.com/problems/coin-change/",
    slug: "coin-change",
    description: `You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.

Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.

You may assume that you have an infinite number of each kind of coin.

Example 1:
Input: coins = [1,2,5], amount = 11
Output: 3
Explanation: 11 = 5 + 5 + 1

Example 2:
Input: coins = [2], amount = 3
Output: -1

Example 3:
Input: coins = [1], amount = 0
Output: 0

Constraints:
- 1 <= coins.length <= 12
- 1 <= coins[i] <= 2^31 - 1
- 0 <= amount <= 10^4`,
    constraints: "1 ≤ coins.length ≤ 12, 0 ≤ amount ≤ 10⁴",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(amount·coins)", space: "O(amount)" },
    optimalApproach: "Bottom-up DP. dp[i] = min coins for amount i. For each coin, dp[i] = min(dp[i], dp[i-coin]+1).",
    elo: 1586,
  },
  {
    id: "lc-300",
    title: "Longest Increasing Subsequence",
    lcNumber: 300,
    url: "https://leetcode.com/problems/longest-increasing-subsequence/",
    slug: "longest-increasing-subsequence",
    description: `Given an integer array nums, return the length of the longest strictly increasing subsequence.

Example 1:
Input: nums = [10,9,2,5,3,7,101,18]
Output: 4
Explanation: The longest increasing subsequence is [2,3,7,101], therefore the length is 4.

Example 2:
Input: nums = [0,1,0,3,2,3]
Output: 4

Example 3:
Input: nums = [7,7,7,7,7,7,7]
Output: 1

Constraints:
- 1 <= nums.length <= 2500
- -10^4 <= nums[i] <= 10^4`,
    constraints: "1 ≤ n ≤ 2500",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log n)", space: "O(n)" },
    optimalApproach: "Patience sorting with binary search, or O(n²) DP where dp[i] = LIS ending at i.",
    elo: 1593,
  },
  {
    id: "lc-72",
    title: "Edit Distance",
    lcNumber: 72,
    url: "https://leetcode.com/problems/edit-distance/",
    slug: "edit-distance",
    description: `Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2.

You have the following three operations permitted on a word:
- Insert a character
- Delete a character
- Replace a character

Example 1:
Input: word1 = "horse", word2 = "ros"
Output: 3
Explanation: horse -> rorse (replace 'h' with 'r') -> rose (remove 'r') -> ros (remove 'e')

Example 2:
Input: word1 = "intention", word2 = "execution"
Output: 5
Explanation: intention -> inention (remove 't') -> enention (replace 'i' with 'e') -> exention (replace 'n' with 'x') -> exection (replace 'n' with 'c') -> execution (insert 'u')

Constraints:
- 0 <= word1.length, word2.length <= 500
- word1 and word2 consist of lowercase English letters.`,
    constraints: "0 ≤ word.length ≤ 500",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "2D DP table. dp[i][j] = edit distance of first i chars of word1 and first j chars of word2.",
    elo: 1837,
  },
  {
    id: "lc-198",
    title: "House Robber",
    lcNumber: 198,
    url: "https://leetcode.com/problems/house-robber/",
    slug: "house-robber",
    description: `You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected and it will automatically contact the police if two adjacent houses were broken into on the same night.

Given an integer array nums representing the amount of money of each house, return the maximum amount of money you can rob tonight without alerting the police.

Example 1:
Input: nums = [1,2,3,1]
Output: 4
Explanation: Rob house 1 (money = 1) and then rob house 3 (money = 3). Total amount you can rob = 1 + 3 = 4.

Example 2:
Input: nums = [2,7,9,3,1]
Output: 12
Explanation: Rob house 1 (money = 2), rob house 3 (money = 9) and rob house 5 (money = 1). Total amount you can rob = 2 + 9 + 1 = 12.

Constraints:
- 1 <= nums.length <= 100
- 0 <= nums[i] <= 400`,
    constraints: "1 ≤ n ≤ 100, 0 ≤ nums[i] ≤ 400",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "DP with two variables: prev and prevPrev. At each house, choose max(rob+prevPrev, skip=prev).",
    elo: 1499,
  },
  {
    id: "lc-139",
    title: "Word Break",
    lcNumber: 139,
    url: "https://leetcode.com/problems/word-break/",
    slug: "word-break",
    description: `Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.

Note that the same word in the dictionary may be reused multiple times in the segmentation.

Example 1:
Input: s = "leetcode", wordDict = ["leet","code"]
Output: true
Explanation: Return true because "leetcode" can be segmented as "leet code".

Example 2:
Input: s = "applepenapple", wordDict = ["apple","pen"]
Output: true
Explanation: Return true because "applepenapple" can be segmented as "apple pen apple". Note that you are allowed to reuse a dictionary word.

Example 3:
Input: s = "catsandog", wordDict = ["cats","dog","sand","and","cat"]
Output: false

Constraints:
- 1 <= s.length <= 300
- 1 <= wordDict.length <= 1000
- 1 <= wordDict[i].length <= 20
- s and wordDict[i] consist of only lowercase English letters.
- All the strings of wordDict are unique.`,
    constraints: "1 ≤ s.length ≤ 300, 1 ≤ dict.length ≤ 1000",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n²·m)", space: "O(n)" },
    optimalApproach: "dp[i] = true if s[0..i] can be segmented. Check all j < i where dp[j] and s[j..i] in dict.",
    elo: 1660,
  },
  {
    id: "lc-62",
    title: "Unique Paths",
    lcNumber: 62,
    url: "https://leetcode.com/problems/unique-paths/",
    slug: "unique-paths",
    description: `There is a robot on an m x n grid. The robot is initially located at the top-left corner (i.e., grid[0][0]). The robot tries to move to the bottom-right corner (i.e., grid[m - 1][n - 1]). The robot can only move either down or right at any point in time.

Given the two integers m and n, return the number of possible unique paths that the robot can take to reach the bottom-right corner.

Example 1:
Input: m = 3, n = 7
Output: 28

Example 2:
Input: m = 3, n = 2
Output: 3
Explanation: From the top-left corner, there are a total of 3 ways to reach the bottom-right corner:
1. Right -> Down -> Down
2. Down -> Down -> Right
3. Down -> Right -> Down

Constraints:
- 1 <= m, n <= 100`,
    constraints: "1 ≤ m,n ≤ 100",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(n)" },
    optimalApproach: "DP table or combinatorics. dp[i][j] = dp[i-1][j] + dp[i][j-1]. Can optimize to 1D array.",
    elo: 1570,
  },
  {
    id: "lc-1143",
    title: "Longest Common Subsequence",
    lcNumber: 1143,
    url: "https://leetcode.com/problems/longest-common-subsequence/",
    slug: "longest-common-subsequence",
    description: `Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.

A subsequence of a string is a new string generated from the original string with some characters (can be none) deleted without changing the relative order of the remaining characters.

A common subsequence of two strings is a subsequence that is common to both strings.

Example 1:
Input: text1 = "abcde", text2 = "ace"
Output: 3
Explanation: The longest common subsequence is "ace" and its length is 3.

Example 2:
Input: text1 = "abc", text2 = "abc"
Output: 3
Explanation: The longest common subsequence is "abc" and its length is 3.

Example 3:
Input: text1 = "abc", text2 = "def"
Output: 0
Explanation: There is no such common subsequence, so the result is 0.

Constraints:
- 1 <= text1.length, text2.length <= 1000
- text1 and text2 consist of only lowercase English characters.`,
    constraints: "1 ≤ text.length ≤ 1000",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "2D DP. If chars match, dp[i][j] = dp[i-1][j-1]+1. Else max(dp[i-1][j], dp[i][j-1]).",
    elo: 1698,
  },

  // === Greedy (Tier 1) ===
  {
    id: "lc-55",
    title: "Jump Game",
    lcNumber: 55,
    url: "https://leetcode.com/problems/jump-game/",
    slug: "jump-game",
    description: `You are given an integer array nums. You are initially positioned at the array's first index, and each element in the array represents your maximum jump length at that position.

Return true if you can reach the last index, or false otherwise.

Example 1:
Input: nums = [2,3,1,1,4]
Output: true
Explanation: Jump 1 step from index 0 to 1, then 3 steps to the last index.

Example 2:
Input: nums = [3,2,1,0,4]
Output: false
Explanation: You will always arrive at index 3 no matter what. Its maximum jump length is 0, which makes it impossible to reach the last index.

Constraints:
- 1 <= nums.length <= 10^4
- 0 <= nums[i] <= 10^5`,
    constraints: "1 ≤ n ≤ 10⁴, 0 ≤ nums[i] ≤ 10⁵",
    pattern: "Greedy",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Track farthest reachable index. Iterate and update max reach. If i > maxReach, return false.",
    elo: 1674,
  },
  {
    id: "lc-134",
    title: "Gas Station",
    lcNumber: 134,
    url: "https://leetcode.com/problems/gas-station/",
    slug: "gas-station",
    description: `There are n gas stations along a circular route, where the amount of gas at the ith station is gas[i].

You have a car with an unlimited gas tank and it costs cost[i] of gas to travel from the ith station to its next (i + 1)th station. You begin the journey with an empty tank at one of the gas stations.

Given two integer arrays gas and cost, return the starting gas station's index if you can travel around the circuit once in the clockwise direction, otherwise return -1. If there exists a solution, it is guaranteed to be unique.

Example 1:
Input: gas = [1,2,3,4,5], cost = [3,4,5,1,2]
Output: 3
Explanation: Start at station 3 (index 3) and fill up with 4 unit of gas. Your tank = 0 + 4 = 4. Travel to station 4. Your tank = 4 - 1 + 5 = 8. Travel to station 0. Your tank = 8 - 2 + 1 = 7. Travel to station 1. Your tank = 7 - 3 + 2 = 6. Travel to station 2. Your tank = 6 - 4 + 3 = 5. Travel to station 3. The cost is 5. Your gas is just enough to travel back to station 3.

Example 2:
Input: gas = [2,3,4], cost = [3,4,3]
Output: -1
Explanation: You can't start at station 0 or 1, as there is not enough gas to travel to the next station. Let's start at station 2 and fill up with 4 unit of gas. Your tank = 0 + 4 = 4. Travel to station 0. Your tank = 4 - 3 + 2 = 3. Travel to station 1. Your tank = 3 - 3 + 3 = 3. You cannot travel back to station 2, as it requires 4 unit of gas but you only have 3.

Constraints:
- n == gas.length == cost.length
- 1 <= n <= 10^5
- 0 <= gas[i], cost[i] <= 10^4`,
    constraints: "1 ≤ n ≤ 10⁵",
    pattern: "Greedy",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "If total gas ≥ total cost, solution exists. Track running surplus, reset start when it goes negative.",
    elo: 1809,
  },
  {
    id: "lc-253",
    title: "Meeting Rooms II",
    lcNumber: 253,
    url: "https://leetcode.com/problems/meeting-rooms-ii/",
    slug: "meeting-rooms-ii",
    description: `Given an array of meeting time intervals intervals where intervals[i] = [starti, endi], return the minimum number of conference rooms required.

Example 1:
Input: intervals = [[0,30],[5,10],[15,20]]
Output: 2

Example 2:
Input: intervals = [[7,10],[2,4]]
Output: 1

Constraints:
- 1 <= intervals.length <= 10^4
- 0 <= starti < endi <= 10^6`,
    constraints: "1 ≤ n ≤ 10⁴",
    pattern: "Heap",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log n)", space: "O(n)" },
    optimalApproach: "Sort by start time. Use min-heap of end times. If earliest end ≤ current start, reuse room.",
    elo: 1733,
  },
  {
    id: "lc-435",
    title: "Non-overlapping Intervals",
    lcNumber: 435,
    url: "https://leetcode.com/problems/non-overlapping-intervals/",
    slug: "non-overlapping-intervals",
    description: `Given an array of intervals intervals where intervals[i] = [starti, endi], return the minimum number of intervals you need to remove to make the rest of the intervals non-overlapping.

Note that intervals which only touch at a point are non-overlapping. For example, [1, 2] and [2, 3] are non-overlapping.

Example 1:
Input: intervals = [[1,2],[2,3],[3,4],[1,3]]
Output: 1
Explanation: [1,3] can be removed and the rest of the intervals are non-overlapping.

Example 2:
Input: intervals = [[1,2],[1,2],[1,2]]
Output: 2
Explanation: You need to remove two [1,2] to make the rest of the intervals non-overlapping.

Example 3:
Input: intervals = [[1,2],[2,3]]
Output: 0
Explanation: You don't need to remove any of the intervals since they're already non-overlapping.

Constraints:
- 1 <= intervals.length <= 10^5
- intervals[i].length == 2
- -5 * 10^4 <= starti < endi <= 5 * 10^4`,
    constraints: "1 ≤ n ≤ 10⁵",
    pattern: "Interval",
    tier: 1,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log n)", space: "O(1)" },
    optimalApproach: "Sort by end time. Greedily keep intervals that don't overlap with last kept interval.",
    elo: 1823,
  },

  // === Monotonic Stack (Tier 3) ===
  {
    id: "lc-739",
    title: "Daily Temperatures",
    lcNumber: 739,
    url: "https://leetcode.com/problems/daily-temperatures/",
    slug: "daily-temperatures",
    description: `Given an array of integers temperatures represents the daily temperatures, return an array answer such that answer[i] is the number of days you have to wait after the ith day to get a warmer temperature. If there is no future day for which this is possible, keep answer[i] == 0 instead.

Example 1:
Input: temperatures = [73,74,75,71,69,72,76,73]
Output: [1,1,4,2,1,1,0,0]

Example 2:
Input: temperatures = [30,40,50,60]
Output: [1,1,1,0]

Example 3:
Input: temperatures = [30,60,90]
Output: [1,1,0]

Constraints:
- 1 <= temperatures.length <= 10^5
- 30 <= temperatures[i] <= 100`,
    constraints: "1 ≤ n ≤ 10⁵, 30 ≤ temp ≤ 100",
    pattern: "Monotonic Stack",
    tier: 3,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Maintain decreasing stack of indices. Pop when current temp > stack top, calculate difference.",
    elo: 1772,
  },
  {
    id: "lc-84",
    title: "Largest Rectangle in Histogram",
    lcNumber: 84,
    url: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
    slug: "largest-rectangle-in-histogram",
    description: `Given an array of integers heights representing the histogram's bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.

Example 1:
Input: heights = [2,1,5,6,2,3]
Output: 10
Explanation: The largest rectangle has an area of 10 units (formed by heights[2] and heights[3] with width 2).

Example 2:
Input: heights = [2,4]
Output: 4

Constraints:
- 1 <= heights.length <= 10^5
- 0 <= heights[i] <= 10^4`,
    constraints: "1 ≤ n ≤ 10⁵, 0 ≤ heights[i] ≤ 10⁴",
    pattern: "Monotonic Stack",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Increasing stack of indices. On pop, calculate width using current index and new stack top.",
    elo: 2077,
  },

  // === Trie (Tier 3) ===
  {
    id: "lc-208",
    title: "Implement Trie",
    lcNumber: 208,
    url: "https://leetcode.com/problems/implement-trie-prefix-tree/",
    slug: "implement-trie-prefix-tree",
    description: `A trie (pronounced as "try") or prefix tree is a tree data structure used to efficiently store and retrieve keys in a dataset of strings. There are various applications of this data structure, such as autocomplete and spellchecker.

Implement the Trie class:
- Trie() Initializes the trie object.
- void insert(String word) Inserts the string word into the trie.
- boolean search(String word) Returns true if the string word is in the trie (i.e., was inserted before), and false otherwise.
- boolean startsWith(String prefix) Returns true if there is a previously inserted string word that has the prefix prefix, and false otherwise.

Example 1:
Input: ["Trie", "insert", "search", "search", "startsWith", "insert", "search"]
[[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]]
Output: [null, null, true, false, true, null, true]
Explanation:
Trie trie = new Trie();
trie.insert("apple");
trie.search("apple");   // return True
trie.search("app");     // return False
trie.startsWith("app"); // return True
trie.insert("app");
trie.search("app");     // return True

Constraints:
- 1 <= word.length, prefix.length <= 2000
- word and prefix consist only of lowercase English letters.
- At most 3 * 10^4 calls in total will be made to insert, search, and startsWith.`,
    constraints: "1 ≤ word.length ≤ 2000",
    pattern: "Trie",
    tier: 3,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m)", space: "O(m)" },
    optimalApproach: "Tree of nodes with children map and isEnd flag. Traverse/create nodes character by character.",
    elo: 1568,
  },
  {
    id: "lc-212",
    title: "Word Search II",
    lcNumber: 212,
    url: "https://leetcode.com/problems/word-search-ii/",
    slug: "word-search-ii",
    description: `Given an m x n board of characters and a list of strings words, return all words on the board.

Each word must be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once in a word.

Example 1:
Input: board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]
Output: ["eat","oath"]

Example 2:
Input: board = [["a","b"],["c","d"]], words = ["abcb"]
Output: []

Constraints:
- m == board.length
- n == board[i].length
- 1 <= m, n <= 12
- board[i][j] is a lowercase English letter.
- 1 <= words.length <= 3 * 10^4
- 1 <= words[i].length <= 10
- words[i] consists of lowercase English letters.
- All the strings of words are unique.`,
    constraints: "1 ≤ m,n ≤ 12, 1 ≤ words.length ≤ 3×10⁴",
    pattern: "Trie",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(m·n·4^L)", space: "O(W·L)" },
    optimalApproach: "Build trie from words, DFS from each cell matching trie paths. Prune explored branches.",
    elo: 2210,
  },
  {
    id: "lc-211",
    title: "Design Add and Search Words",
    lcNumber: 211,
    url: "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
    slug: "design-add-and-search-words-data-structure",
    description: `Design a data structure that supports adding new words and finding if a string matches any previously added string.

Implement the WordDictionary class:
- WordDictionary() Initializes the object.
- void addWord(word) Adds word to the data structure, it can be matched later.
- bool search(word) Returns true if there is any string in the data structure that matches word or false otherwise. word may contain dots '.' where dots can be matched with any letter.

Example:
Input: ["WordDictionary","addWord","addWord","addWord","search","search","search","search"]
[[],["bad"],["dad"],["mad"],["pad"],["bad"],[".ad"],["b.."]]
Output: [null,null,null,null,false,true,true,true]
Explanation:
WordDictionary wordDictionary = new WordDictionary();
wordDictionary.addWord("bad");
wordDictionary.addWord("dad");
wordDictionary.addWord("mad");
wordDictionary.search("pad"); // return False
wordDictionary.search("bad"); // return True
wordDictionary.search(".ad"); // return True
wordDictionary.search("b.."); // return True

Constraints:
- 1 <= word.length <= 25
- word in addWord consists of lowercase English letters.
- word in search consist of '.' or lowercase English letters.
- There will be at most 3 dots in word for search queries.
- At most 10^4 calls will be made to addWord and search.`,
    constraints: "1 ≤ word.length ≤ 25",
    pattern: "Trie",
    tier: 3,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m)", space: "O(m)" },
    optimalApproach: "Trie with DFS search. On '.', branch to all children. Otherwise follow specific child.",
    elo: 1665,
  },

  // === Intervals (Tier 2) ===
  {
    id: "lc-56",
    title: "Merge Intervals",
    lcNumber: 56,
    url: "https://leetcode.com/problems/merge-intervals/",
    slug: "merge-intervals",
    description: `Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.

Example 1:
Input: intervals = [[1,3],[2,6],[8,10],[15,18]]
Output: [[1,6],[8,10],[15,18]]
Explanation: Since intervals [1,3] and [2,6] overlap, merge them into [1,6].

Example 2:
Input: intervals = [[1,4],[4,5]]
Output: [[1,5]]
Explanation: Intervals [1,4] and [4,5] are considered overlapping.

Constraints:
- 1 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= starti <= endi <= 10^4`,
    constraints: "1 ≤ n ≤ 10⁴",
    pattern: "Interval",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log n)", space: "O(n)" },
    optimalApproach: "Sort by start. Iterate, merge if current start ≤ prev end, else start new interval.",
    elo: 1600,
  },
  {
    id: "lc-57",
    title: "Insert Interval",
    lcNumber: 57,
    url: "https://leetcode.com/problems/insert-interval/",
    slug: "insert-interval",
    description: `You are given an array of non-overlapping intervals intervals where intervals[i] = [starti, endi] represent the start and the end of the ith interval and intervals is sorted in ascending order by starti. You are also given an interval newInterval = [start, end] that represents the start and end of another interval.

Insert newInterval into intervals such that intervals is still sorted in ascending order by starti and intervals still does not have any overlapping intervals (merge overlapping intervals if necessary).

Return intervals after the insertion.

Note that you don't need to modify intervals in-place. You can make a new array and return it.

Example 1:
Input: intervals = [[1,3],[6,9]], newInterval = [2,5]
Output: [[1,5],[6,9]]

Example 2:
Input: intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]
Output: [[1,2],[3,10],[12,16]]
Explanation: Because the new interval [4,8] overlaps with [3,5],[6,7],[8,10].

Constraints:
- 0 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= starti <= endi <= 10^5
- intervals is sorted by starti in ascending order.
- newInterval.length == 2
- 0 <= start <= end <= 10^5`,
    constraints: "0 ≤ n ≤ 10⁴",
    pattern: "Interval",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Add non-overlapping before, merge overlapping, add non-overlapping after.",
    elo: 1617,
  },
  // === Linked List ===
  {
    id: "lc-2",
    title: "Add Two Numbers",
    lcNumber: 2,
    url: "https://leetcode.com/problems/add-two-numbers/",
    slug: "add-two-numbers",
    description: `You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.
You may assume the two numbers do not contain any leading zero, except the number 0 itself.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: l1 = [2,4,3], l2 = [5,6,4]
Output: [7,0,8]
Explanation: 342 + 465 = 807.

Example 2:
Input: l1 = [0], l2 = [0]
Output: [0]

Example 3:
Input: l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]
Output: [8,9,9,9,0,0,0,1]

Constraints:
- The number of nodes in each linked list is in the range [1, 100].
- 0 <= Node.val <= 9
- It is guaranteed that the list represents a number that does not have leading zeros.`,
    constraints: "The number of nodes in each linked list is in the range [1, 100]., 0 ≤ Node.val ≤ 9, It is guaranteed that the list represents a number that does not have leading zeros.",
    pattern: "Two Pointers",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(max(m,n))", space: "O(max(m,n))" },
    optimalApproach: "Traverse both lists simultaneously, adding digits with carry. Create new nodes for each sum digit.",
    elo: 1394,
  },
  // === Binary Search ===
  {
    id: "lc-4",
    title: "Median of Two Sorted Arrays",
    lcNumber: 4,
    url: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
    slug: "median-of-two-sorted-arrays",
    description: `Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.
The overall run time complexity should be O(log (m+n)).
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums1 = [1,3], nums2 = [2]
Output: 2.00000
Explanation: merged array = [1,2,3] and median is 2.

Example 2:
Input: nums1 = [1,2], nums2 = [3,4]
Output: 2.50000
Explanation: merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.

Constraints:
- nums1.length == m
- nums2.length == n
- 0 <= m <= 1000
- 0 <= n <= 1000
- 1 <= m + n <= 2000
- -106 <= nums1[i], nums2[i] <= 106`,
    constraints: "nums1.length == m, nums2.length == n, 0 ≤ m ≤ 1000",
    pattern: "Binary Search",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(log(min(m,n)))", space: "O(1)" },
    optimalApproach: "Use binary search on the shorter array to partition both arrays such that left halves contain the smaller elements.",
    elo: 2206,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-5",
    title: "Longest Palindromic Substring",
    lcNumber: 5,
    url: "https://leetcode.com/problems/longest-palindromic-substring/",
    slug: "longest-palindromic-substring",
    description: `Given a string s, return the longest palindromic substring in s.
Example 1:
Example 2:
Constraints:

Example 1:
Input: s = "babad"
Output: "bab"
Explanation: "aba" is also a valid answer.

Example 2:
Input: s = "cbbd"
Output: "bb"

Constraints:
- 1 <= s.length <= 1000
- s consist of only digits and English letters.`,
    constraints: "1 ≤ s.length ≤ 1000, s consist of only digits and English letters.",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n²)", space: "O(1)" },
    optimalApproach: "Expand around each center (both odd and even length). Track longest palindrome found.",
    elo: 1773,
  },
  // === Bit Manipulation ===
  {
    id: "lc-7",
    title: "Reverse Integer",
    lcNumber: 7,
    url: "https://leetcode.com/problems/reverse-integer/",
    slug: "reverse-integer",
    description: `Given a signed 32-bit integer x, return x with its digits reversed. If reversing x causes the value to go outside the signed 32-bit integer range [-231, 231 - 1], then return 0.
Assume the environment does not allow you to store 64-bit integers (signed or unsigned).
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: x = 123
Output: 321

Example 2:
Input: x = -123
Output: -321

Example 3:
Input: x = 120
Output: 21

Constraints:
- -231 <= x <= 231 - 1`,
    constraints: "-231 ≤ x ≤ 231 - 1",
    pattern: "Bit Manipulation",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(log n)", space: "O(1)" },
    optimalApproach: "Pop digits with modulo, push onto result. Check for overflow before each multiplication.",
    elo: 1706,
  },
  // === 2-D Dynamic Programming ===
  {
    id: "lc-10",
    title: "Regular Expression Matching",
    lcNumber: 10,
    url: "https://leetcode.com/problems/regular-expression-matching/",
    slug: "regular-expression-matching",
    description: `Given an input string s and a pattern p, implement regular expression matching with support for '.' and '*' where:
The matching should cover the entire input string (not partial).
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: s = "aa", p = "a"
Output: false
Explanation: "a" does not match the entire string "aa".

Example 2:
Input: s = "aa", p = "a*"
Output: true
Explanation: '*' means zero or more of the preceding element, 'a'. Therefore, by repeating 'a' once, it becomes "aa".

Example 3:
Input: s = "ab", p = ".*"
Output: true
Explanation: ".*" means "zero or more (*) of any character (.)".

Constraints:
- 1 <= s.length <= 20
- 1 <= p.length <= 20
- s contains only lowercase English letters.
- p contains only lowercase English letters, '.', and '*'.
- It is guaranteed for each appearance of the character '*', there will be a previous valid character to match.`,
    constraints: "1 ≤ s.length <= 20, 1 ≤ p.length <= 20, s contains only lowercase English letters.",
    pattern: "Dynamic Programming",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "Use 2D DP where dp[i][j] means s[0..i-1] matches p[0..j-1]. Handle '.' and '*' cases.",
    elo: 2203,
  },
  // === Backtracking ===
  {
    id: "lc-17",
    title: "Letter Combinations of a Phone Number",
    lcNumber: 17,
    url: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
    slug: "letter-combinations-of-a-phone-number",
    description: `Given a string containing digits from 2-9 inclusive, return all possible letter combinations that the number could represent. Return the answer in any order.
A mapping of digits to letters (just like on the telephone buttons) is given below. Note that 1 does not map to any letters.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: digits = "23"
Output: ["ad","ae","af","bd","be","bf","cd","ce","cf"]

Example 2:
Input: digits = ""
Output: []

Example 3:
Input: digits = "2"
Output: ["a","b","c"]

Constraints:
- 0 <= digits.length <= 4
- digits[i] is a digit in the range ['2', '9'].`,
    constraints: "0 ≤ digits.length ≤ 4, digits[i] is a digit in the range ['2', '9'].",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(4^n)", space: "O(n)" },
    optimalApproach: "Map digits to letters, use backtracking to generate all combinations recursively.",
    elo: 1456,
  },
  // === Linked List ===
  {
    id: "lc-19",
    title: "Remove Nth Node From End of List",
    lcNumber: 19,
    url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
    slug: "remove-nth-node-from-end-of-list",
    description: `Given the head of a linked list, remove the nth node from the end of the list and return its head.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up: Could you do this in one pass?

Example 1:
Input: head = [1,2,3,4,5], n = 2
Output: [1,2,3,5]

Example 2:
Input: head = [1], n = 1
Output: []

Example 3:
Input: head = [1,2], n = 1
Output: [1]

Constraints:
- The number of nodes in the list is sz.
- 1 <= sz <= 30
- 0 <= Node.val <= 100
- 1 <= n <= sz`,
    constraints: "The number of nodes in the list is sz., 1 ≤ sz ≤ 30, 0 ≤ Node.val ≤ 100",
    pattern: "Two Pointers",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Use two pointers with n-gap. When fast reaches end, slow is at the node to remove.",
    elo: 1384,
  },
  // === Stack ===
  {
    id: "lc-20",
    title: "Valid Parentheses",
    lcNumber: 20,
    url: "https://leetcode.com/problems/valid-parentheses/",
    slug: "valid-parentheses",
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.
An input string is valid if:
Example 1:
Example 2:
Example 3:
Example 4:
Example 5:
Constraints:

Example 1:
Input: s = "()"
Output: true

Example 2:
Input: s = "()[]{}"
Output: true

Example 3:
Input: s = "(]"
Output: false

Example 4:
Input: s = "([])"
Output: true

Example 5:
Input: s = "([)]"
Output: false

Constraints:
- 1 <= s.length <= 104
- s consists of parentheses only '()[]{}'.`,
    constraints: "1 ≤ s.length ≤ 104, s consists of parentheses only '()[]{}'.",
    pattern: "Monotonic Stack",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Push opening brackets onto stack. For closing brackets, check if top of stack matches.",
    elo: 1316,
  },
  // === Linked List ===
  {
    id: "lc-21",
    title: "Merge Two Sorted Lists",
    lcNumber: 21,
    url: "https://leetcode.com/problems/merge-two-sorted-lists/",
    slug: "merge-two-sorted-lists",
    description: `You are given the heads of two sorted linked lists list1 and list2.
Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.
Return the head of the merged linked list.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: list1 = [1,2,4], list2 = [1,3,4]
Output: [1,1,2,3,4,4]

Example 2:
Input: list1 = [], list2 = []
Output: []

Example 3:
Input: list1 = [], list2 = [0]
Output: [0]

Constraints:
- The number of nodes in both lists is in the range [0, 50].
- -100 <= Node.val <= 100
- Both list1 and list2 are sorted in non-decreasing order.`,
    constraints: "The number of nodes in both lists is in the range [0, 50]., -100 ≤ Node.val ≤ 100, Both list1 and list2 are sorted in non-decreasing order.",
    pattern: "Two Pointers",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(m+n)", space: "O(1)" },
    optimalApproach: "Use a dummy head and iterate both lists, always picking the smaller node.",
    elo: 1279,
  },
  // === Backtracking ===
  {
    id: "lc-22",
    title: "Generate Parentheses",
    lcNumber: 22,
    url: "https://leetcode.com/problems/generate-parentheses/",
    slug: "generate-parentheses",
    description: `Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.
Example 1:
Example 2:
Constraints:

Example 1:
Input: n = 3
Output: ["((()))","(()())","(())()","()(())","()()()"]

Example 2:
Input: n = 1
Output: ["()"]

Constraints:
- 1 <= n <= 8`,
    constraints: "1 ≤ n ≤ 8",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(4^n/√n)", space: "O(n)" },
    optimalApproach: "Backtrack with open/close counts. Add open if count < n, add close if close < open.",
    elo: 1514,
  },
  // === Linked List ===
  {
    id: "lc-25",
    title: "Reverse Nodes in k-Group",
    lcNumber: 25,
    url: "https://leetcode.com/problems/reverse-nodes-in-k-group/",
    slug: "reverse-nodes-in-k-group",
    description: `Given the head of a linked list, reverse the nodes of the list k at a time, and return the modified list.
k is a positive integer and is less than or equal to the length of the linked list. If the number of nodes is not a multiple of k then left-out nodes, in the end, should remain as it is.
You may not alter the values in the list's nodes, only nodes themselves may be changed.
Example 1:
Example 2:
Constraints:
Follow-up: Can you solve the problem in O(1) extra memory space?

Example 1:
Input: head = [1,2,3,4,5], k = 2
Output: [2,1,4,3,5]

Example 2:
Input: head = [1,2,3,4,5], k = 3
Output: [3,2,1,4,5]

Constraints:
- The number of nodes in the list is n.
- 1 <= k <= n <= 5000
- 0 <= Node.val <= 1000`,
    constraints: "The number of nodes in the list is n., 1 ≤ k ≤ n ≤ 5000, 0 ≤ Node.val ≤ 1000",
    pattern: "Two Pointers",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Reverse k nodes at a time using iterative reversal. Track group boundaries with pointers.",
    elo: 1816,
  },
  // === Arrays & Hashing ===
  {
    id: "lc-36",
    title: "Valid Sudoku",
    lcNumber: 36,
    url: "https://leetcode.com/problems/valid-sudoku/",
    slug: "valid-sudoku",
    description: `Determine if a 9 x 9 Sudoku board is valid. Only the filled cells need to be validated according to the following rules:
Note:
Example 1:
Example 2:
Constraints:

Example 1:
Input: board = 
[["5","3",".",".","7",".",".",".","."]
,["6",".",".","1","9","5",".",".","."]
,[".","9","8",".",".",".",".","6","."]
,["8",".",".",".","6",".",".",".","3"]
,["4",".",".","8",".","3",".",".","1"]
,["7",".",".",".","2",".",".",".","6"]
,[".","6",".",".",".",".","2","8","."]
,[".",".",".","4","1","9",".",".","5"]
,[".",".",".",".","8",".",".","7","9"]]
Output: true

Example 2:
Input: board = 
[["8","3",".",".","7",".",".",".","."]
,["6",".",".","1","9","5",".",".","."]
,[".","9","8",".",".",".",".","6","."]
,["8",".",".",".","6",".",".",".","3"]
,["4",".",".","8",".","3",".",".","1"]
,["7",".",".",".","2",".",".",".","6"]
,[".","6",".",".",".",".","2","8","."]
,[".",".",".","4","1","9",".",".","5"]
,[".",".",".",".","8",".",".","7","9"]]
Output: false
Explanation: Same as Example 1, except with the 5 in the top left corner being modified to 8. Since there are two 8's in the top left 3x3 sub-box, it is invalid.

Constraints:
- board.length == 9
- board[i].length == 9
- board[i][j] is a digit 1-9 or '.'.`,
    constraints: "board.length == 9, board[i].length == 9, board[i][j] is a digit 1-9 or '.'.",
    pattern: "Hashmap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(81)", space: "O(81)" },
    optimalApproach: "Use hash sets for each row, column, and 3x3 box. Check for duplicates as you scan.",
    elo: 1294,
  },
  // === Backtracking ===
  {
    id: "lc-39",
    title: "Combination Sum",
    lcNumber: 39,
    url: "https://leetcode.com/problems/combination-sum/",
    slug: "combination-sum",
    description: `Given an array of distinct integers candidates and a target integer target, return a list of all unique combinations of candidates where the chosen numbers sum to target. You may return the combinations in any order.
The same number may be chosen from candidates an unlimited number of times. Two combinations are unique if the frequency of at least one of the chosen numbers is different.
The test cases are generated such that the number of unique combinations that sum up to target is less than 150 combinations for the given input.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: candidates = [2,3,6,7], target = 7
Output: [[2,2,3],[7]]
Explanation:
2 and 3 are candidates, and 2 + 2 + 3 = 7. Note that 2 can be used multiple times.
7 is a candidate, and 7 = 7.
These are the only two combinations.

Example 2:
Input: candidates = [2,3,5], target = 8
Output: [[2,2,2,2],[2,3,3],[3,5]]

Example 3:
Input: candidates = [2], target = 1
Output: []

Constraints:
- 1 <= candidates.length <= 30
- 2 <= candidates[i] <= 40
- All elements of candidates are distinct.
- 1 <= target <= 40`,
    constraints: "1 ≤ candidates.length ≤ 30, 2 ≤ candidates[i] ≤ 40, All elements of candidates are distinct.",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(2^t)", space: "O(t)" },
    optimalApproach: "Sort candidates, backtrack with index to avoid duplicates. Allow reuse of same element.",
    elo: 1468,
  },
  {
    id: "lc-40",
    title: "Combination Sum II",
    lcNumber: 40,
    url: "https://leetcode.com/problems/combination-sum-ii/",
    slug: "combination-sum-ii",
    description: `Given a collection of candidate numbers (candidates) and a target number (target), find all unique combinations in candidates where the candidate numbers sum to target.
Each number in candidates may only be used once in the combination.
Note: The solution set must not contain duplicate combinations.
Example 1:
Example 2:
Constraints:

Example 1:
Input: candidates = [10,1,2,7,6,1,5], target = 8
Output: 
[
[1,1,6],
[1,2,5],
[1,7],
[2,6]
]

Example 2:
Input: candidates = [2,5,2,1,2], target = 5
Output: 
[
[1,2,2],
[5]
]

Constraints:
- 1 <= candidates.length <= 100
- 1 <= candidates[i] <= 50
- 1 <= target <= 30`,
    constraints: "1 <= candidates.length ≤ 100, 1 <= candidates[i] ≤ 50, 1 ≤ target ≤ 30",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(2^n)", space: "O(n)" },
    optimalApproach: "Sort array, backtrack skipping duplicates at same recursion level. Each element used once.",
    elo: 1659,
  },
  // === Math & Geometry ===
  {
    id: "lc-43",
    title: "Multiply Strings",
    lcNumber: 43,
    url: "https://leetcode.com/problems/multiply-strings/",
    slug: "multiply-strings",
    description: `Given two non-negative integers num1 and num2 represented as strings, return the product of num1 and num2, also represented as a string.
Note: You must not use any built-in BigInteger library or convert the inputs to integer directly.
Example 1:
Example 2:
Constraints:

Example 1:
Input: num1 = "2", num2 = "3"
Output: "6"

Example 2:
Input: num1 = "123", num2 = "456"
Output: "56088"

Constraints:
- 1 <= num1.length, num2.length <= 200
- num1 and num2 consist of digits only.
- Both num1 and num2 do not contain any leading zero, except the number 0 itself.`,
    constraints: "1 ≤ num1.length, num2.length ≤ 200, num1 and num2 consist of digits only., Both num1 and num2 do not contain any leading zero, except the number 0 itself.",
    pattern: "Prefix Sum",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m+n)" },
    optimalApproach: "Multiply digit by digit like grade school math. Store results in array, handle carries.",
    elo: 1588,
  },
  // === Greedy ===
  {
    id: "lc-45",
    title: "Jump Game II",
    lcNumber: 45,
    url: "https://leetcode.com/problems/jump-game-ii/",
    slug: "jump-game-ii",
    description: `You are given a 0-indexed array of integers nums of length n. You are initially positioned at nums[0].
Each element nums[i] represents the maximum length of a forward jump from index i. In other words, if you are at nums[i], you can jump to any nums[i + j] where:
Return the minimum number of jumps to reach nums[n - 1]. The test cases are generated such that you can reach nums[n - 1].
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [2,3,1,1,4]
Output: 2
Explanation: The minimum number of jumps to reach the last index is 2. Jump 1 step from index 0 to 1, then 3 steps to the last index.

Example 2:
Input: nums = [2,3,0,1,4]
Output: 2

Constraints:
- 1 <= nums.length <= 104
- 0 <= nums[i] <= 1000
- It's guaranteed that you can reach nums[n - 1].`,
    constraints: "1 ≤ nums.length ≤ 104, 0 ≤ nums[i] ≤ 1000, It's guaranteed that you can reach nums[n - 1].",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Greedy BFS: track farthest reachable position, increment jumps at each level boundary.",
    elo: 1784,
  },
  // === Backtracking ===
  {
    id: "lc-46",
    title: "Permutations",
    lcNumber: 46,
    url: "https://leetcode.com/problems/permutations/",
    slug: "permutations",
    description: `Given an array nums of distinct integers, return all the possible permutations. You can return the answer in any order.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: nums = [1,2,3]
Output: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]

Example 2:
Input: nums = [0,1]
Output: [[0,1],[1,0]]

Example 3:
Input: nums = [1]
Output: [[1]]

Constraints:
- 1 <= nums.length <= 6
- -10 <= nums[i] <= 10
- All the integers of nums are unique.`,
    constraints: "1 ≤ nums.length ≤ 6, -10 ≤ nums[i] ≤ 10, All the integers of nums are unique.",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n!)", space: "O(n)" },
    optimalApproach: "Backtrack by swapping each element into the current position, recurse on remaining.",
    elo: 1456,
  },
  // === Math & Geometry ===
  {
    id: "lc-48",
    title: "Rotate Image",
    lcNumber: 48,
    url: "https://leetcode.com/problems/rotate-image/",
    slug: "rotate-image",
    description: `You are given an n x n 2D matrix representing an image, rotate the image by 90 degrees (clockwise).
You have to rotate the image in-place, which means you have to modify the input 2D matrix directly. DO NOT allocate another 2D matrix and do the rotation.
Example 1:
Example 2:
Constraints:

Example 1:
Input: matrix = [[1,2,3],[4,5,6],[7,8,9]]
Output: [[7,4,1],[8,5,2],[9,6,3]]

Example 2:
Input: matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]
Output: [[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]

Constraints:
- n == matrix.length == matrix[i].length
- 1 <= n <= 20
- -1000 <= matrix[i][j] <= 1000`,
    constraints: "n == matrix.length == matrix[i].length, 1 ≤ n ≤ 20, -1000 ≤ matrix[i][j] ≤ 1000",
    pattern: "Prefix Sum",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n²)", space: "O(1)" },
    optimalApproach: "Transpose the matrix, then reverse each row. This performs a 90-degree clockwise rotation.",
    elo: 1530,
  },
  {
    id: "lc-50",
    title: "Pow(x, n)",
    lcNumber: 50,
    url: "https://leetcode.com/problems/powx-n/",
    slug: "powx-n",
    description: `Implement pow(x, n), which calculates x raised to the power n (i.e., xn).
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: x = 2.00000, n = 10
Output: 1024.00000

Example 2:
Input: x = 2.10000, n = 3
Output: 9.26100

Example 3:
Input: x = 2.00000, n = -2
Output: 0.25000
Explanation: 2-2 = 1/22 = 1/4 = 0.25

Constraints:
- -100.0 < x < 100.0
- -231 <= n <= 231-1
- n is an integer.
- Either x is not zero or n > 0.
- -104 <= xn <= 104`,
    constraints: "-100.0 < x < 100.0, -231 ≤ n ≤ 231-1, n is an integer.",
    pattern: "Binary Search",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(log n)", space: "O(1)" },
    optimalApproach: "Use binary exponentiation: square the base and halve the exponent each step. Handle negative exponents.",
    elo: 1644,
  },
  // === Backtracking ===
  {
    id: "lc-51",
    title: "N-Queens",
    lcNumber: 51,
    url: "https://leetcode.com/problems/n-queens/",
    slug: "n-queens",
    description: `The n-queens puzzle is the problem of placing n queens on an n x n chessboard such that no two queens attack each other.
Given an integer n, return all distinct solutions to the n-queens puzzle. You may return the answer in any order.
Each solution contains a distinct board configuration of the n-queens' placement, where 'Q' and '.' both indicate a queen and an empty space, respectively.
Example 1:
Example 2:
Constraints:

Example 1:
Input: n = 4
Output: [[".Q..","...Q","Q...","..Q."],["..Q.","Q...","...Q",".Q.."]]
Explanation: There exist two distinct solutions to the 4-queens puzzle as shown above

Example 2:
Input: n = 1
Output: [["Q"]]

Constraints:
- 1 <= n <= 9`,
    constraints: "1 ≤ n ≤ 9",
    pattern: "Backtracking",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n!)", space: "O(n²)" },
    optimalApproach: "Backtrack row by row, tracking columns and diagonals under attack. Place one queen per row.",
    elo: 1826,
  },
  // === Greedy ===
  {
    id: "lc-53",
    title: "Maximum Subarray",
    lcNumber: 53,
    url: "https://leetcode.com/problems/maximum-subarray/",
    slug: "maximum-subarray",
    description: `Given an integer array nums, find the subarray with the largest sum, and return its sum.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up: If you have figured out the O(n) solution, try coding another solution using the divide and conquer approach, which is more subtle.

Example 1:
Input: nums = [-2,1,-3,4,-1,2,1,-5,4]
Output: 6
Explanation: The subarray [4,-1,2,1] has the largest sum 6.

Example 2:
Input: nums = [1]
Output: 1
Explanation: The subarray [1] has the largest sum 1.

Example 3:
Input: nums = [5,4,-1,7,8]
Output: 23
Explanation: The subarray [5,4,-1,7,8] has the largest sum 23.

Constraints:
- 1 <= nums.length <= 105
- -104 <= nums[i] <= 104`,
    constraints: "1 ≤ nums.length ≤ 105, -104 ≤ nums[i] ≤ 104",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Kadane's algorithm: track current sum, reset to 0 when negative. Track global max.",
    elo: 1436,
  },
  // === Math & Geometry ===
  {
    id: "lc-54",
    title: "Spiral Matrix",
    lcNumber: 54,
    url: "https://leetcode.com/problems/spiral-matrix/",
    slug: "spiral-matrix",
    description: `Given an m x n matrix, return all elements of the matrix in spiral order.
Example 1:
Example 2:
Constraints:

Example 1:
Input: matrix = [[1,2,3],[4,5,6],[7,8,9]]
Output: [1,2,3,6,9,8,7,4,5]

Example 2:
Input: matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]
Output: [1,2,3,4,8,12,11,10,9,5,6,7]

Constraints:
- m == matrix.length
- n == matrix[i].length
- 1 <= m, n <= 10
- -100 <= matrix[i][j] <= 100`,
    constraints: "m == matrix.length, n == matrix[i].length, 1 ≤ m, n ≤ 10",
    pattern: "Prefix Sum",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(1)" },
    optimalApproach: "Traverse in spiral order using four boundaries (top, bottom, left, right), shrinking after each pass.",
    elo: 1510,
  },
  {
    id: "lc-66",
    title: "Plus One",
    lcNumber: 66,
    url: "https://leetcode.com/problems/plus-one/",
    slug: "plus-one",
    description: `You are given a large integer represented as an integer array digits, where each digits[i] is the ith digit of the integer. The digits are ordered from most significant to least significant in left-to-right order. The large integer does not contain any leading 0's.
Increment the large integer by one and return the resulting array of digits.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: digits = [1,2,3]
Output: [1,2,4]
Explanation: The array represents the integer 123.
Incrementing by one gives 123 + 1 = 124.
Thus, the result should be [1,2,4].

Example 2:
Input: digits = [4,3,2,1]
Output: [4,3,2,2]
Explanation: The array represents the integer 4321.
Incrementing by one gives 4321 + 1 = 4322.
Thus, the result should be [4,3,2,2].

Example 3:
Input: digits = [9]
Output: [1,0]
Explanation: The array represents the integer 9.
Incrementing by one gives 9 + 1 = 10.
Thus, the result should be [1,0].

Constraints:
- 1 <= digits.length <= 100
- 0 <= digits[i] <= 9
- digits does not contain any leading 0's.`,
    constraints: "1 ≤ digits.length ≤ 100, 0 ≤ digits[i] ≤ 9, digits does not contain any leading 0's.",
    pattern: "Prefix Sum",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Add one from the last digit, propagate carry. If all 9s, prepend 1.",
    elo: 1307,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-70",
    title: "Climbing Stairs",
    lcNumber: 70,
    url: "https://leetcode.com/problems/climbing-stairs/",
    slug: "climbing-stairs",
    description: `You are climbing a staircase. It takes n steps to reach the top.
Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?
Example 1:
Example 2:
Constraints:

Example 1:
Input: n = 2
Output: 2
Explanation: There are two ways to climb to the top.
1. 1 step + 1 step
2. 2 steps

Example 2:
Input: n = 3
Output: 3
Explanation: There are three ways to climb to the top.
1. 1 step + 1 step + 1 step
2. 1 step + 2 steps
3. 2 steps + 1 step

Constraints:
- 1 <= n <= 45`,
    constraints: "1 ≤ n ≤ 45",
    pattern: "Dynamic Programming",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "DP where dp[i] = dp[i-1] + dp[i-2]. Base cases: dp[0]=1, dp[1]=1.",
    elo: 1268,
  },
  // === Math & Geometry ===
  {
    id: "lc-73",
    title: "Set Matrix Zeroes",
    lcNumber: 73,
    url: "https://leetcode.com/problems/set-matrix-zeroes/",
    slug: "set-matrix-zeroes",
    description: `Given an m x n integer matrix matrix, if an element is 0, set its entire row and column to 0's.
You must do it in place.
Example 1:
Example 2:
Constraints:
Follow up:

Example 1:
Input: matrix = [[1,1,1],[1,0,1],[1,1,1]]
Output: [[1,0,1],[0,0,0],[1,0,1]]

Example 2:
Input: matrix = [[0,1,2,0],[3,4,5,2],[1,3,1,5]]
Output: [[0,0,0,0],[0,4,5,0],[0,3,1,0]]

Constraints:
- m == matrix.length
- n == matrix[0].length
- 1 <= m, n <= 200
- -231 <= matrix[i][j] <= 231 - 1`,
    constraints: "m == matrix.length, n == matrix[0].length, 1 ≤ m, n ≤ 200",
    pattern: "Hashmap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(1)" },
    optimalApproach: "Use first row and first column as markers. Scan matrix, mark zeros, then fill.",
    elo: 1418,
  },
  // === Binary Search ===
  {
    id: "lc-74",
    title: "Search a 2D Matrix",
    lcNumber: 74,
    url: "https://leetcode.com/problems/search-a-2d-matrix/",
    slug: "search-a-2d-matrix",
    description: `You are given an m x n integer matrix matrix with the following two properties:
Given an integer target, return true if target is in matrix or false otherwise.
You must write a solution in O(log(m * n)) time complexity.
Example 1:
Example 2:
Constraints:

Example 1:
Input: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3
Output: true

Example 2:
Input: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 13
Output: false

Constraints:
- m == matrix.length
- n == matrix[i].length
- 1 <= m, n <= 100
- -104 <= matrix[i][j], target <= 104`,
    constraints: "m == matrix.length, n == matrix[i].length, 1 ≤ m, n ≤ 100",
    pattern: "Binary Search",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(log(m·n))", space: "O(1)" },
    optimalApproach: "Treat the 2D matrix as a sorted 1D array. Binary search with row = mid/cols, col = mid%cols.",
    elo: 1412,
  },
  // === Backtracking ===
  {
    id: "lc-78",
    title: "Subsets",
    lcNumber: 78,
    url: "https://leetcode.com/problems/subsets/",
    slug: "subsets",
    description: `Given an integer array nums of unique elements, return all possible subsets (the power set).
The solution set must not contain duplicate subsets. Return the solution in any order.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [1,2,3]
Output: [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]

Example 2:
Input: nums = [0]
Output: [[],[0]]

Constraints:
- 1 <= nums.length <= 10
- -10 <= nums[i] <= 10
- All the numbers of nums are unique.`,
    constraints: "1 ≤ nums.length ≤ 10, -10 ≤ nums[i] ≤ 10, All the numbers of nums are unique.",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(2^n)", space: "O(n)" },
    optimalApproach: "Backtrack: for each element, choose to include or exclude it. Build subsets incrementally.",
    elo: 1450,
  },
  {
    id: "lc-79",
    title: "Word Search",
    lcNumber: 79,
    url: "https://leetcode.com/problems/word-search/",
    slug: "word-search",
    description: `Given an m x n grid of characters board and a string word, return true if word exists in the grid.
The word can be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up: Could you use search pruning to make your solution faster with a larger board?

Example 1:
Input: board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"
Output: true

Example 2:
Input: board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "SEE"
Output: true

Example 3:
Input: board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"
Output: false

Constraints:
- m == board.length
- n = board[i].length
- 1 <= m, n <= 6
- 1 <= word.length <= 15
- board and word consists of only lowercase and uppercase English letters.`,
    constraints: "m == board.length, n = board[i].length, 1 ≤ m, n ≤ 6",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n·4^L)", space: "O(L)" },
    optimalApproach: "DFS from each cell matching first character. Mark visited cells, backtrack on failure.",
    elo: 1537,
  },
  {
    id: "lc-90",
    title: "Subsets II",
    lcNumber: 90,
    url: "https://leetcode.com/problems/subsets-ii/",
    slug: "subsets-ii",
    description: `Given an integer array nums that may contain duplicates, return all possible subsets (the power set).
The solution set must not contain duplicate subsets. Return the solution in any order.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [1,2,2]
Output: [[],[1],[1,2],[1,2,2],[2],[2,2]]

Example 2:
Input: nums = [0]
Output: [[],[0]]

Constraints:
- 1 <= nums.length <= 10
- -10 <= nums[i] <= 10`,
    constraints: "1 ≤ nums.length ≤ 10, -10 ≤ nums[i] ≤ 10",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(2^n)", space: "O(n)" },
    optimalApproach: "Sort array, backtrack skipping duplicate elements at the same level of recursion.",
    elo: 1633,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-91",
    title: "Decode Ways",
    lcNumber: 91,
    url: "https://leetcode.com/problems/decode-ways/",
    slug: "decode-ways",
    description: `You have intercepted a secret message encoded as a string of numbers. The message is decoded via the following mapping:
"1" -> 'A'
"2" -> 'B'
...
"25" -> 'Y'
"26" -> 'Z'
However, while decoding the message, you realize that there are many different ways you can decode the message because some codes are contained in other codes ("2" and "5" vs "25").
For example, "11106" can be decoded into:
Note: there may be strings that are impossible to decode.

Given a string s containing only digits, return the number of ways to decode it. If the entire string cannot be decoded in any valid way, return 0.
The test cases are generated so that the answer fits in a 32-bit integer.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: s = "12"
Output: 2
Explanation:
"12" could be decoded as "AB" (1 2) or "L" (12).

Example 2:
Input: s = "226"
Output: 3
Explanation:
"226" could be decoded as "BZ" (2 26), "VF" (22 6), or "BBF" (2 2 6).

Example 3:
Input: s = "06"
Output: 0
Explanation:
"06" cannot be mapped to "F" because of the leading zero ("6" is different from "06"). In this case, the string is not a valid encoding, so return 0.

Constraints:
- 1 <= s.length <= 100
- s contains only digits and may contain leading zero(s).`,
    constraints: "1 ≤ s.length ≤ 100, s contains only digits and may contain leading zero(s).",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "DP where dp[i] = dp[i-1] (single digit valid) + dp[i-2] (two digits form valid 10-26).",
    elo: 1722,
  },
  // === 2-D Dynamic Programming ===
  {
    id: "lc-97",
    title: "Interleaving String",
    lcNumber: 97,
    url: "https://leetcode.com/problems/interleaving-string/",
    slug: "interleaving-string",
    description: `Given strings s1, s2, and s3, find whether s3 is formed by an interleaving of s1 and s2.
An interleaving of two strings s and t is a configuration where s and t are divided into n and m substrings respectively, such that:
Note: a + b is the concatenation of strings a and b.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up: Could you solve it using only O(s2.length) additional memory space?

Example 1:
Input: s1 = "aabcc", s2 = "dbbca", s3 = "aadbbcbcac"
Output: true
Explanation: One way to obtain s3 is:
Split s1 into s1 = "aa" + "bc" + "c", and s2 into s2 = "dbbc" + "a".
Interleaving the two splits, we get "aa" + "dbbc" + "bc" + "a" + "c" = "aadbbcbcac".
Since s3 can be obtained by interleaving s1 and s2, we return true.

Example 2:
Input: s1 = "aabcc", s2 = "dbbca", s3 = "aadbbbaccc"
Output: false
Explanation: Notice how it is impossible to interleave s2 with any other string to obtain s3.

Example 3:
Input: s1 = "", s2 = "", s3 = ""
Output: true

Constraints:
- 0 <= s1.length, s2.length <= 100
- 0 <= s3.length <= 200
- s1, s2, and s3 consist of lowercase English letters.`,
    constraints: "0 ≤ s1.length, s2.length ≤ 100, 0 ≤ s3.length ≤ 200, s1, s2, and s3 consist of lowercase English letters.",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "2D DP: dp[i][j] = true if s3[0..i+j-1] can be formed by interleaving s1[0..i-1] and s2[0..j-1].",
    elo: 2113,
  },
  // === Trees ===
  {
    id: "lc-100",
    title: "Same Tree",
    lcNumber: 100,
    url: "https://leetcode.com/problems/same-tree/",
    slug: "same-tree",
    description: `Given the roots of two binary trees p and q, write a function to check if they are the same or not.
Two binary trees are considered the same if they are structurally identical, and the nodes have the same value.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: p = [1,2,3], q = [1,2,3]
Output: true

Example 2:
Input: p = [1,2], q = [1,null,2]
Output: false

Example 3:
Input: p = [1,2,1], q = [1,1,2]
Output: false

Constraints:
- The number of nodes in both trees is in the range [0, 100].
- -104 <= Node.val <= 104`,
    constraints: "The number of nodes in both trees is in the range [0, 100]., -104 ≤ Node.val ≤ 104",
    pattern: "DFS",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "Recursively compare nodes: both null = true, one null = false, values must match, recurse on children.",
    elo: 1292,
  },
  {
    id: "lc-105",
    title: "Construct Binary Tree from Preorder and Inorder Traversal",
    lcNumber: 105,
    url: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
    slug: "construct-binary-tree-from-preorder-and-inorder-traversal",
    description: `Given two integer arrays preorder and inorder where preorder is the preorder traversal of a binary tree and inorder is the inorder traversal of the same tree, construct and return the binary tree.
Example 1:
Example 2:
Constraints:

Example 1:
Input: preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]
Output: [3,9,20,null,null,15,7]

Example 2:
Input: preorder = [-1], inorder = [-1]
Output: [-1]

Constraints:
- 1 <= preorder.length <= 3000
- inorder.length == preorder.length
- -3000 <= preorder[i], inorder[i] <= 3000
- preorder and inorder consist of unique values.
- Each value of inorder also appears in preorder.
- preorder is guaranteed to be the preorder traversal of the tree.
- inorder is guaranteed to be the inorder traversal of the tree.`,
    constraints: "1 ≤ preorder.length ≤ 3000, inorder.length == preorder.length, -3000 ≤ preorder[i], inorder[i] ≤ 3000",
    pattern: "DFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "First element of preorder is root. Find it in inorder to split left/right subtrees. Recurse.",
    elo: 1718,
  },
  {
    id: "lc-110",
    title: "Balanced Binary Tree",
    lcNumber: 110,
    url: "https://leetcode.com/problems/balanced-binary-tree/",
    slug: "balanced-binary-tree",
    description: `Given a binary tree, determine if it is height-balanced.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: root = [3,9,20,null,null,15,7]
Output: true

Example 2:
Input: root = [1,2,2,3,3,null,null,4,4]
Output: false

Example 3:
Input: root = []
Output: true

Constraints:
- The number of nodes in the tree is in the range [0, 5000].
- -104 <= Node.val <= 104`,
    constraints: "The number of nodes in the tree is in the range [0, 5000]., -104 ≤ Node.val ≤ 104",
    pattern: "DFS",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "DFS returning height. Return -1 if any subtree is unbalanced (height diff > 1).",
    elo: 1389,
  },
  // === 2-D Dynamic Programming ===
  {
    id: "lc-115",
    title: "Distinct Subsequences",
    lcNumber: 115,
    url: "https://leetcode.com/problems/distinct-subsequences/",
    slug: "distinct-subsequences",
    description: `Given two strings s and t, return the number of distinct subsequences of s which equals t.
The test cases are generated so that the answer fits on a 32-bit signed integer.
Example 1:
Example 2:
Constraints:

Example 1:
Input: s = "rabbbit", t = "rabbit"
Output: 3
Explanation:
As shown below, there are 3 ways you can generate "rabbit" from s.
rabbbit
rabbbit
rabbbit

Example 2:
Input: s = "babgbag", t = "bag"
Output: 5
Explanation:
As shown below, there are 5 ways you can generate "bag" from s.
babgbag
babgbag
babgbag
babgbag
babgbag

Constraints:
- 1 <= s.length, t.length <= 1000
- s and t consist of English letters.`,
    constraints: "1 ≤ s.length, t.length ≤ 1000, s and t consist of English letters.",
    pattern: "Dynamic Programming",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "2D DP: dp[i][j] = dp[i-1][j] + (s[i]==t[j] ? dp[i-1][j-1] : 0). Count subsequence matches.",
    elo: 2002,
  },
  // === Sliding Window ===
  {
    id: "lc-121",
    title: "Best Time to Buy and Sell Stock",
    lcNumber: 121,
    url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    slug: "best-time-to-buy-and-sell-stock",
    description: `You are given an array prices where prices[i] is the price of a given stock on the ith day.
You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.
Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.
Example 1:
Example 2:
Constraints:

Example 1:
Input: prices = [7,1,5,3,6,4]
Output: 5
Explanation: Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.
Note that buying on day 2 and selling on day 1 is not allowed because you must buy before you sell.

Example 2:
Input: prices = [7,6,4,3,1]
Output: 0
Explanation: In this case, no transactions are done and the max profit = 0.

Constraints:
- 1 <= prices.length <= 105
- 0 <= prices[i] <= 104`,
    constraints: "1 ≤ prices.length ≤ 105, 0 ≤ prices[i] ≤ 104",
    pattern: "Greedy",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Track minimum price seen so far. At each price, compute profit = price - min. Track max profit.",
    elo: 1353,
  },
  // === Trees ===
  {
    id: "lc-124",
    title: "Binary Tree Maximum Path Sum",
    lcNumber: 124,
    url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
    slug: "binary-tree-maximum-path-sum",
    description: `A path in a binary tree is a sequence of nodes where each pair of adjacent nodes in the sequence has an edge connecting them. A node can only appear in the sequence at most once. Note that the path does not need to pass through the root.
The path sum of a path is the sum of the node's values in the path.
Given the root of a binary tree, return the maximum path sum of any non-empty path.
Example 1:
Example 2:
Constraints:

Example 1:
Input: root = [1,2,3]
Output: 6
Explanation: The optimal path is 2 -> 1 -> 3 with a path sum of 2 + 1 + 3 = 6.

Example 2:
Input: root = [-10,9,20,null,null,15,7]
Output: 42
Explanation: The optimal path is 15 -> 20 -> 7 with a path sum of 15 + 20 + 7 = 42.

Constraints:
- The number of nodes in the tree is in the range [1, 3 * 104].
- -1000 <= Node.val <= 1000`,
    constraints: "The number of nodes in the tree is in the range [1, 3 * 104]., -1000 ≤ Node.val ≤ 1000",
    pattern: "DFS",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "DFS returning max single-path sum. At each node, compute path through node, update global max.",
    elo: 1986,
  },
  // === Arrays & Hashing ===
  {
    id: "lc-128",
    title: "Longest Consecutive Sequence",
    lcNumber: 128,
    url: "https://leetcode.com/problems/longest-consecutive-sequence/",
    slug: "longest-consecutive-sequence",
    description: `Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence.
You must write an algorithm that runs in O(n) time.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: nums = [100,4,200,1,3,2]
Output: 4
Explanation: The longest consecutive elements sequence is [1, 2, 3, 4]. Therefore its length is 4.

Example 2:
Input: nums = [0,3,7,2,5,8,4,6,0,1]
Output: 9

Example 3:
Input: nums = [1,0,1,2]
Output: 3

Constraints:
- 0 <= nums.length <= 105
- -109 <= nums[i] <= 109`,
    constraints: "0 ≤ nums.length ≤ 105, -109 ≤ nums[i] ≤ 109",
    pattern: "Hashmap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Put all numbers in a hash set. For each number that isn't num-1 (start of sequence), count consecutive.",
    elo: 1789,
  },
  // === Graphs ===
  {
    id: "lc-130",
    title: "Surrounded Regions",
    lcNumber: 130,
    url: "https://leetcode.com/problems/surrounded-regions/",
    slug: "surrounded-regions",
    description: `You are given an m x n matrix board containing letters 'X' and 'O', capture regions that are surrounded:
To capture a surrounded region, replace all 'O's with 'X's in-place within the original board. You do not need to return anything.
Example 1:
Example 2:
Constraints:

Example 1:
Input: board = [["X","X","X","X"],["X","O","O","X"],["X","X","O","X"],["X","O","X","X"]]
Output: [["X","X","X","X"],["X","X","X","X"],["X","X","X","X"],["X","O","X","X"]]
Explanation:
In the above diagram, the bottom region is not captured because it is on the edge of the board and cannot be surrounded.

Example 2:
Input: board = [["X"]]
Output: [["X"]]

Constraints:
- m == board.length
- n == board[i].length
- 1 <= m, n <= 200
- board[i][j] is 'X' or 'O'.`,
    constraints: "m == board.length, n == board[i].length, 1 ≤ m, n ≤ 200",
    pattern: "DFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "BFS/DFS from border 'O' cells to mark safe ones. Then flip remaining 'O' to 'X'.",
    elo: 1706,
  },
  // === Backtracking ===
  {
    id: "lc-131",
    title: "Palindrome Partitioning",
    lcNumber: 131,
    url: "https://leetcode.com/problems/palindrome-partitioning/",
    slug: "palindrome-partitioning",
    description: `Given a string s, partition s such that every substring of the partition is a palindrome. Return all possible palindrome partitioning of s.
Example 1:
Example 2:
Constraints:

Example 1:
Input: s = "aab"
Output: [["a","a","b"],["aa","b"]]

Example 2:
Input: s = "a"
Output: [["a"]]

Constraints:
- 1 <= s.length <= 16
- s contains only lowercase English letters.`,
    constraints: "1 ≤ s.length ≤ 16, s contains only lowercase English letters.",
    pattern: "Backtracking",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n·2^n)", space: "O(n)" },
    optimalApproach: "Backtrack: try each prefix, if palindrome, recurse on suffix. Precompute palindrome checks with DP.",
    elo: 1636,
  },
  // === Bit Manipulation ===
  {
    id: "lc-136",
    title: "Single Number",
    lcNumber: 136,
    url: "https://leetcode.com/problems/single-number/",
    slug: "single-number",
    description: `Given a non-empty array of integers nums, every element appears twice except for one. Find that single one.
You must implement a solution with a linear runtime complexity and use only constant extra space.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: nums = [2,2,1]
Output: 1

Example 2:
Input: nums = [4,1,2,1,2]
Output: 4

Example 3:
Input: nums = [1]
Output: 1

Constraints:
- 1 <= nums.length <= 3 * 104
- -3 * 104 <= nums[i] <= 3 * 104
- Each element in the array appears twice except for one element which appears only once.`,
    constraints: "1 ≤ nums.length ≤ 3 * 104, -3 * 104 ≤ nums[i] ≤ 3 * 104, Each element in the array appears twice except for one element which appears only once.",
    pattern: "Bit Manipulation",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "XOR all numbers. Pairs cancel out (a^a=0), leaving the single number.",
    elo: 1307,
  },
  // === Linked List ===
  {
    id: "lc-138",
    title: "Copy List with Random Pointer",
    lcNumber: 138,
    url: "https://leetcode.com/problems/copy-list-with-random-pointer/",
    slug: "copy-list-with-random-pointer",
    description: `A linked list of length n is given such that each node contains an additional random pointer, which could point to any node in the list, or null.
Construct a deep copy of the list. The deep copy should consist of exactly n brand new nodes, where each new node has its value set to the value of its corresponding original node. Both the next and random pointer of the new nodes should point to new nodes in the copied list such that the pointers in the original list and copied list represent the same list state. None of the pointers in the new list should point to nodes in the original list.
For example, if there are two nodes X and Y in the original list, where X.random --> Y, then for the corresponding two nodes x and y in the copied list, x.random --> y.
Return the head of the copied linked list.
The linked list is represented in the input/output as a list of n nodes. Each node is represented as a pair of [val, random_index] where:
Your code will only be given the head of the original linked list.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: head = [[7,null],[13,0],[11,4],[10,2],[1,0]]
Output: [[7,null],[13,0],[11,4],[10,2],[1,0]]

Example 2:
Input: head = [[1,1],[2,1]]
Output: [[1,1],[2,1]]

Example 3:
Input: head = [[3,null],[3,0],[3,null]]
Output: [[3,null],[3,0],[3,null]]

Constraints:
- 0 <= n <= 1000
- -104 <= Node.val <= 104
- Node.random is null or is pointing to some node in the linked list.`,
    constraints: "0 ≤ n ≤ 1000, -104 ≤ Node.val ≤ 104, Node.random is null or is pointing to some node in the linked list.",
    pattern: "Hashmap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Use a hashmap mapping original nodes to copies. Two passes: create nodes, then set pointers.",
    elo: 1819,
  },
  {
    id: "lc-141",
    title: "Linked List Cycle",
    lcNumber: 141,
    url: "https://leetcode.com/problems/linked-list-cycle/",
    slug: "linked-list-cycle",
    description: `Given head, the head of a linked list, determine if the linked list has a cycle in it.
There is a cycle in a linked list if there is some node in the list that can be reached again by continuously following the next pointer. Internally, pos is used to denote the index of the node that tail's next pointer is connected to. Note that pos is not passed as a parameter.
Return true if there is a cycle in the linked list. Otherwise, return false.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up: Can you solve it using O(1) (i.e. constant) memory?

Example 1:
Input: head = [3,2,0,-4], pos = 1
Output: true
Explanation: There is a cycle in the linked list, where the tail connects to the 1st node (0-indexed).

Example 2:
Input: head = [1,2], pos = 0
Output: true
Explanation: There is a cycle in the linked list, where the tail connects to the 0th node.

Example 3:
Input: head = [1], pos = -1
Output: false
Explanation: There is no cycle in the linked list.

Constraints:
- The number of the nodes in the list is in the range [0, 104].
- -105 <= Node.val <= 105
- pos is -1 or a valid index in the linked-list.`,
    constraints: "The number of the nodes in the list is in the range [0, 104]., -105 ≤ Node.val ≤ 105, pos is -1 or a valid index in the linked-list.",
    pattern: "Two Pointers",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Floyd's cycle detection: slow moves 1 step, fast moves 2. If they meet, cycle exists.",
    elo: 1326,
  },
  {
    id: "lc-143",
    title: "Reorder List",
    lcNumber: 143,
    url: "https://leetcode.com/problems/reorder-list/",
    slug: "reorder-list",
    description: `You are given the head of a singly linked-list. The list can be represented as:
Reorder the list to be on the following form:
You may not modify the values in the list's nodes. Only nodes themselves may be changed.
Example 1:
Example 2:
Constraints:

Example 1:
L0 → L1 → … → Ln - 1 → Ln

Example 2:
L0 → Ln → L1 → Ln - 1 → L2 → Ln - 2 → …

Example 3:
Input: head = [1,2,3,4]
Output: [1,4,2,3]

Example 4:
Input: head = [1,2,3,4,5]
Output: [1,5,2,4,3]

Constraints:
- The number of nodes in the list is in the range [1, 5 * 104].
- 1 <= Node.val <= 1000`,
    constraints: "The number of nodes in the list is in the range [1, 5 * 104]., 1 ≤ Node.val ≤ 1000",
    pattern: "Two Pointers",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Find middle with slow/fast pointers. Reverse second half. Merge two halves alternately.",
    elo: 1743,
  },
  {
    id: "lc-146",
    title: "LRU Cache",
    lcNumber: 146,
    url: "https://leetcode.com/problems/lru-cache/",
    slug: "lru-cache",
    description: `Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.
Implement the LRUCache class:
The functions get and put must each run in O(1) average time complexity.
Example 1:
Constraints:

Example 1:
Input
["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]
[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]
Output
[null, null, null, 1, null, -1, null, -1, 3, 4]

Explanation
LRUCache lRUCache = new LRUCache(2);
lRUCache.put(1, 1); // cache is {1=1}
lRUCache.put(2, 2); // cache is {1=1, 2=2}
lRUCache.get(1);    // return 1
lRUCache.put(3, 3); // LRU key was 2, evicts key 2, cache is {1=1, 3=3}
lRUCache.get(2);    // returns -1 (not found)
lRUCache.put(4, 4); // LRU key was 1, evicts key 1, cache is {4=4, 3=3}
lRUCache.get(1);    // return -1 (not found)
lRUCache.get(3);    // return 3
lRUCache.get(4);    // return 4

Constraints:
- 1 <= capacity <= 3000
- 0 <= key <= 104
- 0 <= value <= 105
- At most 2 * 105 calls will be made to get and put.`,
    constraints: "1 ≤ capacity ≤ 3000, 0 ≤ key ≤ 104, 0 ≤ value ≤ 105",
    pattern: "Hashmap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(1)", space: "O(n)" },
    optimalApproach: "Doubly linked list + hashmap. Get/put in O(1). Move accessed nodes to front, evict from back.",
    elo: 1958,
  },
  // === Stack ===
  {
    id: "lc-150",
    title: "Evaluate Reverse Polish Notation",
    lcNumber: 150,
    url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
    slug: "evaluate-reverse-polish-notation",
    description: `You are given an array of strings tokens that represents an arithmetic expression in a Reverse Polish Notation.
Evaluate the expression. Return an integer that represents the value of the expression.
Note that:
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: tokens = ["2","1","+","3","*"]
Output: 9
Explanation: ((2 + 1) * 3) = 9

Example 2:
Input: tokens = ["4","13","5","/","+"]
Output: 6
Explanation: (4 + (13 / 5)) = 6

Example 3:
Input: tokens = ["10","6","9","3","+","-11","*","/","*","17","+","5","+"]
Output: 22
Explanation: ((10 * (6 / ((9 + 3) * -11))) + 17) + 5
= ((10 * (6 / (12 * -11))) + 17) + 5
= ((10 * (6 / -132)) + 17) + 5
= ((10 * 0) + 17) + 5
= (0 + 17) + 5
= 17 + 5
= 22

Constraints:
- 1 <= tokens.length <= 104
- tokens[i] is either an operator: "+", "-", "*", or "/", or an integer in the range [-200, 200].`,
    constraints: '1 ≤ tokens.length ≤ 104, tokens[i] is either an operator: "+", "-", "*", or "/", or an integer in the range [-200, 200].',
    pattern: "Monotonic Stack",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "Use a stack. Push numbers, pop two operands for each operator, push result back.",
    elo: 1554,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-152",
    title: "Maximum Product Subarray",
    lcNumber: 152,
    url: "https://leetcode.com/problems/maximum-product-subarray/",
    slug: "maximum-product-subarray",
    description: `Given an integer array nums, find a subarray that has the largest product, and return the product.
The test cases are generated so that the answer will fit in a 32-bit integer.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [2,3,-2,4]
Output: 6
Explanation: [2,3] has the largest product 6.

Example 2:
Input: nums = [-2,0,-1]
Output: 0
Explanation: The result cannot be 2, because [-2,-1] is not a subarray.

Constraints:
- 1 <= nums.length <= 2 * 104
- -10 <= nums[i] <= 10
- The product of any subarray of nums is guaranteed to fit in a 32-bit integer.`,
    constraints: "1 ≤ nums.length ≤ 2 * 104, -10 ≤ nums[i] ≤ 10, The product of any subarray of nums is guaranteed to fit in a 32-bit integer.",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Track both max and min product ending at current position (min can become max after negative).",
    elo: 1605,
  },
  // === Stack ===
  {
    id: "lc-155",
    title: "Min Stack",
    lcNumber: 155,
    url: "https://leetcode.com/problems/min-stack/",
    slug: "min-stack",
    description: `Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.
Implement the MinStack class:
You must implement a solution with O(1) time complexity for each function.
Example 1:
Constraints:

Example 1:
Input
["MinStack","push","push","push","getMin","pop","top","getMin"]
[[],[-2],[0],[-3],[],[],[],[]]

Output
[null,null,null,null,-3,null,0,-2]

Explanation
MinStack minStack = new MinStack();
minStack.push(-2);
minStack.push(0);
minStack.push(-3);
minStack.getMin(); // return -3
minStack.pop();
minStack.top();    // return 0
minStack.getMin(); // return -2

Constraints:
- -231 <= val <= 231 - 1
- Methods pop, top and getMin operations will always be called on non-empty stacks.
- At most 3 * 104 calls will be made to push, pop, top, and getMin.`,
    constraints: "-231 ≤ val ≤ 231 - 1, Methods pop, top and getMin operations will always be called on non-empty stacks., At most 3 * 104 calls will be made to push, pop, top, and getMin.",
    pattern: "Monotonic Stack",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(1)", space: "O(n)" },
    optimalApproach: "Use two stacks: one for values, one for minimums. Push current min on each push.",
    elo: 1556,
  },
  // === Two Pointers ===
  {
    id: "lc-167",
    title: "Two Sum II - Input Array Is Sorted",
    lcNumber: 167,
    url: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    slug: "two-sum-ii-input-array-is-sorted",
    description: `Given a 1-indexed array of integers numbers that is already sorted in non-decreasing order, find two numbers such that they add up to a specific target number. Let these two numbers be numbers[index1] and numbers[index2] where 1 <= index1 < index2 <= numbers.length.
Return the indices of the two numbers, index1 and index2, added by one as an integer array [index1, index2] of length 2.
The tests are generated such that there is exactly one solution. You may not use the same element twice.
Your solution must use only constant extra space.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: numbers = [2,7,11,15], target = 9
Output: [1,2]
Explanation: The sum of 2 and 7 is 9. Therefore, index1 = 1, index2 = 2. We return [1, 2].

Example 2:
Input: numbers = [2,3,4], target = 6
Output: [1,3]
Explanation: The sum of 2 and 4 is 6. Therefore index1 = 1, index2 = 3. We return [1, 3].

Example 3:
Input: numbers = [-1,0], target = -1
Output: [1,2]
Explanation: The sum of -1 and 0 is -1. Therefore index1 = 1, index2 = 2. We return [1, 2].

Constraints:
- 2 <= numbers.length <= 3 * 104
- -1000 <= numbers[i] <= 1000
- numbers is sorted in non-decreasing order.
- -1000 <= target <= 1000
- The tests are generated such that there is exactly one solution.`,
    constraints: "2 ≤ numbers.length ≤ 3 * 104, -1000 ≤ numbers[i] ≤ 1000, numbers is sorted in non-decreasing order.",
    pattern: "Two Pointers",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Two pointers from both ends. If sum too small, move left. If too large, move right.",
    elo: 1395,
  },
  // === Bit Manipulation ===
  {
    id: "lc-190",
    title: "Reverse Bits",
    lcNumber: 190,
    url: "https://leetcode.com/problems/reverse-bits/",
    slug: "reverse-bits",
    description: `Reverse bits of a given 32 bits unsigned integer.
Note:
Example 1:
Example 2:
Constraints:
Follow up: If this function is called many times, how would you optimize it?

Example 1:
Input: n = 43261596
Output: 964176192
Explanation:

Example 2:
Input: n = 2147483644
Output: 1073741822
Explanation:

Constraints:
- 0 <= n <= 231 - 2
- n is even.`,
    constraints: "0 ≤ n ≤ 231 - 2, n is even.",
    pattern: "Bit Manipulation",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(32)", space: "O(1)" },
    optimalApproach: "Reverse bits one by one: extract LSB, shift result left, OR the bit in.",
    elo: 1237,
  },
  {
    id: "lc-191",
    title: "Number of 1 Bits",
    lcNumber: 191,
    url: "https://leetcode.com/problems/number-of-1-bits/",
    slug: "number-of-1-bits",
    description: `Given a positive integer n, write a function that returns the number of set bits in its binary representation (also known as the Hamming weight).
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: n = 11
Output: 3
Explanation:
The input binary string 1011 has a total of three set bits.

Example 2:
Input: n = 128
Output: 1
Explanation:
The input binary string 10000000 has a total of one set bit.

Example 3:
Input: n = 2147483645
Output: 30
Explanation:
The input binary string 1111111111111111111111111111101 has a total of thirty set bits.

Constraints:
- 1 <= n <= 231 - 1`,
    constraints: "1 ≤ n ≤ 231 - 1",
    pattern: "Bit Manipulation",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(32)", space: "O(1)" },
    optimalApproach: "Count set bits: n & (n-1) clears lowest set bit. Count iterations until n is 0.",
    elo: 1192,
  },
  // === Trees ===
  {
    id: "lc-199",
    title: "Binary Tree Right Side View",
    lcNumber: 199,
    url: "https://leetcode.com/problems/binary-tree-right-side-view/",
    slug: "binary-tree-right-side-view",
    description: `Given the root of a binary tree, imagine yourself standing on the right side of it, return the values of the nodes you can see ordered from top to bottom.
Example 1:
Example 2:
Example 3:
Example 4:
Constraints:

Example 1:
Input: root = [1,2,3,null,5,null,4]
Output: [1,3,4]
Explanation:

Example 2:
Input: root = [1,2,3,4,null,null,null,5]
Output: [1,3,4,5]
Explanation:

Example 3:
Input: root = [1,null,3]
Output: [1,3]

Example 4:
Input: root = []
Output: []

Constraints:
- The number of nodes in the tree is in the range [0, 100].
- -100 <= Node.val <= 100`,
    constraints: "The number of nodes in the tree is in the range [0, 100]., -100 ≤ Node.val ≤ 100",
    pattern: "BFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "BFS level by level. The last node of each level is visible from the right side.",
    elo: 1501,
  },
  // === Math & Geometry ===
  {
    id: "lc-202",
    title: "Happy Number",
    lcNumber: 202,
    url: "https://leetcode.com/problems/happy-number/",
    slug: "happy-number",
    description: `Write an algorithm to determine if a number n is happy.
A happy number is a number defined by the following process:
Return true if n is a happy number, and false if not.
Example 1:
Example 2:
Constraints:

Example 1:
Input: n = 19
Output: true
Explanation:
12 + 92 = 82
82 + 22 = 68
62 + 82 = 100
12 + 02 + 02 = 1

Example 2:
Input: n = 2
Output: false

Constraints:
- 1 <= n <= 231 - 1`,
    constraints: "1 ≤ n ≤ 231 - 1",
    pattern: "Hashmap",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(log n)", space: "O(1)" },
    optimalApproach: "Use Floyd's cycle detection on the sequence of digit-square sums. Happy if reaches 1.",
    elo: 1246,
  },
  // === Linked List ===
  {
    id: "lc-206",
    title: "Reverse Linked List",
    lcNumber: 206,
    url: "https://leetcode.com/problems/reverse-linked-list/",
    slug: "reverse-linked-list",
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up: A linked list can be reversed either iteratively or recursively. Could you implement both?

Example 1:
Input: head = [1,2,3,4,5]
Output: [5,4,3,2,1]

Example 2:
Input: head = [1,2]
Output: [2,1]

Example 3:
Input: head = []
Output: []

Constraints:
- The number of nodes in the list is the range [0, 5000].
- -5000 <= Node.val <= 5000`,
    constraints: "The number of nodes in the list is the range [0, 5000]., -5000 ≤ Node.val ≤ 5000",
    pattern: "Two Pointers",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Iterate through list, reverse each pointer. Track prev, curr, next. Return prev at end.",
    elo: 1287,
  },
  // === Graphs ===
  {
    id: "lc-210",
    title: "Course Schedule II",
    lcNumber: 210,
    url: "https://leetcode.com/problems/course-schedule-ii/",
    slug: "course-schedule-ii",
    description: `There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [ai, bi] indicates that you must take course bi first if you want to take course ai.
Return the ordering of courses you should take to finish all courses. If there are many valid answers, return any of them. If it is impossible to finish all courses, return an empty array.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: numCourses = 2, prerequisites = [[1,0]]
Output: [0,1]
Explanation: There are a total of 2 courses to take. To take course 1 you should have finished course 0. So the correct course order is [0,1].

Example 2:
Input: numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]
Output: [0,2,1,3]
Explanation: There are a total of 4 courses to take. To take course 3 you should have finished both courses 1 and 2. Both courses 1 and 2 should be taken after you finished course 0.
So one correct course order is [0,1,2,3]. Another correct ordering is [0,2,1,3].

Example 3:
Input: numCourses = 1, prerequisites = []
Output: [0]

Constraints:
- 1 <= numCourses <= 2000
- 0 <= prerequisites.length <= numCourses * (numCourses - 1)
- prerequisites[i].length == 2
- 0 <= ai, bi < numCourses
- ai != bi
- All the pairs [ai, bi] are distinct.`,
    constraints: "1 ≤ numCourses ≤ 2000, 0 ≤ prerequisites.length ≤ numCourses * (numCourses - 1), prerequisites[i].length == 2",
    pattern: "Topological Sort",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(V+E)", space: "O(V+E)" },
    optimalApproach: "Topological sort using BFS (Kahn's algorithm) or DFS. Return order if no cycle, else empty.",
    elo: 1785,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-213",
    title: "House Robber II",
    lcNumber: 213,
    url: "https://leetcode.com/problems/house-robber-ii/",
    slug: "house-robber-ii",
    description: `You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed. All houses at this place are arranged in a circle. That means the first house is the neighbor of the last one. Meanwhile, adjacent houses have a security system connected, and it will automatically contact the police if two adjacent houses were broken into on the same night.
Given an integer array nums representing the amount of money of each house, return the maximum amount of money you can rob tonight without alerting the police.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: nums = [2,3,2]
Output: 3
Explanation: You cannot rob house 1 (money = 2) and then rob house 3 (money = 2), because they are adjacent houses.

Example 2:
Input: nums = [1,2,3,1]
Output: 4
Explanation: Rob house 1 (money = 1) and then rob house 3 (money = 3).
Total amount you can rob = 1 + 3 = 4.

Example 3:
Input: nums = [1,2,3]
Output: 3

Constraints:
- 1 <= nums.length <= 100
- 0 <= nums[i] <= 1000`,
    constraints: "1 ≤ nums.length ≤ 100, 0 ≤ nums[i] ≤ 1000",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "House Robber on nums[0..n-2] and nums[1..n-1] separately (can't rob both first and last).",
    elo: 1663,
  },
  // === Trees ===
  {
    id: "lc-226",
    title: "Invert Binary Tree",
    lcNumber: 226,
    url: "https://leetcode.com/problems/invert-binary-tree/",
    slug: "invert-binary-tree",
    description: `Given the root of a binary tree, invert the tree, and return its root.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: root = [4,2,7,1,3,6,9]
Output: [4,7,2,9,6,3,1]

Example 2:
Input: root = [2,1,3]
Output: [2,3,1]

Example 3:
Input: root = []
Output: []

Constraints:
- The number of nodes in the tree is in the range [0, 100].
- -100 <= Node.val <= 100`,
    constraints: "The number of nodes in the tree is in the range [0, 100]., -100 ≤ Node.val ≤ 100",
    pattern: "DFS",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "Recursively swap left and right children of every node.",
    elo: 1280,
  },
  {
    id: "lc-230",
    title: "Kth Smallest Element in a BST",
    lcNumber: 230,
    url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
    slug: "kth-smallest-element-in-a-bst",
    description: `Given the root of a binary search tree, and an integer k, return the kth smallest value (1-indexed) of all the values of the nodes in the tree.
Example 1:
Example 2:
Constraints:
Follow up: If the BST is modified often (i.e., we can do insert and delete operations) and you need to find the kth smallest frequently, how would you optimize?

Example 1:
Input: root = [3,1,4,null,2], k = 1
Output: 1

Example 2:
Input: root = [5,3,6,2,4,null,null,1], k = 3
Output: 3

Constraints:
- The number of nodes in the tree is n.
- 1 <= k <= n <= 104
- 0 <= Node.val <= 104`,
    constraints: "The number of nodes in the tree is n., 1 ≤ k ≤ n ≤ 104, 0 ≤ Node.val ≤ 104",
    pattern: "DFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(h+k)", space: "O(h)" },
    optimalApproach: "Inorder traversal gives sorted order. Return the k-th element encountered.",
    elo: 1362,
  },
  // === Sliding Window ===
  {
    id: "lc-239",
    title: "Sliding Window Maximum",
    lcNumber: 239,
    url: "https://leetcode.com/problems/sliding-window-maximum/",
    slug: "sliding-window-maximum",
    description: `You are given an array of integers nums, there is a sliding window of size k which is moving from the very left of the array to the very right. You can only see the k numbers in the window. Each time the sliding window moves right by one position.
Return the max sliding window.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [1,3,-1,-3,5,3,6,7], k = 3
Output: [3,3,5,5,6,7]
Explanation: 
Window position                Max
---------------               -----
[1  3  -1] -3  5  3  6  7       3
 1 [3  -1  -3] 5  3  6  7       3
 1  3 [-1  -3  5] 3  6  7       5
 1  3  -1 [-3  5  3] 6  7       5
 1  3  -1  -3 [5  3  6] 7       6
 1  3  -1  -3  5 [3  6  7]      7

Example 2:
Input: nums = [1], k = 1
Output: [1]

Constraints:
- 1 <= nums.length <= 105
- -104 <= nums[i] <= 104
- 1 <= k <= nums.length`,
    constraints: "1 ≤ nums.length ≤ 105, -104 ≤ nums[i] ≤ 104, 1 ≤ k ≤ nums.length",
    pattern: "Monotonic Stack",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n)", space: "O(k)" },
    optimalApproach: "Use a monotonic deque storing indices. Remove smaller elements from back, expired from front.",
    elo: 2089,
  },
  // === Arrays & Hashing ===
  {
    id: "lc-242",
    title: "Valid Anagram",
    lcNumber: 242,
    url: "https://leetcode.com/problems/valid-anagram/",
    slug: "valid-anagram",
    description: `Given two strings s and t, return true if t is an anagram of s, and false otherwise.
Example 1:
Example 2:
Constraints:
Follow up: What if the inputs contain Unicode characters? How would you adapt your solution to such a case?

Example 1:
Input: s = "anagram", t = "nagaram"
Output: true

Example 2:
Input: s = "rat", t = "car"
Output: false

Constraints:
- 1 <= s.length, t.length <= 5 * 104
- s and t consist of lowercase English letters.`,
    constraints: "1 ≤ s.length, t.length ≤ 5 * 104, s and t consist of lowercase English letters.",
    pattern: "Hashmap",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Count character frequencies with a hash map or array. Both strings must have identical counts.",
    elo: 1222,
  },
  // === Bit Manipulation ===
  {
    id: "lc-268",
    title: "Missing Number",
    lcNumber: 268,
    url: "https://leetcode.com/problems/missing-number/",
    slug: "missing-number",
    description: `Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up: Could you implement a solution using only O(1) extra space complexity and O(n) runtime complexity?

Example 1:
Input: nums = [3,0,1]
Output: 2
Explanation:
n = 3 since there are 3 numbers, so all numbers are in the range [0,3] . 2 is the missing number in the range since it does not appear in nums .

Example 2:
Input: nums = [0,1]
Output: 2
Explanation:
n = 2 since there are 2 numbers, so all numbers are in the range [0,2] . 2 is the missing number in the range since it does not appear in nums .

Example 3:
Input: nums = [9,6,4,2,3,5,7,0,1]
Output: 8
Explanation:
n = 9 since there are 9 numbers, so all numbers are in the range [0,9] . 8 is the missing number in the range since it does not appear in nums .

Constraints:
- n == nums.length
- 1 <= n <= 104
- 0 <= nums[i] <= n
- All the numbers of nums are unique.`,
    constraints: "n == nums.length, 1 ≤ n ≤ 104, 0 ≤ nums[i] ≤ n",
    pattern: "Bit Manipulation",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "XOR all indices 0..n with all array values. Missing number remains (pairs cancel).",
    elo: 1328,
  },
  // === Linked List ===
  {
    id: "lc-287",
    title: "Find the Duplicate Number",
    lcNumber: 287,
    url: "https://leetcode.com/problems/find-the-duplicate-number/",
    slug: "find-the-duplicate-number",
    description: `Given an array of integers nums containing n + 1 integers where each integer is in the range [1, n] inclusive.
There is only one repeated number in nums, return this repeated number.
You must solve the problem without modifying the array nums and using only constant extra space.
Example 1:
Example 2:
Example 3:
Constraints:
Follow up:

Example 1:
Input: nums = [1,3,4,2,2]
Output: 2

Example 2:
Input: nums = [3,1,3,4,2]
Output: 3

Example 3:
Input: nums = [3,3,3,3,3]
Output: 3

Constraints:
- 1 <= n <= 105
- nums.length == n + 1
- 1 <= nums[i] <= n
- All the integers in nums appear only once except for precisely one integer which appears two or more times.`,
    constraints: "1 ≤ n ≤ 105, nums.length == n + 1, 1 ≤ nums[i] ≤ n",
    pattern: "Two Pointers",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Floyd's cycle detection on the array treated as a linked list (val at index = next pointer).",
    elo: 1702,
  },
  // === 2-D Dynamic Programming ===
  {
    id: "lc-309",
    title: "Best Time to Buy and Sell Stock with Cooldown",
    lcNumber: 309,
    url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/",
    slug: "best-time-to-buy-and-sell-stock-with-cooldown",
    description: `You are given an array prices where prices[i] is the price of a given stock on the ith day.
Find the maximum profit you can achieve. You may complete as many transactions as you like (i.e., buy one and sell one share of the stock multiple times) with the following restrictions:
Note: You may not engage in multiple transactions simultaneously (i.e., you must sell the stock before you buy again).
Example 1:
Example 2:
Constraints:

Example 1:
Input: prices = [1,2,3,0,2]
Output: 3
Explanation: transactions = [buy, sell, cooldown, buy, sell]

Example 2:
Input: prices = [1]
Output: 0

Constraints:
- 1 <= prices.length <= 5000
- 0 <= prices[i] <= 1000`,
    constraints: "1 ≤ prices.length ≤ 5000, 0 ≤ prices[i] ≤ 1000",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "DP with states: hold, sold, rest. Transitions handle the cooldown day after selling.",
    elo: 1716,
  },
  {
    id: "lc-312",
    title: "Burst Balloons",
    lcNumber: 312,
    url: "https://leetcode.com/problems/burst-balloons/",
    slug: "burst-balloons",
    description: `You are given n balloons, indexed from 0 to n - 1. Each balloon is painted with a number on it represented by an array nums. You are asked to burst all the balloons.
If you burst the ith balloon, you will get nums[i - 1] * nums[i] * nums[i + 1] coins. If i - 1 or i + 1 goes out of bounds of the array, then treat it as if there is a balloon with a 1 painted on it.
Return the maximum coins you can collect by bursting the balloons wisely.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [3,1,5,8]
Output: 167
Explanation:
nums = [3,1,5,8] --> [3,5,8] --> [3,8] --> [8] --> []
coins =  3*1*5    +   3*5*8   +  1*3*8  + 1*8*1 = 167

Example 2:
Input: nums = [1,5]
Output: 10

Constraints:
- n == nums.length
- 1 <= n <= 300
- 0 <= nums[i] <= 100`,
    constraints: "n == nums.length, 1 ≤ n ≤ 300, 0 ≤ nums[i] ≤ 100",
    pattern: "Dynamic Programming",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n³)", space: "O(n²)" },
    optimalApproach: "DP on intervals: dp[i][j] = max coins from bursting balloons i+1 to j-1. Choose last balloon to burst.",
    elo: 2071,
  },
  {
    id: "lc-329",
    title: "Longest Increasing Path in a Matrix",
    lcNumber: 329,
    url: "https://leetcode.com/problems/longest-increasing-path-in-a-matrix/",
    slug: "longest-increasing-path-in-a-matrix",
    description: `Given an m x n integers matrix, return the length of the longest increasing path in matrix.
From each cell, you can either move in four directions: left, right, up, or down. You may not move diagonally or move outside the boundary (i.e., wrap-around is not allowed).
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: matrix = [[9,9,4],[6,6,8],[2,1,1]]
Output: 4
Explanation: The longest increasing path is [1, 2, 6, 9].

Example 2:
Input: matrix = [[3,4,5],[3,2,6],[2,2,1]]
Output: 4
Explanation: The longest increasing path is [3, 4, 5, 6]. Moving diagonally is not allowed.

Example 3:
Input: matrix = [[1]]
Output: 1

Constraints:
- m == matrix.length
- n == matrix[i].length
- 1 <= m, n <= 200
- 0 <= matrix[i][j] <= 231 - 1`,
    constraints: "m == matrix.length, n == matrix[i].length, 1 ≤ m, n ≤ 200",
    pattern: "Dynamic Programming",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "DFS with memoization. From each cell, explore 4 directions where value increases. Cache results.",
    elo: 1904,
  },
  // === Advanced Graphs ===
  {
    id: "lc-332",
    title: "Reconstruct Itinerary",
    lcNumber: 332,
    url: "https://leetcode.com/problems/reconstruct-itinerary/",
    slug: "reconstruct-itinerary",
    description: `You are given a list of airline tickets where tickets[i] = [fromi, toi] represent the departure and the arrival airports of one flight. Reconstruct the itinerary in order and return it.
All of the tickets belong to a man who departs from "JFK", thus, the itinerary must begin with "JFK". If there are multiple valid itineraries, you should return the itinerary that has the smallest lexical order when read as a single string.
You may assume all tickets form at least one valid itinerary. You must use all the tickets once and only once.
Example 1:
Example 2:
Constraints:

Example 1:
Input: tickets = [["MUC","LHR"],["JFK","MUC"],["SFO","SJC"],["LHR","SFO"]]
Output: ["JFK","MUC","LHR","SFO","SJC"]

Example 2:
Input: tickets = [["JFK","SFO"],["JFK","ATL"],["SFO","ATL"],["ATL","JFK"],["ATL","SFO"]]
Output: ["JFK","ATL","JFK","SFO","ATL","SFO"]
Explanation: Another possible reconstruction is ["JFK","SFO","ATL","JFK","ATL","SFO"] but it is larger in lexical order.

Constraints:
- 1 <= tickets.length <= 300
- tickets[i].length == 2
- fromi.length == 3
- toi.length == 3
- fromi and toi consist of uppercase English letters.
- fromi != toi`,
    constraints: "1 ≤ tickets.length ≤ 300, tickets[i].length == 2, fromi.length == 3",
    pattern: "DFS",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(E log E)", space: "O(E)" },
    optimalApproach: "DFS using Hierholzer's algorithm for Eulerian path. Visit smallest lexicographic neighbor first.",
    elo: 2209,
  },
  // === Bit Manipulation ===
  {
    id: "lc-338",
    title: "Counting Bits",
    lcNumber: 338,
    url: "https://leetcode.com/problems/counting-bits/",
    slug: "counting-bits",
    description: `Given an integer n, return an array ans of length n + 1 such that for each i (0 <= i <= n), ans[i] is the number of 1's in the binary representation of i.
Example 1:
Example 2:
Constraints:
Follow up:

Example 1:
Input: n = 2
Output: [0,1,1]
Explanation:
0 --> 0
1 --> 1
2 --> 10

Example 2:
Input: n = 5
Output: [0,1,1,2,1,2]
Explanation:
0 --> 0
1 --> 1
2 --> 10
3 --> 11
4 --> 100
5 --> 101

Constraints:
- 0 <= n <= 105`,
    constraints: "0 ≤ n ≤ 105",
    pattern: "Bit Manipulation",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(n)" },
    optimalApproach: "dp[i] = dp[i >> 1] + (i & 1). Each number's bit count relates to its half.",
    elo: 1198,
  },
  // === Heap / Priority Queue ===
  {
    id: "lc-355",
    title: "Design Twitter",
    lcNumber: 355,
    url: "https://leetcode.com/problems/design-twitter/",
    slug: "design-twitter",
    description: `Design a simplified version of Twitter where users can post tweets, follow/unfollow another user, and is able to see the 10 most recent tweets in the user's news feed.
Implement the Twitter class:
Example 1:
Constraints:

Example 1:
Input
["Twitter", "postTweet", "getNewsFeed", "follow", "postTweet", "getNewsFeed", "unfollow", "getNewsFeed"]
[[], [1, 5], [1], [1, 2], [2, 6], [1], [1, 2], [1]]
Output
[null, null, [5], null, null, [6, 5], null, [5]]

Explanation
Twitter twitter = new Twitter();
twitter.postTweet(1, 5); // User 1 posts a new tweet (id = 5).
twitter.getNewsFeed(1);  // User 1's news feed should return a list with 1 tweet id -> [5]. return [5]
twitter.follow(1, 2);    // User 1 follows user 2.
twitter.postTweet(2, 6); // User 2 posts a new tweet (id = 6).
twitter.getNewsFeed(1);  // User 1's news feed should return a list with 2 tweet ids -> [6, 5]. Tweet id 6 should precede tweet id 5 because it is posted after tweet id 5.
twitter.unfollow(1, 2);  // User 1 unfollows user 2.
twitter.getNewsFeed(1);  // User 1's news feed should return a list with 1 tweet id -> [5], since user 1 is no longer following user 2.

Constraints:
- 1 <= userId, followerId, followeeId <= 500
- 0 <= tweetId <= 104
- All the tweets have unique IDs.
- At most 3 * 104 calls will be made to postTweet, getNewsFeed, follow, and unfollow.
- A user cannot follow himself.`,
    constraints: "1 ≤ userId, followerId, followeeId ≤ 500, 0 ≤ tweetId ≤ 104, All the tweets have unique IDs.",
    pattern: "Heap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(k·n)", space: "O(n)" },
    optimalApproach: "Use a hashmap for follows, priority queue for feed. Merge k sorted tweet lists.",
    elo: 1996,
  },
  // === Bit Manipulation ===
  {
    id: "lc-371",
    title: "Sum of Two Integers",
    lcNumber: 371,
    url: "https://leetcode.com/problems/sum-of-two-integers/",
    slug: "sum-of-two-integers",
    description: `Given two integers a and b, return the sum of the two integers without using the operators + and -.
Example 1:
Example 2:
Constraints:

Example 1:
Input: a = 1, b = 2
Output: 3

Example 2:
Input: a = 2, b = 3
Output: 5

Constraints:
- -1000 <= a, b <= 1000`,
    constraints: "-1000 ≤ a, b ≤ 1000",
    pattern: "Bit Manipulation",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(32)", space: "O(1)" },
    optimalApproach: "Use XOR for sum without carry, AND shifted left for carry. Repeat until carry is 0.",
    elo: 1467,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-416",
    title: "Partition Equal Subset Sum",
    lcNumber: 416,
    url: "https://leetcode.com/problems/partition-equal-subset-sum/",
    slug: "partition-equal-subset-sum",
    description: `Given an integer array nums, return true if you can partition the array into two subsets such that the sum of the elements in both subsets is equal or false otherwise.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [1,5,11,5]
Output: true
Explanation: The array can be partitioned as [1, 5, 5] and [11].

Example 2:
Input: nums = [1,2,3,5]
Output: false
Explanation: The array cannot be partitioned into equal sum subsets.

Constraints:
- 1 <= nums.length <= 200
- 1 <= nums[i] <= 100`,
    constraints: "1 ≤ nums.length ≤ 200, 1 ≤ nums[i] ≤ 100",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n·sum)", space: "O(sum)" },
    optimalApproach: "DP on subset sums: can we reach sum/2? dp[j] = dp[j] || dp[j - nums[i]].",
    elo: 1739,
  },
  // === 2-D Dynamic Programming ===
  {
    id: "lc-494",
    title: "Target Sum",
    lcNumber: 494,
    url: "https://leetcode.com/problems/target-sum/",
    slug: "target-sum",
    description: `You are given an integer array nums and an integer target.
You want to build an expression out of nums by adding one of the symbols '+' and '-' before each integer in nums and then concatenate all the integers.
Return the number of different expressions that you can build, which evaluates to target.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [1,1,1,1,1], target = 3
Output: 5
Explanation: There are 5 ways to assign symbols to make the sum of nums be target 3.
-1 + 1 + 1 + 1 + 1 = 3
+1 - 1 + 1 + 1 + 1 = 3
+1 + 1 - 1 + 1 + 1 = 3
+1 + 1 + 1 - 1 + 1 = 3
+1 + 1 + 1 + 1 - 1 = 3

Example 2:
Input: nums = [1], target = 1
Output: 1

Constraints:
- 1 <= nums.length <= 20
- 0 <= nums[i] <= 1000
- 0 <= sum(nums[i]) <= 1000
- -1000 <= target <= 1000`,
    constraints: "1 ≤ nums.length ≤ 20, 0 ≤ nums[i] ≤ 1000, 0 ≤ sum(nums[i]) ≤ 1000",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n·sum)", space: "O(sum)" },
    optimalApproach: "DP: count ways to reach each possible sum. Offset negative sums or use hashmap.",
    elo: 1662,
  },
  // === Trees ===
  {
    id: "lc-543",
    title: "Diameter of Binary Tree",
    lcNumber: 543,
    url: "https://leetcode.com/problems/diameter-of-binary-tree/",
    slug: "diameter-of-binary-tree",
    description: `Given the root of a binary tree, return the length of the diameter of the tree.
The diameter of a binary tree is the length of the longest path between any two nodes in a tree. This path may or may not pass through the root.
The length of a path between two nodes is represented by the number of edges between them.
Example 1:
Example 2:
Constraints:

Example 1:
Input: root = [1,2,3,4,5]
Output: 3
Explanation: 3 is the length of the path [4,2,1,3] or [5,2,1,3].

Example 2:
Input: root = [1,2]
Output: 1

Constraints:
- The number of nodes in the tree is in the range [1, 104].
- -100 <= Node.val <= 100`,
    constraints: "The number of nodes in the tree is in the range [1, 104]., -100 ≤ Node.val ≤ 100",
    pattern: "DFS",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "DFS returning depth. Diameter at each node = left_depth + right_depth. Track global max.",
    elo: 1336,
  },
  // === Sliding Window ===
  {
    id: "lc-567",
    title: "Permutation in String",
    lcNumber: 567,
    url: "https://leetcode.com/problems/permutation-in-string/",
    slug: "permutation-in-string",
    description: `Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise.
In other words, return true if one of s1's permutations is the substring of s2.
Example 1:
Example 2:
Constraints:

Example 1:
Input: s1 = "ab", s2 = "eidbaooo"
Output: true
Explanation: s2 contains one permutation of s1 ("ba").

Example 2:
Input: s1 = "ab", s2 = "eidboaoo"
Output: false

Constraints:
- 1 <= s1.length, s2.length <= 104
- s1 and s2 consist of lowercase English letters.`,
    constraints: "1 ≤ s1.length, s2.length ≤ 104, s1 and s2 consist of lowercase English letters.",
    pattern: "Sliding Window",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Sliding window of size p. Use frequency array, compare window frequencies to target.",
    elo: 1542,
  },
  // === Trees ===
  {
    id: "lc-572",
    title: "Subtree of Another Tree",
    lcNumber: 572,
    url: "https://leetcode.com/problems/subtree-of-another-tree/",
    slug: "subtree-of-another-tree",
    description: `Given the roots of two binary trees root and subRoot, return true if there is a subtree of root with the same structure and node values of subRoot and false otherwise.
A subtree of a binary tree tree is a tree that consists of a node in tree and all of this node's descendants. The tree tree could also be considered as a subtree of itself.
Example 1:
Example 2:
Constraints:

Example 1:
Input: root = [3,4,5,1,2], subRoot = [4,1,2]
Output: true

Example 2:
Input: root = [3,4,5,1,2,null,null,null,null,0], subRoot = [4,1,2]
Output: false

Constraints:
- The number of nodes in the root tree is in the range [1, 2000].
- The number of nodes in the subRoot tree is in the range [1, 1000].
- -104 <= root.val <= 104
- -104 <= subRoot.val <= 104`,
    constraints: "The number of nodes in the root tree is in the range [1, 2000]., The number of nodes in the subRoot tree is in the range [1, 1000]., -104 ≤ root.val ≤ 104",
    pattern: "DFS",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(m·n)", space: "O(h)" },
    optimalApproach: "For each node in main tree, check if subtree rooted there equals the given subtree.",
    elo: 1458,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-647",
    title: "Palindromic Substrings",
    lcNumber: 647,
    url: "https://leetcode.com/problems/palindromic-substrings/",
    slug: "palindromic-substrings",
    description: `Given a string s, return the number of palindromic substrings in it.
A string is a palindrome when it reads the same backward as forward.
A substring is a contiguous sequence of characters within the string.
Example 1:
Example 2:
Constraints:

Example 1:
Input: s = "abc"
Output: 3
Explanation: Three palindromic strings: "a", "b", "c".

Example 2:
Input: s = "aaa"
Output: 6
Explanation: Six palindromic strings: "a", "a", "a", "aa", "aa", "aaa".

Constraints:
- 1 <= s.length <= 1000
- s consists of lowercase English letters.`,
    constraints: "1 ≤ s.length ≤ 1000, s consists of lowercase English letters.",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n²)", space: "O(1)" },
    optimalApproach: "Expand around each center for odd and even length palindromes. Count all palindromic substrings.",
    elo: 1661,
  },
  // === Greedy ===
  {
    id: "lc-678",
    title: "Valid Parenthesis String",
    lcNumber: 678,
    url: "https://leetcode.com/problems/valid-parenthesis-string/",
    slug: "valid-parenthesis-string",
    description: `Given a string s containing only three types of characters: '(', ')' and '*', return true if s is valid.
The following rules define a valid string:
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: s = "()"
Output: true

Example 2:
Input: s = "(*)"
Output: true

Example 3:
Input: s = "(*))"
Output: true

Constraints:
- 1 <= s.length <= 100
- s[i] is '(', ')' or '*'.`,
    constraints: "1 ≤ s.length ≤ 100, s[i] is '(', ')' or '*'.",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Track min and max possible open bracket count. Valid if 0 is in range at the end.",
    elo: 1805,
  },
  // === Graphs ===
  {
    id: "lc-684",
    title: "Redundant Connection",
    lcNumber: 684,
    url: "https://leetcode.com/problems/redundant-connection/",
    slug: "redundant-connection",
    description: `In this problem, a tree is an undirected graph that is connected and has no cycles.
You are given a graph that started as a tree with n nodes labeled from 1 to n, with one additional edge added. The added edge has two different vertices chosen from 1 to n, and was not an edge that already existed. The graph is represented as an array edges of length n where edges[i] = [ai, bi] indicates that there is an edge between nodes ai and bi in the graph.
Return an edge that can be removed so that the resulting graph is a tree of n nodes. If there are multiple answers, return the answer that occurs last in the input.
Example 1:
Example 2:
Constraints:

Example 1:
Input: edges = [[1,2],[1,3],[2,3]]
Output: [2,3]

Example 2:
Input: edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]
Output: [1,4]

Constraints:
- n == edges.length
- 3 <= n <= 1000
- edges[i].length == 2
- 1 <= ai < bi <= edges.length
- ai != bi
- There are no repeated edges.
- The given graph is connected.`,
    constraints: "n == edges.length, 3 ≤ n ≤ 1000, edges[i].length == 2",
    pattern: "Union Find",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n·α(n))", space: "O(n)" },
    optimalApproach: "Union-Find: process edges in order. First edge that connects already-connected nodes is redundant.",
    elo: 1727,
  },
  {
    id: "lc-695",
    title: "Max Area of Island",
    lcNumber: 695,
    url: "https://leetcode.com/problems/max-area-of-island/",
    slug: "max-area-of-island",
    description: `You are given an m x n binary matrix grid. An island is a group of 1's (representing land) connected 4-directionally (horizontal or vertical.) You may assume all four edges of the grid are surrounded by water.
The area of an island is the number of cells with a value 1 in the island.
Return the maximum area of an island in grid. If there is no island, return 0.
Example 1:
Example 2:
Constraints:

Example 1:
Input: grid = [[0,0,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,1,1,1,0,0,0],[0,1,1,0,1,0,0,0,0,0,0,0,0],[0,1,0,0,1,1,0,0,1,0,1,0,0],[0,1,0,0,1,1,0,0,1,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,0,1,1,1,0,0,0],[0,0,0,0,0,0,0,1,1,0,0,0,0]]
Output: 6
Explanation: The answer is not 11, because the island must be connected 4-directionally.

Example 2:
Input: grid = [[0,0,0,0,0,0,0,0]]
Output: 0

Constraints:
- m == grid.length
- n == grid[i].length
- 1 <= m, n <= 50
- grid[i][j] is either 0 or 1.`,
    constraints: "m == grid.length, n == grid[i].length, 1 ≤ m, n ≤ 50",
    pattern: "DFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "DFS/BFS from each land cell. Track visited, count island area. Return maximum.",
    elo: 1458,
  },
  // === Heap / Priority Queue ===
  {
    id: "lc-703",
    title: "Kth Largest Element in a Stream",
    lcNumber: 703,
    url: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
    slug: "kth-largest-element-in-a-stream",
    description: `You are part of a university admissions office and need to keep track of the kth highest test score from applicants in real-time. This helps to determine cut-off marks for interviews and admissions dynamically as new applicants submit their scores.
You are tasked to implement a class which, for a given integer k, maintains a stream of test scores and continuously returns the kth highest test score after a new score has been submitted. More specifically, we are looking for the kth highest score in the sorted list of all scores.
Implement the KthLargest class:
Example 1:
Example 2:
Constraints:

Example 1:
Input: ["KthLargest", "add", "add", "add", "add", "add"] [[3, [4, 5, 8, 2]], [3], [5], [10], [9], [4]]
Output: [null, 4, 5, 5, 8, 8]
Explanation:
KthLargest kthLargest = new KthLargest(3, [4, 5, 8, 2]); kthLargest.add(3); // return 4 kthLargest.add(5); // return 5 kthLargest.add(10); // return 5 kthLargest.add(9); // return 8 kthLargest.add(4); // return 8

Example 2:
Input: ["KthLargest", "add", "add", "add", "add"] [[4, [7, 7, 7, 7, 8, 3]], [2], [10], [9], [9]]
Output: [null, 7, 7, 7, 8]
Explanation:

Constraints:
- 0 <= nums.length <= 104
- 1 <= k <= nums.length + 1
- -104 <= nums[i] <= 104
- -104 <= val <= 104
- At most 104 calls will be made to add.`,
    constraints: "0 ≤ nums.length ≤ 104, 1 ≤ k ≤ nums.length + 1, -104 ≤ nums[i] ≤ 104",
    pattern: "Heap",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n log k)", space: "O(k)" },
    optimalApproach: "Maintain a min-heap of size k. The top of the heap is always the kth largest.",
    elo: 1349,
  },
  // === Binary Search ===
  {
    id: "lc-704",
    title: "Binary Search",
    lcNumber: 704,
    url: "https://leetcode.com/problems/binary-search/",
    slug: "binary-search",
    description: `Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.
You must write an algorithm with O(log n) runtime complexity.
Example 1:
Example 2:
Constraints:

Example 1:
Input: nums = [-1,0,3,5,9,12], target = 9
Output: 4
Explanation: 9 exists in nums and its index is 4

Example 2:
Input: nums = [-1,0,3,5,9,12], target = 2
Output: -1
Explanation: 2 does not exist in nums so return -1

Constraints:
- 1 <= nums.length <= 104
- -104 < nums[i], target < 104
- All the integers in nums are unique.
- nums is sorted in ascending order.`,
    constraints: "1 ≤ nums.length ≤ 104, -104 < nums[i], target < 104, All the integers in nums are unique.",
    pattern: "Binary Search",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(log n)", space: "O(1)" },
    optimalApproach: "Standard binary search: compare middle element, narrow to left or right half.",
    elo: 1261,
  },
  // === Advanced Graphs ===
  {
    id: "lc-743",
    title: "Network Delay Time",
    lcNumber: 743,
    url: "https://leetcode.com/problems/network-delay-time/",
    slug: "network-delay-time",
    description: `You are given a network of n nodes, labeled from 1 to n. You are also given times, a list of travel times as directed edges times[i] = (ui, vi, wi), where ui is the source node, vi is the target node, and wi is the time it takes for a signal to travel from source to target.
We will send a signal from a given node k. Return the minimum time it takes for all the n nodes to receive the signal. If it is impossible for all the n nodes to receive the signal, return -1.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2
Output: 2

Example 2:
Input: times = [[1,2,1]], n = 2, k = 1
Output: 1

Example 3:
Input: times = [[1,2,1]], n = 2, k = 2
Output: -1

Constraints:
- 1 <= k <= n <= 100
- 1 <= times.length <= 6000
- times[i].length == 3
- 1 <= ui, vi <= n
- ui != vi
- 0 <= wi <= 100
- All the pairs (ui, vi) are unique. (i.e., no multiple edges.)`,
    constraints: "1 ≤ k ≤ n ≤ 100, 1 ≤ times.length ≤ 6000, times[i].length == 3",
    pattern: "BFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(E log V)", space: "O(V+E)" },
    optimalApproach: "Dijkstra's algorithm from source node. Answer is the maximum shortest distance to any node.",
    elo: 1667,
  },
  // === 1-D Dynamic Programming ===
  {
    id: "lc-746",
    title: "Min Cost Climbing Stairs",
    lcNumber: 746,
    url: "https://leetcode.com/problems/min-cost-climbing-stairs/",
    slug: "min-cost-climbing-stairs",
    description: `You are given an integer array cost where cost[i] is the cost of ith step on a staircase. Once you pay the cost, you can either climb one or two steps.
You can either start from the step with index 0, or the step with index 1.
Return the minimum cost to reach the top of the floor.
Example 1:
Example 2:
Constraints:

Example 1:
Input: cost = [10,15,20]
Output: 15
Explanation: You will start at index 1.
- Pay 15 and climb two steps to reach the top.
The total cost is 15.

Example 2:
Input: cost = [1,100,1,1,1,100,1,1,100,1]
Output: 6
Explanation: You will start at index 0.
- Pay 1 and climb two steps to reach index 2.
- Pay 1 and climb two steps to reach index 4.
- Pay 1 and climb two steps to reach index 6.
- Pay 1 and climb one step to reach index 7.
- Pay 1 and climb two steps to reach index 9.
- Pay 1 and climb one step to reach the top.
The total cost is 6.

Constraints:
- 2 <= cost.length <= 1000
- 0 <= cost[i] <= 999`,
    constraints: "2 ≤ cost.length ≤ 1000, 0 ≤ cost[i] ≤ 999",
    pattern: "Dynamic Programming",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "DP where dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2]). Start from step 0 or 1.",
    elo: 1358,
  },
  // === Greedy ===
  {
    id: "lc-763",
    title: "Partition Labels",
    lcNumber: 763,
    url: "https://leetcode.com/problems/partition-labels/",
    slug: "partition-labels",
    description: `You are given a string s. We want to partition the string into as many parts as possible so that each letter appears in at most one part. For example, the string "ababcc" can be partitioned into ["abab", "cc"], but partitions such as ["aba", "bcc"] or ["ab", "ab", "cc"] are invalid.
Note that the partition is done so that after concatenating all the parts in order, the resultant string should be s.
Return a list of integers representing the size of these parts.
Example 1:
Example 2:
Constraints:

Example 1:
Input: s = "ababcbacadefegdehijhklij"
Output: [9,7,8]
Explanation:
The partition is "ababcbaca", "defegde", "hijhklij".
This is a partition so that each letter appears in at most one part.
A partition like "ababcbacadefegde", "hijhklij" is incorrect, because it splits s into less parts.

Example 2:
Input: s = "eccbbbbdec"
Output: [10]

Constraints:
- 1 <= s.length <= 500
- s consists of lowercase English letters.`,
    constraints: "1 ≤ s.length ≤ 500, s consists of lowercase English letters.",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Greedy: track last occurrence of each character. Extend partition end to cover all characters in current part.",
    elo: 1443,
  },
  // === Advanced Graphs ===
  {
    id: "lc-778",
    title: "Swim in Rising Water",
    lcNumber: 778,
    url: "https://leetcode.com/problems/swim-in-rising-water/",
    slug: "swim-in-rising-water",
    description: `You are given an n x n integer matrix grid where each value grid[i][j] represents the elevation at that point (i, j).
It starts raining, and water gradually rises over time. At time t, the water level is t, meaning any cell with elevation less than equal to t is submerged or reachable.
You can swim from a square to another 4-directionally adjacent square if and only if the elevation of both squares individually are at most t. You can swim infinite distances in zero time. Of course, you must stay within the boundaries of the grid during your swim.
Return the minimum time until you can reach the bottom right square (n - 1, n - 1) if you start at the top left square (0, 0).
Example 1:
Example 2:
Constraints:

Example 1:
Input: grid = [[0,2],[1,3]]
Output: 3
Explanation:
At time 0, you are in grid location (0, 0).
You cannot go anywhere else because 4-directionally adjacent neighbors have a higher elevation than t = 0.
You cannot reach point (1, 1) until time 3.
When the depth of water is 3, we can swim anywhere inside the grid.

Example 2:
Input: grid = [[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[11,17,18,19,20],[10,9,8,7,6]]
Output: 16
Explanation: The final route is shown.
We need to wait until time 16 so that (0, 0) and (4, 4) are connected.

Constraints:
- n == grid.length
- n == grid[i].length
- 1 <= n <= 50
- 0 <= grid[i][j] < n^2
- Each value grid[i][j] is unique.`,
    constraints: "n == grid.length, n == grid[i].length, 1 ≤ n ≤ 50",
    pattern: "Binary Search",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n² log n)", space: "O(n²)" },
    optimalApproach: "Binary search on water level + BFS/DFS to check connectivity from (0,0) to (n-1,n-1).",
    elo: 2097,
  },
  {
    id: "lc-787",
    title: "Cheapest Flights Within K Stops",
    lcNumber: 787,
    url: "https://leetcode.com/problems/cheapest-flights-within-k-stops/",
    slug: "cheapest-flights-within-k-stops",
    description: `There are n cities connected by some number of flights. You are given an array flights where flights[i] = [fromi, toi, pricei] indicates that there is a flight from city fromi to city toi with cost pricei.
You are also given three integers src, dst, and k, return the cheapest price from src to dst with at most k stops. If there is no such route, return -1.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1
Output: 700
Explanation:
The graph is shown above.
The optimal path with at most 1 stop from city 0 to 3 is marked in red and has cost 100 + 600 = 700.
Note that the path through cities [0,1,2,3] is cheaper but is invalid because it uses 2 stops.

Example 2:
Input: n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 1
Output: 200
Explanation:
The graph is shown above.
The optimal path with at most 1 stop from city 0 to 2 is marked in red and has cost 100 + 100 = 200.

Example 3:
Input: n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 0
Output: 500
Explanation:
The graph is shown above.
The optimal path with no stops from city 0 to 2 is marked in red and has cost 500.

Constraints:
- 1 <= n <= 100
- 0 <= flights.length <= (n * (n - 1) / 2)
- flights[i].length == 3
- 0 <= fromi, toi < n
- fromi != toi
- 1 <= pricei <= 104
- There will not be any multiple flights between two cities.
- 0 <= src, dst, k < n
- src != dst`,
    constraints: "1 ≤ n ≤ 100, 0 ≤ flights.length ≤ (n * (n - 1) / 2), flights[i].length == 3",
    pattern: "Dynamic Programming",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(k·E)", space: "O(V)" },
    optimalApproach: "BFS/Bellman-Ford limited to k+1 iterations. Track minimum cost to reach each node.",
    elo: 1786,
  },
  // === Greedy ===
  {
    id: "lc-846",
    title: "Hand of Straights",
    lcNumber: 846,
    url: "https://leetcode.com/problems/hand-of-straights/",
    slug: "hand-of-straights",
    description: `Alice has some number of cards and she wants to rearrange the cards into groups so that each group is of size groupSize, and consists of groupSize consecutive cards.
Given an integer array hand where hand[i] is the value written on the ith card and an integer groupSize, return true if she can rearrange the cards, or false otherwise.
Example 1:
Example 2:
Constraints:
Note: This question is the same as 1296: https://leetcode.com/problems/divide-array-in-sets-of-k-consecutive-numbers/

Example 1:
Input: hand = [1,2,3,6,2,3,4,7,8], groupSize = 3
Output: true
Explanation: Alice's hand can be rearranged as [1,2,3],[2,3,4],[6,7,8]

Example 2:
Input: hand = [1,2,3,4,5], groupSize = 4
Output: false
Explanation: Alice's hand can not be rearranged into groups of 4.

Constraints:
- 1 <= hand.length <= 104
- 0 <= hand[i] <= 109
- 1 <= groupSize <= hand.length`,
    constraints: "1 ≤ hand.length ≤ 104, 0 ≤ hand[i] ≤ 109, 1 ≤ groupSize ≤ hand.length",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log n)", space: "O(n)" },
    optimalApproach: "Sort cards, use a frequency map. Greedily form groups of W consecutive cards starting from smallest.",
    elo: 1565,
  },
  // === Stack ===
  {
    id: "lc-853",
    title: "Car Fleet",
    lcNumber: 853,
    url: "https://leetcode.com/problems/car-fleet/",
    slug: "car-fleet",
    description: `There are n cars at given miles away from the starting mile 0, traveling to reach the mile target.
You are given two integer arrays position and speed, both of length n, where position[i] is the starting mile of the ith car and speed[i] is the speed of the ith car in miles per hour.
A car cannot pass another car, but it can catch up and then travel next to it at the speed of the slower car.
A car fleet is a car or cars driving next to each other. The speed of the car fleet is the minimum speed of any car in the fleet.
If a car catches up to a car fleet at the mile target, it will still be considered as part of the car fleet.
Return the number of car fleets that will arrive at the destination.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]
Output: 3
Explanation:

Example 2:
Input: target = 10, position = [3], speed = [3]
Output: 1
Explanation:

Example 3:
Input: target = 100, position = [0,2,4], speed = [4,2,1]
Output: 1
Explanation:

Constraints:
- n == position.length == speed.length
- 1 <= n <= 105
- 0 < target <= 106
- 0 <= position[i] < target
- All the values of position are unique.
- 0 < speed[i] <= 106`,
    constraints: "n == position.length == speed.length, 1 ≤ n ≤ 105, 0 < target ≤ 106",
    pattern: "Monotonic Stack",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log n)", space: "O(n)" },
    optimalApproach: "Sort cars by position descending. Track fleet arrival time at target. New fleet if car arrives later.",
    elo: 1678,
  },
  // === Heap / Priority Queue ===
  {
    id: "lc-973",
    title: "K Closest Points to Origin",
    lcNumber: 973,
    url: "https://leetcode.com/problems/k-closest-points-to-origin/",
    slug: "k-closest-points-to-origin",
    description: `Given an array of points where points[i] = [xi, yi] represents a point on the X-Y plane and an integer k, return the k closest points to the origin (0, 0).
The distance between two points on the X-Y plane is the Euclidean distance (i.e., √(x1 - x2)2 + (y1 - y2)2).
You may return the answer in any order. The answer is guaranteed to be unique (except for the order that it is in).
Example 1:
Example 2:
Constraints:

Example 1:
Input: points = [[1,3],[-2,2]], k = 1
Output: [[-2,2]]
Explanation:
The distance between (1, 3) and the origin is sqrt(10).
The distance between (-2, 2) and the origin is sqrt(8).
Since sqrt(8) < sqrt(10), (-2, 2) is closer to the origin.
We only want the closest k = 1 points from the origin, so the answer is just [[-2,2]].

Example 2:
Input: points = [[3,3],[5,-1],[-2,4]], k = 2
Output: [[3,3],[-2,4]]
Explanation: The answer [[-2,4],[3,3]] would also be accepted.

Constraints:
- 1 <= k <= points.length <= 104
- -104 <= xi, yi <= 104`,
    constraints: "1 ≤ k ≤ points.length ≤ 104, -104 ≤ xi, yi ≤ 104",
    pattern: "Heap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n log k)", space: "O(k)" },
    optimalApproach: "Use a max-heap of size k, or quickselect. Compare by Euclidean distance squared.",
    elo: 1214,
  },
  // === Binary Search ===
  {
    id: "lc-981",
    title: "Time Based Key-Value Store",
    lcNumber: 981,
    url: "https://leetcode.com/problems/time-based-key-value-store/",
    slug: "time-based-key-value-store",
    description: `Design a time-based key-value data structure that can store multiple values for the same key at different time stamps and retrieve the key's value at a certain timestamp.
Implement the TimeMap class:
Example 1:
Constraints:

Example 1:
Input
["TimeMap", "set", "get", "get", "set", "get", "get"]
[[], ["foo", "bar", 1], ["foo", 1], ["foo", 3], ["foo", "bar2", 4], ["foo", 4], ["foo", 5]]
Output
[null, null, "bar", "bar", null, "bar2", "bar2"]

Explanation
TimeMap timeMap = new TimeMap();
timeMap.set("foo", "bar", 1);  // store the key "foo" and value "bar" along with timestamp = 1.
timeMap.get("foo", 1);         // return "bar"
timeMap.get("foo", 3);         // return "bar", since there is no value corresponding to foo at timestamp 3 and timestamp 2, then the only value is at timestamp 1 is "bar".
timeMap.set("foo", "bar2", 4); // store the key "foo" and value "bar2" along with timestamp = 4.
timeMap.get("foo", 4);         // return "bar2"
timeMap.get("foo", 5);         // return "bar2"

Constraints:
- 1 <= key.length, value.length <= 100
- key and value consist of lowercase English letters and digits.
- 1 <= timestamp <= 107
- All the timestamps timestamp of set are strictly increasing.
- At most 2 * 105 calls will be made to set and get.`,
    constraints: "1 ≤ key.length, value.length ≤ 100, key and value consist of lowercase English letters and digits., 1 ≤ timestamp ≤ 107",
    pattern: "Binary Search",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(log n)", space: "O(n)" },
    optimalApproach: "Use a hashmap where each key maps to a sorted list of (timestamp, value) pairs. Binary search on get.",
    elo: 1575,
  },
  // === Heap / Priority Queue ===
  {
    id: "lc-1046",
    title: "Last Stone Weight",
    lcNumber: 1046,
    url: "https://leetcode.com/problems/last-stone-weight/",
    slug: "last-stone-weight",
    description: `You are given an array of integers stones where stones[i] is the weight of the ith stone.
We are playing a game with the stones. On each turn, we choose the heaviest two stones and smash them together. Suppose the heaviest two stones have weights x and y with x <= y. The result of this smash is:
At the end of the game, there is at most one stone left.
Return the weight of the last remaining stone. If there are no stones left, return 0.
Example 1:
Example 2:
Constraints:

Example 1:
Input: stones = [2,7,4,1,8,1]
Output: 1
Explanation: 
We combine 7 and 8 to get 1 so the array converts to [2,4,1,1,1] then,
we combine 2 and 4 to get 2 so the array converts to [2,1,1,1] then,
we combine 2 and 1 to get 1 so the array converts to [1,1,1] then,
we combine 1 and 1 to get 0 so the array converts to [1] then that's the value of the last stone.

Example 2:
Input: stones = [1]
Output: 1

Constraints:
- 1 <= stones.length <= 30
- 1 <= stones[i] <= 1000`,
    constraints: "1 ≤ stones.length ≤ 30, 1 ≤ stones[i] ≤ 1000",
    pattern: "Heap",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n log n)", space: "O(n)" },
    optimalApproach: "Use a max-heap. Pop two largest, push their difference if non-zero. Return last stone or 0.",
    elo: 1173,
  },
  // === Trees ===
  {
    id: "lc-1448",
    title: "Count Good Nodes in Binary Tree",
    lcNumber: 1448,
    url: "https://leetcode.com/problems/count-good-nodes-in-binary-tree/",
    slug: "count-good-nodes-in-binary-tree",
    description: `Given a binary tree root, a node X in the tree is named good if in the path from root to X there are no nodes with a value greater than X.
Return the number of good nodes in the binary tree.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: root = [3,1,4,3,null,1,5]
Output: 4
Explanation: Nodes in blue are good.
Root Node (3) is always a good node.
Node 4 -> (3,4) is the maximum value in the path starting from the root.
Node 5 -> (3,4,5) is the maximum value in the path
Node 3 -> (3,1,3) is the maximum value in the path.

Example 2:
Input: root = [3,3,null,4,2]
Output: 3
Explanation: Node 2 -> (3, 3, 2) is not good, because "3" is higher than it.

Example 3:
Input: root = [1]
Output: 1
Explanation: Root is considered as good.

Constraints:
- The number of nodes in the binary tree is in the range [1, 10^5].
- Each node's value is between [-10^4, 10^4].`,
    constraints: "The number of nodes in the binary tree is in the range [1, 10^5]., Each node's value is between [-10^4, 10^4].",
    pattern: "DFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(h)" },
    optimalApproach: "DFS tracking the max value on the path from root. A node is good if its value >= path max.",
    elo: 1360,
  },
  // === Advanced Graphs ===
  {
    id: "lc-1584",
    title: "Min Cost to Connect All Points",
    lcNumber: 1584,
    url: "https://leetcode.com/problems/min-cost-to-connect-all-points/",
    slug: "min-cost-to-connect-all-points",
    description: `You are given an array points representing integer coordinates of some points on a 2D-plane, where points[i] = [xi, yi].
The cost of connecting two points [xi, yi] and [xj, yj] is the manhattan distance between them: |xi - xj| + |yi - yj|, where |val| denotes the absolute value of val.
Return the minimum cost to make all points connected. All points are connected if there is exactly one simple path between any two points.
Example 1:
Example 2:
Constraints:

Example 1:
Input: points = [[0,0],[2,2],[3,10],[5,2],[7,0]]
Output: 20
Explanation: 

We can connect the points as shown above to get the minimum cost of 20.
Notice that there is a unique path between every pair of points.

Example 2:
Input: points = [[3,12],[-2,5],[-4,1]]
Output: 18

Constraints:
- 1 <= points.length <= 1000
- -106 <= xi, yi <= 106
- All pairs (xi, yi) are distinct.`,
    constraints: "1 ≤ points.length ≤ 1000, -106 ≤ xi, yi ≤ 106, All pairs (xi, yi) are distinct.",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n² log n)", space: "O(n²)" },
    optimalApproach: "Prim's or Kruskal's MST. Edge weight = Manhattan distance between points.",
    elo: 1858,
  },
  // === Intervals ===
  {
    id: "lc-1851",
    title: "Minimum Interval to Include Each Query",
    lcNumber: 1851,
    url: "https://leetcode.com/problems/minimum-interval-to-include-each-query/",
    slug: "minimum-interval-to-include-each-query",
    description: `You are given a 2D integer array intervals, where intervals[i] = [lefti, righti] describes the ith interval starting at lefti and ending at righti (inclusive). The size of an interval is defined as the number of integers it contains, or more formally righti - lefti + 1.
You are also given an integer array queries. The answer to the jth query is the size of the smallest interval i such that lefti <= queries[j] <= righti. If no such interval exists, the answer is -1.
Return an array containing the answers to the queries.
Example 1:
Example 2:
Constraints:

Example 1:
Input: intervals = [[1,4],[2,4],[3,6],[4,4]], queries = [2,3,4,5]
Output: [3,3,1,4]
Explanation: The queries are processed as follows:
- Query = 2: The interval [2,4] is the smallest interval containing 2. The answer is 4 - 2 + 1 = 3.
- Query = 3: The interval [2,4] is the smallest interval containing 3. The answer is 4 - 2 + 1 = 3.
- Query = 4: The interval [4,4] is the smallest interval containing 4. The answer is 4 - 4 + 1 = 1.
- Query = 5: The interval [3,6] is the smallest interval containing 5. The answer is 6 - 3 + 1 = 4.

Example 2:
Input: intervals = [[2,3],[2,5],[1,8],[20,25]], queries = [2,19,5,22]
Output: [2,-1,4,6]
Explanation: The queries are processed as follows:
- Query = 2: The interval [2,3] is the smallest interval containing 2. The answer is 3 - 2 + 1 = 2.
- Query = 19: None of the intervals contain 19. The answer is -1.
- Query = 5: The interval [2,5] is the smallest interval containing 5. The answer is 5 - 2 + 1 = 4.
- Query = 22: The interval [20,25] is the smallest interval containing 22. The answer is 25 - 20 + 1 = 6.

Constraints:
- 1 <= intervals.length <= 105
- 1 <= queries.length <= 105
- intervals[i].length == 2
- 1 <= lefti <= righti <= 107
- 1 <= queries[j] <= 107`,
    constraints: "1 ≤ intervals.length ≤ 105, 1 ≤ queries.length ≤ 105, intervals[i].length == 2",
    pattern: "Interval",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(n log n)", space: "O(n)" },
    optimalApproach: "Sort intervals by size, sweep line with events. Use a priority queue to track active intervals.",
    elo: 2286,
  },
  // === Greedy ===
  {
    id: "lc-1899",
    title: "Merge Triplets to Form Target Triplet",
    lcNumber: 1899,
    url: "https://leetcode.com/problems/merge-triplets-to-form-target-triplet/",
    slug: "merge-triplets-to-form-target-triplet",
    description: `A triplet is an array of three integers. You are given a 2D integer array triplets, where triplets[i] = [ai, bi, ci] describes the ith triplet. You are also given an integer array target = [x, y, z] that describes the triplet you want to obtain.
To obtain target, you may apply the following operation on triplets any number of times (possibly zero):
Return true if it is possible to obtain the target triplet [x, y, z] as an element of triplets, or false otherwise.
Example 1:
Example 2:
Example 3:
Constraints:

Example 1:
Input: triplets = [[2,5,3],[1,8,4],[1,7,5]], target = [2,7,5]
Output: true
Explanation: Perform the following operations:
- Choose the first and last triplets [[2,5,3],[1,8,4],[1,7,5]]. Update the last triplet to be [max(2,1), max(5,7), max(3,5)] = [2,7,5]. triplets = [[2,5,3],[1,8,4],[2,7,5]]
The target triplet [2,7,5] is now an element of triplets.

Example 2:
Input: triplets = [[3,4,5],[4,5,6]], target = [3,2,5]
Output: false
Explanation: It is impossible to have [3,2,5] as an element because there is no 2 in any of the triplets.

Example 3:
Input: triplets = [[2,5,3],[2,3,4],[1,2,5],[5,2,3]], target = [5,5,5]
Output: true
Explanation: Perform the following operations:
- Choose the first and third triplets [[2,5,3],[2,3,4],[1,2,5],[5,2,3]]. Update the third triplet to be [max(2,1), max(5,2), max(3,5)] = [2,5,5]. triplets = [[2,5,3],[2,3,4],[2,5,5],[5,2,3]].
- Choose the third and fourth triplets [[2,5,3],[2,3,4],[2,5,5],[5,2,3]]. Update the fourth triplet to be [max(2,5), max(5,2), max(5,3)] = [5,5,5]. triplets = [[2,5,3],[2,3,4],[2,5,5],[5,5,5]].
The target triplet [5,5,5] is now an element of triplets.

Constraints:
- 1 <= triplets.length <= 105
- triplets[i].length == target.length == 3
- 1 <= ai, bi, ci, x, y, z <= 1000`,
    constraints: "1 ≤ triplets.length ≤ 105, triplets[i].length == target.length == 3, 1 ≤ ai, bi, ci, x, y, z ≤ 1000",
    pattern: "Greedy",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "For each triple dimension, check if at least one triplet can contribute that dimension to target.",
    elo: 1636,
  },
  // === Math & Geometry ===
  {
    id: "lc-2013",
    title: "Detect Squares",
    lcNumber: 2013,
    url: "https://leetcode.com/problems/detect-squares/",
    slug: "detect-squares",
    description: `You are given a stream of points on the X-Y plane. Design an algorithm that:
An axis-aligned square is a square whose edges are all the same length and are either parallel or perpendicular to the x-axis and y-axis.
Implement the DetectSquares class:
Example 1:
Constraints:

Example 1:
Input
["DetectSquares", "add", "add", "add", "count", "count", "add", "count"]
[[], [[3, 10]], [[11, 2]], [[3, 2]], [[11, 10]], [[14, 8]], [[11, 2]], [[11, 10]]]
Output
[null, null, null, null, 1, 0, null, 2]

Explanation
DetectSquares detectSquares = new DetectSquares();
detectSquares.add([3, 10]);
detectSquares.add([11, 2]);
detectSquares.add([3, 2]);
detectSquares.count([11, 10]); // return 1. You can choose:
                               //   - The first, second, and third points
detectSquares.count([14, 8]);  // return 0. The query point cannot form a square with any points in the data structure.
detectSquares.add([11, 2]);    // Adding duplicate points is allowed.
detectSquares.count([11, 10]); // return 2. You can choose:
                               //   - The first, second, and third points
                               //   - The first, third, and fourth points

Constraints:
- point.length == 2
- 0 <= x, y <= 1000
- At most 3000 calls in total will be made to add and count.`,
    constraints: "point.length == 2, 0 ≤ x, y ≤ 1000, At most 3000 calls in total will be made to add and count.",
    pattern: "Hashmap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n²)", space: "O(n)" },
    optimalApproach: "Use a hashmap of (x,y) pairs. For each pair, check if the other two corners of a square exist.",
    elo: 1841,
  },
  // === Premium Problems (NeetCode 150) ===
  {
    id: "lc-252",
    title: "Meeting Rooms",
    lcNumber: 252,
    url: "https://leetcode.com/problems/meeting-rooms/",
    slug: "meeting-rooms",
    description: `Given an array of meeting time intervals where intervals[i] = [starti, endi], determine if a person could attend all meetings.

Example 1:
Input: intervals = [[0,30],[5,10],[15,20]]
Output: false

Example 2:
Input: intervals = [[7,10],[2,4]]
Output: true

Constraints:
- 0 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= starti < endi <= 10^6`,
    constraints: "0 ≤ intervals.length ≤ 10⁴",
    pattern: "Interval",
    tier: 1,
    difficulty: "Easy",
    optimalComplexity: { time: "O(n log n)", space: "O(1)" },
    optimalApproach: "Sort by start time. Check if any meeting starts before the previous one ends.",
    elo: 1356,
  },
  {
    id: "lc-261",
    title: "Graph Valid Tree",
    lcNumber: 261,
    url: "https://leetcode.com/problems/graph-valid-tree/",
    slug: "graph-valid-tree",
    description: `You have a graph of n nodes labeled from 0 to n - 1. You are given an integer n and a list of edges where edges[i] = [ai, bi] indicates that there is an undirected edge between nodes ai and bi in the graph.

Return true if the edges of the given graph make up a valid tree, and false otherwise.

Example 1:
Input: n = 5, edges = [[0,1],[0,2],[0,3],[1,4]]
Output: true

Example 2:
Input: n = 5, edges = [[0,1],[1,2],[2,3],[1,3],[1,4]]
Output: false

Constraints:
- 1 <= n <= 2000
- 0 <= edges.length <= 5000
- edges[i].length == 2
- 0 <= ai, bi < n
- ai != bi
- There are no self-loops or repeated edges.`,
    constraints: "1 ≤ n ≤ 2000, 0 ≤ edges.length ≤ 5000",
    pattern: "Union Find",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n·α(n))", space: "O(n)" },
    optimalApproach: "Union-Find: connect nodes, check for cycles. Valid tree has exactly n-1 edges and is connected.",
    elo: 1666,
  },
  {
    id: "lc-269",
    title: "Alien Dictionary",
    lcNumber: 269,
    url: "https://leetcode.com/problems/alien-dictionary/",
    slug: "alien-dictionary",
    description: `There is a new alien language that uses the English alphabet. However, the order of the letters is unknown to you.

You are given a list of strings words from the alien language's dictionary, where the strings in words are sorted lexicographically by the rules of this new language.

Derive the order of letters in this language, and return it. If the given input is invalid, return "". If there are multiple valid solutions, return any of them.

Example 1:
Input: words = ["wrt","wrf","er","ett","rftt"]
Output: "wertf"

Example 2:
Input: words = ["z","x"]
Output: "zx"

Example 3:
Input: words = ["z","x","z"]
Output: ""
Explanation: The order is invalid, so return "".

Constraints:
- 1 <= words.length <= 100
- 1 <= words[i].length <= 100
- words[i] consists of only lowercase English letters.`,
    constraints: "1 ≤ words.length ≤ 100, 1 ≤ words[i].length ≤ 100",
    pattern: "Topological Sort",
    tier: 3,
    difficulty: "Hard",
    optimalComplexity: { time: "O(C)", space: "O(C)" },
    optimalApproach: "Build a graph of character ordering from adjacent word pairs. Topological sort gives the alphabet.",
    elo: 2056,
  },
  {
    id: "lc-271",
    title: "Encode and Decode Strings",
    lcNumber: 271,
    url: "https://leetcode.com/problems/encode-and-decode-strings/",
    slug: "encode-and-decode-strings",
    description: `Design an algorithm to encode a list of strings to a single string. The encoded string is then decoded back to the original list of strings.

Implement encode and decode methods.

Example 1:
Input: ["lint","code","love","you"]
Output: ["lint","code","love","you"]
Explanation: One possible encode method is: "4#lint4#code4#love3#you"

Example 2:
Input: ["we","say",":","yes"]
Output: ["we","say",":","yes"]

Constraints:
- 0 <= strs.length <= 200
- 0 <= strs[i].length <= 200
- strs[i] contains any possible characters out of 256 valid ASCII characters.`,
    constraints: "0 ≤ strs.length ≤ 200, 0 ≤ strs[i].length ≤ 200",
    pattern: "Hashmap",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n)", space: "O(1)" },
    optimalApproach: "Encode: prefix each string with its length and a delimiter. Decode: read length, extract string.",
    elo: 1676,
  },
  {
    id: "lc-286",
    title: "Walls and Gates",
    lcNumber: 286,
    url: "https://leetcode.com/problems/walls-and-gates/",
    slug: "walls-and-gates",
    description: `You are given an m x n grid rooms initialized with these three possible values:

- -1: A wall or an obstacle.
- 0: A gate.
- INF (2147483647): An empty room.

Fill each empty room with the distance to its nearest gate. If it is impossible to reach a gate, leave it as INF.

Example 1:
Input: rooms = [[2147483647,-1,0,2147483647],[2147483647,2147483647,2147483647,-1],[2147483647,-1,2147483647,-1],[0,-1,2147483647,2147483647]]
Output: [[3,-1,0,1],[2,2,1,-1],[1,-1,2,-1],[0,-1,3,4]]

Example 2:
Input: rooms = [[-1]]
Output: [[-1]]

Constraints:
- m == rooms.length
- n == rooms[i].length
- 1 <= m, n <= 250
- rooms[i][j] is -1, 0, or 2^31 - 1.`,
    constraints: "1 ≤ m, n ≤ 250",
    pattern: "BFS",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(m·n)", space: "O(m·n)" },
    optimalApproach: "Multi-source BFS from all gates simultaneously. Each empty room gets distance from nearest gate.",
    elo: 1501,
  },
  {
    id: "lc-323",
    title: "Number of Connected Components in an Undirected Graph",
    lcNumber: 323,
    url: "https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/",
    slug: "number-of-connected-components-in-an-undirected-graph",
    description: `You have a graph of n nodes. You are given an integer n and an array edges where edges[i] = [ai, bi] indicates that there is an edge between ai and bi in the graph.

Return the number of connected components in the graph.

Example 1:
Input: n = 5, edges = [[0,1],[1,2],[3,4]]
Output: 2

Example 2:
Input: n = 5, edges = [[0,1],[1,2],[2,3],[3,4]]
Output: 1

Constraints:
- 1 <= n <= 2000
- 1 <= edges.length <= 5000
- edges[i].length == 2
- 0 <= ai <= bi < n
- There are no repeated edges.`,
    constraints: "1 ≤ n ≤ 2000, 1 ≤ edges.length ≤ 5000",
    pattern: "Union Find",
    tier: 2,
    difficulty: "Medium",
    optimalComplexity: { time: "O(n·α(n))", space: "O(n)" },
    optimalApproach: "Union-Find: union each edge, count remaining components (n - number of successful unions).",
    elo: 1530,
  },

];

// Attach starterCode to each problem from the separate starter code map
export const problems: Problem[] = rawProblems.map(p => ({
  ...p,
  starterCode: starterCodes[p.id],
}));

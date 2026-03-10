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
  },
];

// Attach starterCode to each problem from the separate starter code map
export const problems: Problem[] = rawProblems.map(p => ({
  ...p,
  starterCode: starterCodes[p.id],
}));

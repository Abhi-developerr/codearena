
export const LANGUAGES = [
  {
    label: "Java",
    value: "JAVA",
    editorLanguage: "java",
    defaultCode: `class Solution {
    // Implement your solution here
}`,
  },
  {
    label: "Python",
    value: "PYTHON",
    editorLanguage: "python",
    defaultCode: `class Solution:
    # Implement your solution here
    pass`,
  },
  {
    label: "C++",
    value: "CPP",
    editorLanguage: "cpp",
    defaultCode: `class Solution {
public:
    // Implement your solution here
};`,
  },
];

export function getLanguageConfig(value) {
  return LANGUAGES.find((language) => language.value === value)
    ?? LANGUAGES[0];
}

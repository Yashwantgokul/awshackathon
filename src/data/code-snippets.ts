import type { EditorLanguage } from '@/types/editor';
import type { RunnerLanguage } from '@/types/code-runner';

/** A `|` marks where the cursor lands after inserting. */
export type CodeSnippetTemplate = { label: string; text: string };

export const webSnippets: Record<'index.html' | 'style.css' | 'script.js', CodeSnippetTemplate[]> = {
  'index.html': [
    { label: 'Heading', text: '<h1>|</h1>' },
    { label: 'Paragraph', text: '<p>|</p>' },
    { label: 'Image', text: '<img src="|" alt="Describe the picture">' },
    { label: 'Link', text: '<a href="https://|">Link text</a>' },
    { label: 'Button', text: '<button id="my-button">|</button>' },
    { label: 'List', text: '<ul>\n  <li>|</li>\n  <li></li>\n  <li></li>\n</ul>' },
  ],
  'style.css': [
    { label: 'Colours', text: 'color: |;\nbackground-color: ;' },
    { label: 'Spacing', text: 'padding: 16px;\nmargin: |;' },
    { label: 'Rounded', text: 'border-radius: 16px;|' },
    { label: 'Flex row', text: 'display: flex;\ngap: 12px;\nalign-items: center;|' },
  ],
  'script.js': [
    { label: 'Find element', text: "const element = document.querySelector('|');" },
    { label: 'On click', text: "button.addEventListener('click', () => {\n  |\n});" },
    { label: 'Log', text: 'console.log(|);' },
  ],
};

export interface IdeLanguage extends RunnerLanguage {
  editor: EditorLanguage;
  extension: string;
  /** What the unchanged starter program prints. */
  sample: string;
  snippets: CodeSnippetTemplate[];
}

export const ideLanguages: IdeLanguage[] = [
  {
    id: 'python',
    name: 'Python',
    editor: 'python',
    extension: 'py',
    template: 'name = "EduCloud"\nprint(f"Hello, {name}!")\n',
    sample: 'Hello, EduCloud!\n',
    snippets: [
      { label: 'Read input', text: 'value = input()|' },
      { label: 'For loop', text: 'for i in range(5):\n    print(i)|' },
      { label: 'Function', text: 'def greet(name):\n    return f"Hello, {name}"|' },
    ],
  },
  {
    id: 'c',
    name: 'C',
    editor: 'c',
    extension: 'c',
    template: '#include <stdio.h>\n\nint main(void) {\n  printf("Hello, EduCloud!\\n");\n  return 0;\n}\n',
    sample: 'Hello, EduCloud!\n',
    snippets: [
      { label: 'Read input', text: 'int value;\nscanf("%d", &value);|' },
      { label: 'For loop', text: 'for (int i = 0; i < 5; i++) {\n  printf("%d\\n", i);|\n}' },
    ],
  },
  {
    id: 'cpp',
    name: 'C++',
    editor: 'cpp',
    extension: 'cpp',
    template: '#include <iostream>\n\nint main() {\n  std::cout << "Hello, EduCloud!" << std::endl;\n  return 0;\n}\n',
    sample: 'Hello, EduCloud!\n',
    snippets: [
      { label: 'Read input', text: 'int value;\nstd::cin >> value;|' },
      { label: 'For loop', text: 'for (int i = 0; i < 5; i++) {\n  std::cout << i << "\\n";|\n}' },
    ],
  },
  {
    id: 'java',
    name: 'Java',
    editor: 'java',
    extension: 'java',
    template: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, EduCloud!");\n    }\n}\n',
    sample: 'Hello, EduCloud!\n',
    snippets: [
      { label: 'Print', text: 'System.out.println(|);' },
      { label: 'For loop', text: 'for (int i = 0; i < 5; i++) {\n    System.out.println(i);|\n}' },
    ],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    editor: 'javascript',
    extension: 'js',
    template: 'const name = "EduCloud";\nconsole.log(`Hello, ${name}!`);\n',
    sample: 'Hello, EduCloud!\n',
    snippets: [
      { label: 'Read input', text: 'const value = readLine();|' },
      { label: 'For loop', text: 'for (let i = 0; i < 5; i++) {\n  console.log(i);|\n}' },
      { label: 'Function', text: 'function greet(name) {\n  return `Hello, ${name}`;|\n}' },
    ],
  },
];

export const findIdeLanguage = (id: string) => ideLanguages.find((l) => l.id === id) ?? ideLanguages[0];

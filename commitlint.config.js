// Conventional Commits, as described in CONTRIBUTING.md.
// Checked locally by the Husky commit-msg hook and on pull requests in CI.
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Known scopes; a new one only warns so it never blocks work.
    'scope-enum': [
      1,
      'always',
      [
        'dashboard',
        'pay',
        'api-client',
        'ui',
        'wallet',
        'utils',
        'e2e',
        'ci',
        'deps',
        'readme',
        'contributing',
        'backlog',
        'issues',
        'eslint',
        'github',
        'release',
      ],
    ],
    // Allow long URLs and generated text in bodies and footers.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};

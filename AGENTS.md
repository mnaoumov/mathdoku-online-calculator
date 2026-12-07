# AGENTS.md

## Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/mathdoku-online-calculator/issues/new/choose), not as blank issues.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/mathdoku-online-calculator/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the version you used and your operating system.

## Dependency check

`npm run check:dependencies` (from `@mnaoumov/typescript-dev-toolkit`) fails on any `npm audit` advisory and on any warning a clean `npm ci` prints. It runs first in `npm run check` and in CI.

- Clear an advisory with `npm update <pkg>`, or an `overrides` entry when the parent's range excludes the fix (the `katex` override is one). Only an advisory with no patched release goes in `dependency-check-exceptions.json`, with a reason and an expiry.
- Decide every install script in `allowScripts` with `npm install-scripts approve|deny <pkg>`. `dprint` and `esbuild` are denied: both run from their prebuilt platform packages.

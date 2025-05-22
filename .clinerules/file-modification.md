# File Modification Guidelines

When making targeted changes to existing files, always prefer `replace_in_file` over `write_to_file` to avoid unintended formatting changes.

1.  **Precision with `replace_in_file`:** Ensure `SEARCH` blocks precisely match the current file content, including any existing formatting (indentation, line breaks, quotes, trailing commas).
2.  **Reference Current State:** If a `write_to_file` operation has just occurred, re-read the file immediately before subsequent `replace_in_file` operations to ensure the `SEARCH` block is based on the file's _actual_ current state, including any auto-formatting applied by the user's editor.

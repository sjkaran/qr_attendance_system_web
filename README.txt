Copy ONLY these into your GitHub repo (your templates/ and static/ folders stay untouched):
  app.py                              -> replaces the existing app.py in the repo root
  .github/workflows/keep-alive.yml    -> new file (optional keep-awake ping, see the chat for caveats)
Then on Render: Manual Deploy -> Deploy latest commit (no need to clear the build cache).
If you changed app.py yourself (for example the Content-Security-Policy for your new fonts), tell Claude
and the startup fix will be merged into your version instead of replacing it.

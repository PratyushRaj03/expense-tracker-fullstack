# Release checksums

| Release | Archive | SHA256 |
| --- | --- | --- |
| v2.1.0 | `expense-tracker-fullstack-v2.1.0.zip` | `52f35aaea19070259c3d0111f028e5480bc294d1d0709e68983796ca0ac7cf6a` |
| v2.0.1 | `expense-tracker-fullstack-v2.0.1.zip` | `e3fae8bd13dbc5626084cac6c9cb8d92d8cef2e144b0bb752732194346c91c0d` |
| v2.0.0 | `expense-tracker-fullstack-v2.0.0.zip` | `2f7370552ab4d2abc3636accaa5064096b00561ab694086eebc2e96c2b2d4f71` |
| v1.0.0 | `expense-tracker-fullstack-source-v1.0.0.zip` | `c5fe42956b4cce2a500da06e6cd82186ceb6921c8c7b4adb063438dbbcaf7e98` |

## Reproduce the v2.1.0 archive

Run this from the repository root with Git 2.55.0. Use the tagged tree, a fixed
UTC timestamp and stored entries to avoid variations from commit metadata,
checkout line endings and compression libraries. The checksum manifest stays
outside the ZIP. The package includes test source, not generated test output.
Both Firebase modules contain placeholders.

```bash
git -c core.autocrlf=false archive --format=zip -0 --mtime=2026-12-29T00:00:00Z --prefix=expense-tracker-fullstack-v2.1.0/ --output=expense-tracker-fullstack-v2.1.0.zip 'v2.1.0^{tree}' -- README.md CHANGELOG.md app docs ':(exclude)app/.firebaserc' ':(exclude)app/.vercelignore' ':(exclude)docs/screens/empty*.png'
```

## Verify on Windows

```powershell
Get-FileHash .\expense-tracker-fullstack-v2.0.1.zip -Algorithm SHA256
Get-FileHash .\expense-tracker-fullstack-v2.1.0.zip -Algorithm SHA256
Get-FileHash .\expense-tracker-fullstack-v2.0.0.zip -Algorithm SHA256
Get-FileHash .\expense-tracker-fullstack-source-v1.0.0.zip -Algorithm SHA256
```

The v2.0.1, v2.0.0 and v1.0.0 hashes are historical and preserved.

# Release checksums

| Release | Archive | SHA256 |
| --- | --- | --- |
| v2.1.0 | `expense-tracker-fullstack-v2.1.0.zip` | `PENDING_RELEASE_ARCHIVE_VERIFICATION` |
| v2.0.1 | `expense-tracker-fullstack-v2.0.1.zip` | `e3fae8bd13dbc5626084cac6c9cb8d92d8cef2e144b0bb752732194346c91c0d` |
| v2.0.0 | `expense-tracker-fullstack-v2.0.0.zip` | `2f7370552ab4d2abc3636accaa5064096b00561ab694086eebc2e96c2b2d4f71` |
| v1.0.0 | `expense-tracker-fullstack-source-v1.0.0.zip` | `c5fe42956b4cce2a500da06e6cd82186ceb6921c8c7b4adb063438dbbcaf7e98` |

The v2.1.0 hash is recorded as pending until the release archive is generated
from the approved release commit and verified.

## Verify on Windows

```powershell
Get-FileHash .\expense-tracker-fullstack-v2.0.1.zip -Algorithm SHA256
Get-FileHash .\expense-tracker-fullstack-v2.1.0.zip -Algorithm SHA256
Get-FileHash .\expense-tracker-fullstack-v2.0.0.zip -Algorithm SHA256
Get-FileHash .\expense-tracker-fullstack-source-v1.0.0.zip -Algorithm SHA256
```

The v2.0.1, v2.0.0 and v1.0.0 hashes are historical and preserved.

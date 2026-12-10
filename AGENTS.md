# AGENTS.md

## Cosmos 开发与发布约定

- `cosmos_dev.html` 是开发版（Development）：日常功能迭代、视觉优化、交互调整、实验性修改及相关修复，默认在此文件中进行，允许频繁提交。
- `cosmos.html` 是正式版（Production）：保持稳定，日常开发不得直接修改此文件，也不得自动将开发版同步到正式版。
- 开发版成熟并经用户明确确认发布后，才将 `cosmos_dev.html` 原样覆盖到 `cosmos.html`，并提交正式版更新。
- 修改共享资源或构建流程时，应注意其对正式版的影响，不得借此将未发布的实验性改动引入正式版。
- 每次修改前检查 `main` 分支最新状态；提交前检查 diff，确认未意外修改正式版或其他无关文件。

发布命令（仅在用户明确要求发布时执行）：

```bash
cp cosmos_dev.html cosmos.html
git add cosmos.html
git commit -m "Release stable Cosmos"
git push
```

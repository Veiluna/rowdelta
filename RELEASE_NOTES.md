# RowDelta v1.8.0

Explicitly map differently named columns one-to-one, including keys. Unmapped names stay distinct and collisions block comparison. Original source headers and values remain in JSON; CSV identifies before/after source columns. The renamed-before.csv / renamed-after.csv examples use id→account and price→cost. Swapping reverses mappings and their applicable rules. A collision in the reverse direction leaves both sources, rules, drafts and the current result in place.

支持显式一对一映射两侧异名列（包括键列）；未映射名称保持独立，碰撞会阻止比较。JSON 保留原表头与原值，CSV 标识前后来源列；renamed 示例映射 id→account、price→cost。互换时反转映射及适用规则。若反向映射冲突，两侧来源、规则、草稿和当前结果均会保留。

Includes the capabilities and reviewed fixes from the preceding version. / 包含上一版功能及已评审修正。

Open index.html locally, or download rowdelta.html from this release. Run npm test and npm run lint for source checks. The examples directory contains fictional data. / 本地打开 index.html，或从发布页下载 rowdelta.html。源码检查使用 npm test 与 npm run lint；examples 仅含虚构数据。

# RowDelta v1.6.0

Candidate key profiles show empty-key rows, duplicate non-empty value groups, rows in those groups, and uniqueness separately for before and after. Counts describe each column individually; selecting a composite key can change uniqueness.

候选键列概况分别展示两侧空键行数、非空重复值组数、组内行数及唯一性；统计针对单列，选择复合键后的唯一性可能不同。

Includes the capabilities and reviewed fixes from the preceding version. / 包含上一版功能及已评审修正。

Open index.html locally, or download rowdelta.html from this release. Run npm test and npm run lint for source checks. The examples directory contains fictional data. / 本地打开 index.html，或从发布页下载 rowdelta.html。源码检查使用 npm test 与 npm run lint；examples 仅含虚构数据。

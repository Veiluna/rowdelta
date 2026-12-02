# RowDelta v1.7.0

Set an absolute numeric tolerance per participating non-key column. Decimal comparisons are exact at the boundary and retain original text. Blanks, non-numeric values, keys and ambiguous duplicate matching are unaffected. Numeric syntax is decimal/scientific notation, at most 1024 characters and exponent magnitude 1000; whitespace follows the opt-in trim rule.

可为参与比较的非键列设置数值绝对容差，以精确十进制判定边界并保留原文；空值、非数值、键及歧义重复配对不受影响。接受十进制或科学记数法，最多1024字符、指数绝对值最多1000；空白仍遵循可选裁剪规则。

Includes the capabilities and reviewed fixes from the preceding version. / 包含上一版功能及已评审修正。

Open index.html locally, or download rowdelta.html from this release. Run npm test and npm run lint for source checks. The examples directory contains fictional data. / 本地打开 index.html，或从发布页下载 rowdelta.html。源码检查使用 npm test 与 npm run lint；examples 仅含虚构数据。

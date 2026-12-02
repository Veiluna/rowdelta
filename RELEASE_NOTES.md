# RowDelta v1.10.0

Import a comparison-config after loading both sources. It validates the exact ordered source headers, format, delimiters and every editable rule, then reparses locally and applies the settings together. Unsupported fields or any mismatch keep the current settings and result view unchanged. Imported composite keys appear in configuration order. Record identities and subsequent exports use that order. Review the restored rules before comparing again.

载入两侧来源后可导入比较配置；校验表头名称与顺序、格式、分隔符及全部可编辑规则，先在本地重新解析，再统一应用。未知字段或任何不匹配都会保留原设置与结果视图；导入成功后，界面、记录标识及再次导出的配置均沿用复合键的原有顺序。核对规则后可再次比较。

Includes the capabilities and reviewed fixes from the preceding version. / 包含上一版功能及已评审修正。

Open index.html locally, or download rowdelta.html from this release. Run npm test and npm run lint for source checks. The examples directory contains fictional data. / 本地打开 index.html，或从发布页下载 rowdelta.html。源码检查使用 npm test 与 npm run lint；examples 仅含虚构数据。

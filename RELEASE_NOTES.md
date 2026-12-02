# RowDelta v1.11.0

Added an always-visible quality panel for the entire selected key tuple. Before and After each show empty key rows, distinct non-empty groups, duplicate groups and all rows in those duplicate groups. Tuple identities avoid concatenation collisions and retain exact source text. Mapped source names, key order, selection changes, imported settings and swaps are reflected immediately. Existing candidate profiles remain per-column.

新增当前完整主键元组的两侧质量统计，字段映射显示实际左右列名，保留原文精确分组。空键行与非空重复组分别计数，不推测身份或配对。

Includes preceding capabilities. MIT licensed, zero runtime dependencies. Open index.html locally; the release attachment is rowdelta.html. Source verification: npm test, npm run build and npm run lint. Independent review is required before publication.

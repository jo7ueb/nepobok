# 記事テンプレート

記事の主目的に合うテンプレートを選び、意味のある分類階層 `content/articles/<domain>/<topic>/.../` にコピーし、Markdownファイル名を `<id>.md` に変更する。`id` とファイル名を一致させる。図表や年表の `events.yml` など独立資産を持つ場合のみ、分類階層の下に `<id>/` を作って記事と資産をまとめる。
空値・空配列・nullの必須項目は実際の情報に置換する。未記入テンプレートは公開用記事としては無効であり、テンプレート自体はサイト生成対象外。本文の見出しは編集可能。YAML値にはMarkdownを記述できる。

| テンプレート | 用途 |
| --- | --- |
| [concept](concept.md) | 概念・原理 |
| [method](method.md) | 手法・技術 |
| [work](work.md) | 文献解説・研究成果 |
| [survey](survey.md) | 総説 |
| [guide](guide.md) | 実践・手順 |
| [timeline](timeline/timeline.md) | 年表 |
| [map](map.md) | 知識マップ |

年表は [events.yml](timeline/events.yml) もコピーする。少数のイベントなら `events_file` の代わりに `events` 配列をFront Matterに置ける（併用不可）。

知識マップは navigation.yml の collection.overview に記事IDを登録する。領域一覧は自動生成される。

仕様・編集方針は [情報アーキテクチャ](../../docs/design/information-architecture.md)、執筆品質は [執筆規約](../../docs/governance/writing-standards.md) を参照。種別固有のキー・順序・型の検査は [article_contracts.py](../../scripts/article_contracts.py) を正本とし、テンプレートとの整合をテストする。テンプレートをコピーした後は `make validate` で検査する。

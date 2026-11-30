# 記事テンプレート

記事の主目的に合うディレクトリを選び、内容を `content/articles/<id>/` にコピーする。
空値・空配列・nullの必須項目は実際の情報に置換する。未記入テンプレートは公開用記事としては無効であり、テンプレート自体はサイト生成対象外。本文の見出しは編集可能。YAML値にはMarkdownを記述できる。

| テンプレート | 用途 |
| --- | --- |
| [concept](concept/index.md) | 概念・原理 |
| [method](method/index.md) | 手法・技術 |
| [work](work/index.md) | 文献解説・研究成果 |
| [survey](survey/index.md) | 総説 |
| [guide](guide/index.md) | 実践・手順 |
| [timeline](timeline/index.md) | 年表 |
| [map](map/index.md) | 知識マップ |

年表は [events.yml](timeline/events.yml) もコピーする。少数のイベントなら `events_file` の代わりに `events` 配列をFront Matterに置ける（併用不可）。

知識マップは navigation.yml の collection.overview に記事IDを登録する。領域一覧は自動生成される。

仕様・編集方針は [情報アーキテクチャ](../../docs/design/information-architecture.md)、執筆品質は [執筆規約](../../docs/governance/writing-standards.md) を参照。種別固有のキー・順序・型の検査は [article_contracts.py](../../scripts/article_contracts.py) を正本とし、テンプレートとの整合をテストする。テンプレートをコピーした後は `make validate` で検査する。

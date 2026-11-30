# 記事テンプレート

記事の主目的に合うディレクトリを選び、内容を `content/articles/<id>/` にコピーし、Markdownファイル名を `<id>.md` に変更する。`id` とディレクトリ名・ファイル名を一致させる。年表の `events.yml` は同じディレクトリに置く。
空値・空配列・nullの必須項目は実際の情報に置換する。未記入テンプレートは公開用記事としては無効であり、テンプレート自体はサイト生成対象外。本文の見出しは編集可能。YAML値にはMarkdownを記述できる。

| テンプレート | 用途 |
| --- | --- |
| [concept](concept/concept.md) | 概念・原理 |
| [method](method/method.md) | 手法・技術 |
| [work](work/work.md) | 文献解説・研究成果 |
| [survey](survey/survey.md) | 総説 |
| [guide](guide/guide.md) | 実践・手順 |
| [timeline](timeline/timeline.md) | 年表 |
| [map](map/map.md) | 知識マップ |

年表は [events.yml](timeline/events.yml) もコピーする。少数のイベントなら `events_file` の代わりに `events` 配列をFront Matterに置ける（併用不可）。

知識マップは navigation.yml の collection.overview に記事IDを登録する。領域一覧は自動生成される。

仕様・編集方針は [情報アーキテクチャ](../../docs/design/information-architecture.md)、執筆品質は [執筆規約](../../docs/governance/writing-standards.md) を参照。種別固有のキー・順序・型の検査は [article_contracts.py](../../scripts/article_contracts.py) を正本とし、テンプレートとの整合をテストする。テンプレートをコピーした後は `make validate` で検査する。

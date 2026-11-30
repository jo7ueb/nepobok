# 知識コンテンツの情報アーキテクチャ

## 目的と範囲

[基本理念](../../README.md)を実現するため、SSGから独立した知識の論理構造と保存形式を定める。以下は Issue #4 の設計案であり、承認後に規約となる。執筆品質は #5、SSG選定は #6、実装は #7、自動検査は #10 の責務とする。

## 知識の単位と分類

一つの記事は、一つの明確な問い・概念・原理・技術・研究成果、またはそれらを結び付ける体系的なレビューを扱う。長さではなく独立して理解・参照・更新できるかで分割する。共通の数学的定義・用語は一つの正本に置き、応用記事には文脈固有の説明のみを書く。原著の主張と概念そのものは必要に応じて別記事にするが、短い説明のためだけに細分化しない。

記事種別（kind）は concept（定義・原理）、method（手法）、work（個別の研究・成果）、survey（領域レビュー・比較）、guide（実践・教育等の手順）、timeline（年表）、map（知識マップ）とする。分類は記事種別と独立させる。

分野は階層を持つ拡張可能な分類語彙とし、記事には複数の分野を付与できる。初期語彙は mathematics、computer-science、artificial-intelligence、computer-engineering、software-engineering、embedded-systems、information-security、research-methodology、education、management を起点とする（網羅的ではない）。下位分類は必要になった時点で追加する。例えば artificial-intelligence/learning と mathematics/optimization は同一記事に付与できる。親分野の一覧は子分野も含める。タグは分類を補う任意の索引であり、無制限な同義語の増殖を避ける。

階層は入口であり、知識の依存関係を表すものではない。前提知識、関連概念、発展先は記事IDを用いたリンクで表現する。前提関係は循環させない。領域マップは map として著者が構成し、分類一覧の自動生成とは区別する。

## 保存構造と識別

```text
content/
  articles/
    <id>/
      index.md
      figures/...
  taxonomy.yml
  redirects.yml
references/
  <citekey>.bib
docs/
  governance/
  examples/
```

記事IDは小文字ASCIIの英数字とハイフンのみからなる全体で一意な意味的識別子（正規表現 ^[a-z0-9]+(-[a-z0-9]+)*$）。例: gradient-descent。初回付与後は不変とし、見出し・分野・表示名の変更と独立させる。フォルダ名はIDと一致させる。正規URLは /knowledge/<id>/ とし、ドメイン・SSG・分類をIDに埋め込まない。公開先のベースパスは実装で解決する。

taxonomy.yml は分類キーから title（空でない表示名）へのオブジェクトの写像とし、下位キーの親キーも登録する。redirects.yml は旧IDから現存する記事IDへの写像とする。文献の正本は references/ 内の個別 BibTeX ファイルとする。これらの例は [検証用fixture](../examples/architecture-fixture/README.md) に置く。

記事の統合・分割では旧IDを再利用しない。統合は redirects.yml で旧ID→存続IDを記録し、分割時は旧IDを案内記事として存続させる（単一の明確な後継がある場合のみリダイレクト可）。リダイレクトは循環・多段化を避ける。安定して参照すべき節には明示的なHTMLアンカー（例: <a id="definition"></a>）を置き、見出し変更で消さない。

## 記法と参照

UTF-8のMarkdown、YAML Front Matter、LaTeX数式（インライン $...$、独立式 $$...$$）、標準的なMarkdown表・画像を採用する。SSG固有のショートコードを正本に入れない。図は記事内の figures/ にSVG/PNG等の可搬形式と必要に応じ生成元を置き、相対パス・代替テキスト・説明・出典を付ける。動的図は静的代替も用意する。

記事間リンクは通常のMarkdown相対リンク [説明](../gradient-descent/index.md#definition) を用いる。Git上でも辿れ、SSGは正規URLへ解決する。メタデータの prerequisites は記事ID、aliases は検索対象となる別名であり、URLの別名ではない。関連リンクは本文の必要箇所に置き、別メタデータに二重管理しない。逆リンクは生成時に導出する。

### 文献管理

文献データベースは論理的には一つ、物理的には文献ごとに一つの BibTeX ファイルとする。正本は `references/<citekey>.bib`（UTF-8）であり、各ファイルには独立した書誌エントリをちょうど1件置く。独自の書誌スキーマは導入しない。分野別のコピーや手編集した集約ファイルを持たない。

- 引用キーは全体で一意かつ不変とし、ファイル名（拡張子を除く）と一致させる。小文字ASCIIの英数字・ハイフンを使い、初回付与時は原則として著者姓・年・短い題名を組み合わせる（例: boyd2004convex）。衝突時は識別できる接尾辞を付ける。書誌訂正だけでキーを変更しない。
- BibTeXのエントリ種別に応じて著者、題名、刊行年、掲載誌・会議・出版社等を記録する。DOIはURL接頭辞なしの doi、arXivは eprint と archivePrefix、公開URLは url を用いる。参照版を固定する場合は arXiv の版番号を保持する。未知の項目は捏造しない。
- DOI・arXiv識別子・書誌情報で重複登録を確認する。プレプリントと出版版など区別が必要な版は別キーで管理し、同一文献の表記差だけで複製しない。
- 集約時の依存を避けるため、他ファイルの @string や crossref に依存しない。ビルド時に引用キー順で全エントリを集約し、必要に応じて bibliography.bib を生成する。集約物は生成物であり正本としてコミットしない。Pandoc、LaTeX、Zotero等で利用できるようにする。
- 本文では Pandoc互換の引用記法 `[@boyd2004convex]`、位置指定 `[@boyd2004convex, sec. 9.3]`、複数引用 `[@key1; @key2]` を使う。特定SSGのショートコードではない。Git上でもキーから対象ファイルを検索できる。閲覧実装は引用キーを解決し、記事ごとの参考文献一覧を生成する。根拠がどの主張に対応するかは本文で明示する。

## 記事メタデータ

Front Matter は次の必須フィールドを持つ。YAMLの日時暗黙型変換を避け、文字列は必要に応じ引用符で囲む。

| フィールド | 型・制約 |
| --- | --- |
| schema_version | 整数、種別別契約は 2。1 は移行期間中のみ許容 |
| id | 不変の一意ID、ディレクトリ名と一致 |
| title | 空でない表示名 |
| summary | 空でない記事の要約 |
| kind | 上記の種別の一つ |
| domains | 分類語彙のキーの非空・重複なし配列 |
| provenance | 下記オブジェクト |

任意項目：aliases（文字列配列）、tags（文字列配列）、prerequisites（既存記事IDの重複なし配列）。本文はFront Matterの直後に置き、記事タイトルのH1は生成側で補う。記事の公開可否は公開リポジトリに置く前に判断し、非公開記事をメタデータだけで隠さない。記事の更新日時・変更履歴・承認はGitとPRを正本とし、必須メタデータに重複記録しない。

### 種別別メタデータ契約

記事種別は題材でなく主目的で選ぶ。共通項目は維持し、下記の種別固有オブジェクトを必須とする。実行時のキー・表示順・ラベルの正本は [article_contracts.py](../../scripts/article_contracts.py) とする。

| kind | オブジェクト | 必須キー（表示順） |
| --- | --- | --- |
| concept | concept | definition, significance, scope |
| method | method | problem, principle, applicability, limitations |
| work | review | motivation, insight, proposed_method, validation, findings, limitations |
| survey | survey | question, scope, organizing_principle, synthesis, limitations, open_questions |
| guide | guide | goal, requirements, verification, cautions |
| timeline | timeline | scope, selection_criteria, date_basis |
| map | map | scope, organizing_principle, reading_strategy |

各値は非空のMarkdown文字列。長文は `|-` を推奨する。詳細な原理、数式の導出、具体例、図表、考察はMarkdown本文に残す。該当しない項目は根拠を明記し、未知の情報は捏造しない。種別別サマリーを冒頭に生成し、本文に同じ表・見出しを手書きしない。work の reviewed_works は実在するBibTeXキーの非空・重複なし配列で、対象文献を自動表示する。

timeline は events（配列）または events_file: events.yml のいずれか一方を持つ。各イベントは date（引用符付き YYYY / YYYY-MM / YYYY-MM-DD、実際に判明した精度）、title、sources（非空のMarkdown参照配列）、significance を必須とし、area、publication は任意。年表は日付順に生成する。map の領域・所属記事は navigation.yml と重複管理しない。

通常は index.md の1ファイルで完結させ、独立して編集・再利用する意味のある大規模反復データのみ記事内の別YAMLを許す。機械可読性と人間の編集容易性を両立し、既存の書誌・履歴・関係情報を重複管理しない。

移行中のみ schema_version: 1 を既存記事に許容する。新形式の契約検査は version 2 に適用し、全記事移行後に旧版許容を撤廃する。移行完了までは #96 を閉じない。

### 文献レビューのサマリー

`kind: work` では `review` オブジェクトを必須とする。他種別でも文献レビューを目的とする場合は利用できる。値はすべて非空のMarkdown文字列（YAMLの `|-` 等で複数行も記述可）とし、下記の6キーを過不足なく持つ。該当しない事項は理由を明記する。通常の `summary` は一覧・検索用の短い概要として別の責務を持つ。

```yaml
kind: work
review:
  motivation: |-
    問題意識
  insight: |-
    着想
  proposed_method: |-
    提案手法
  validation: |-
    実証条件と結果
  findings: |-
    得られた知見
  limitations: |-
    適用範囲・限界
```

閲覧側はモチベーション→着想→提案手法→実証→発見→限界の順に冒頭の表を生成する。本文で同じ表や「サマリー」見出しを手書きしない。Markdownの引用、数式、相対リンクは本文と同じ解決・検査を通す。詳細な根拠・説明は本文で扱う。執筆品質は [執筆規約](../governance/writing-standards.md) を正本とする。

### 来歴

[AI利用・安全規約](../governance/ai-use.md) と Issue #4 の追加合意に従う。

| フィールド | 型・制約 |
| --- | --- |
| initial_creation | human / ai / collaborative のいずれか。初稿の主体を保持する |
| human_contribution | boolean。人間の実質的な執筆・編集の累積有無 |
| ai_contributors | 配列。各要素は tool（空でない文字列）、model（空でない文字列または null）の組 |

3項目すべて必須。human 初稿なら human_contribution は true、ai 初稿なら AI配列は非空、collaborative 初稿なら両条件を満たす。human_contribution が false かつ AI配列が空は不可。同じ tool/model の組は重複不可。モデル不明は null とし、表示時は「モデル不明」とする。後で同じ関与の実モデルが判明した場合のみ null を置換する。人間の実質的関与は false→true、AIの実質的関与は配列へ追記し、過去の関与を消さない（記録誤りの訂正はPRで理由を明示）。

表示は「初稿：人間／AI／共同」「執筆・編集：人間／AI／人間とAIの共同」「AI関与：ツール名（モデル名）」をメタデータから生成する。AIがいない場合はAI関与欄を省略可。レビューのみを人間による執筆と表示しない。割合や承認メタデータは導入しない。

## 活動記録との境界

NEPOBOKでは既存知識を訂正・統合・増補する。日々の試行錯誤・研究経過・個人の意思決定はLabnotes等に時系列で残す。公開可能な知見のみを一般化して還元し、必要なら公開可能な出典へリンクする。非公開ノートのURLや内容は機械的に転記しない。

## 閲覧基盤に要求する機能と受入条件

| 要求 | #6・#7 で確認する条件 |
| --- | --- |
| 体系的なナビゲーション | 分野階層・複数分類・記事種別・編集された領域マップから同一記事に到達 |
| 横断参照 | 前提・関連・逆リンク、節アンカー、旧URLの解決 |
| 検索 | 日本語本文・タイトル・別名・タグ・数式のLaTeX原文・文献識別子を検索できる |
| 表示 | インライン/独立数式、表、SVG等、参考文献・来歴の表示 |
| AIによる読解 | Git上の原文を単体・横断で取得でき、分類・参照・書誌・来歴を解釈できる |
| 可搬性 | 同じ原文を別SSGへ移せる。生成物は知識の正本にしない |

検索ランキング、日本語トークナイザ、数式エンジン、URL変換方法は #6・#7 で選定する。#10 は必須項目・型・ID一意性・分類参照・リンク・BibTeXの構文・1ファイル1エントリ・ファイル名と引用キーの一致・キー一意性・DOI/arXiv重複・引用解決・前提循環・リダイレクト・来歴整合性の自動検査を担当する。執筆の妥当性は #5 および人間のレビューで確認する。

#8 の暫定研究草稿は削除・移動しない。#9 の詳細記事展開時に正式形式へ移行し、原著への参照・来歴を保持する。既存草稿の移行は後続作業で扱う。

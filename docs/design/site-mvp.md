# Quarto閲覧サイトのMVP

[SSG選定](ssg-selection.md)・[情報アーキテクチャ](information-architecture.md) に従う。Quarto websiteとPandocを採用し、記事の正本は従来どおり content/articles/、書誌は references/ に置く。

## ビルド

ホスト側はDocker（BuildKitが利用可能なもの）とGNU Makeを用意する。POSIXシェル環境（Linux/macOS、WindowsではDocker DesktopとWSL等）でリポジトリのルートから実行する。Python 3.12、Quarto 1.8.27、PandocおよびPython依存関係はDockerfileで管理し、ホスト側へのインストールや仮想環境の作成は不要。Dockerイメージは初回に自動構築され、以後はビルドキャッシュを利用する。Quartoはamd64/arm64用の公式パッケージを取得し、SHA-256を照合する。

普段の閲覧・執筆確認は次のコマンドだけでよい。

```sh
make preview
```

ブラウザで http://localhost:4200/ を開く。コンテナ内のプレビューをホストのループバックにのみ公開する。ポートが競合する場合は `make preview PORT=4201` のように変更できる。Ctrl+Cで終了する。正本を編集した後はプレビューを停止し、再度 `make preview` を実行して生成プロジェクトを更新する。生成先のファイルを直接編集しない。

`make` または `make help` で利用可能な操作を確認できる。全体のビルド・検査は `make check`、正式サイトの静的ファイル生成のみなら `make build`、検証用サイトの閲覧は `make preview-fixture` を使う。fixtureは検証専用であり正式公開しない。Dockerイメージの準備のみは `make setup`、fixtureの受入検査のみは `make test`、生成物の削除は `make clean` とする。

コンテナは実行ごとに破棄される。正本のマウントは読み取り専用、生成物はホストの build/ に書き出す。実行時はホストのUID/GIDを利用する。CIも同じDockerfileとMakefileを使用する。

正本の記事が未登録の場合、正式サイトは準備中の案内を表示する。既存の研究草稿を無断移動・公開しない。記事追加時は information-architecture.md に従って index.md、必要な図、分類・文献を追加する。生成した build/ はGitに含めない。

## 閲覧ナビゲーション

トップページ（`/`）はサイトの目的、知識体系・全記事一覧への導線、Quarto標準検索の案内、および収録済み最上位分野への短い案内を表示する。分野の例示は最大4件とし、全分野の索引へリンクする。記事一覧やテーマの詳細は展開せず、記事・分野数の増加によってトップページが長大化しないようにする。分野を限定する固定文言・分類は設けない。

トップページは全画面の3D知識空間を閲覧入口とする。初期アクセスでは名称・理念・説明を中央に表示し、背後にぼかしたグラフを表示する。Exploreで3D空間へ入り、回転・パン・ズーム・ノード選択・近傍フォーカス・記事への移動を可能にする。Homeで初期画面に戻る。ノードは公開記事、有向エッジはPandocで解決した記事間リンクと前提知識メタデータのみとし、編集済みテーマは3D配置の初期アンカーに利用する。座標や距離は探索上のレイアウトであり、学術的な距離や因果・階層を主張しない。XYZ座標を透視投影するローカルCanvas実装で、外部API・CDNを使用しない。名称は読めるサイズで衝突を避けて描画し、選択・ホバー時に優先表示する。記事検索、通常リンク、関連記事一覧を代替操作として提供する。JavaScript無効時・Canvas利用不可時はQuartoの通常のトップページと検索・閲覧導線を維持する。PC・モバイル、キーボード、縮小表示、実ブラウザでの操作・視認性をPRプレビューで確認する。

読者の関心を起点に編集された知識体系は専用ページ（`/collections/`）に表示する。編集上の入口は `content/navigation.yml` に置き、`collections` の各要素に title、description、任意の overview（正式記事ID）、topics（title、description、articles の配列）を設定する。articles は読む順序の提案であって必須の前提関係ではない。記事名・概要は記事メタデータから取得し、重複管理しない。

記事IDが未登録の項目はリンクにせず、記事が一つも存在しないテーマ・体系は表示しない。未配置の記事は知識体系ページの「そのほかの知識」（体系がまだなければ「読み始める」）および全記事一覧に自動収録される。未移行の研究草稿は公開記事として扱わない。

分野・記事種別による一覧は補助導線とし、全記事一覧（`/articles/`）からも利用できる。空分類へのリンクは索引に表示しない。既存の分類ページ・記事URLは維持する。分類メタデータ自体は変更しない。

## 検索インデックスと表示の分離

Quarto標準の全文検索を使用する。別名・タグは正本のメタデータ、LaTeX原文・引用キーはPandoc ASTから抽出する。生成時にQuarto 1.8.27の `quarto-include-in-search-index` クラスを持つ非表示HTML要素へ供給する（`hidden`、`aria-hidden="true"`）。検索専用の見出し・本文・目次は生成しない。値はHTMLエスケープし、Markdownや数式として再解釈させない。

Quartoはこのクラスの要素を記事単位の検索レコードに含めるため、検索結果は記事のURLへ遷移する。生成HTMLには検索専用データが存在するが読者向け表示とは分離される。検索専用データは公開情報に限定し、秘密情報を入れない。外部検索サービス・独自の索引加工・追加依存は導入しない。

根拠: [Quarto 1.8.27の検索索引実装](https://github.com/quarto-dev/quarto-cli/blob/v1.8.27/src/project/types/website/website-search.ts)（`updateSearchIndex`）。

## リンク解決

正本の文書はリポジトリ内のファイルをMarkdown相対リンクで参照する。サイト生成時に相対パスを正規化して、正式記事は生成ページ、figures/ は配信アセット、公開サイトに含めないリポジトリ内の文書は正本の閲覧URLに解決する。外部URLと同一ページ内のアンカーは維持する。存在しないリンクと配信対象外のローカル画像はエラーにする。リポジトリURLとブランチは site/_quarto.yml の repo-url / repo-branch に集約する。公開ドメインや生成方式の都合で正本の記事を変更しない。

## 公開方式

Cloudflare Workers Static Assetsで build/site/_site/ のみを配信する。正本・fixture・生成用プロジェクトを公開せず、生成物をGit管理しない。詳細は [CI/CD運用手順](ci-cd.md) に従う。

## 受入試験

Quality Check workflowはメタデータ、文献、リンク、fixtureおよび正式サイトのビルド・検査を行う。

| 項目 | 判定方法 |
| --- | --- |
| 文献・数式・図表 | HTMLの引用・文献ID・math要素・表・SVGを検査し、ブラウザでも表示確認 |
| 横断分類・リンク | 親子分野、記事種別、前提・逆リンク、節アンカー、旧URLのHTML検査 |
| 検索 | search.jsonに日本語本文と記事単位の別名・タグ・数式原文・文献キーが含まれ、検索専用見出し・目次がなく非表示属性があることを検査。ブラウザで実際の検索結果・記事への遷移も確認 |
| UI | fixtureのトップ・全記事一覧・分類索引の導線と空項目非表示をHTML検査。PC・モバイルでナビゲーション・検索・表・数式の表示を確認 |
| 正本保全 | git diffと生成先分離を確認 |
| 公開 | WorkersのHTTPS・DNS・正規URL・旧URLを公開後に確認 |

インデックスへの収録は検索精度の保証ではない。ブラウザで検索語「勾配降下法」「目的関数」「GD」「gradient descent」「数値最適化」「eta」「boyd2004convex」、LaTeXの記号列を実際に入力する。不足が確認された場合にのみPagefind等の追加を検討する。実機・実公開の未検証項目はIssue/PRで管理する。

参考: [Quarto website](https://quarto.org/docs/websites/)、[検索](https://quarto.org/docs/websites/website-search.html)、[ナビゲーションとリダイレクト](https://quarto.org/docs/websites/website-navigation.html)。

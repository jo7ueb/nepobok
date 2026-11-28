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

正本の記事が未登録の場合、正式サイトは案内・空の分類索引のみを生成する。既存の研究草稿を無断移動・公開しない。記事追加時は information-architecture.md に従って index.md、必要な図、分類・文献を追加する。再生成に手動のナビゲーション登録は不要。生成した build/ はGitに含めない。

## 公開方式

Cloudflare Pagesで build/site/_site/ の静的ファイルのみを配信する。公開URL候補は https://nepobok.yendo.info/。ホストのルートに配置する。Pagesは index.html を末尾スラッシュ付きURLに正規化する（[公式仕様](https://developers.cloudflare.com/pages/configuration/serving-pages/)）。GitHub Actionsでビルド・検証後、承認済みtrunkの成果物をデプロイする方針。自動デプロイ、認証情報、DNS/カスタムドメイン設定は #10 および管理者による設定の対象。

手動公開する場合は正式サイトの生成物をPages Direct Uploadへ渡す。fixture、正本リポジトリ、認証情報をアップロードしない。未承認の公開・外部サービス設定変更は実施しない。

## 受入試験

PRのQuarto MVP workflowはfixtureのHTML・検索インデックスの検査と正式サイトのビルドを行う。CI/CD全般は #10 に統合する。

| 項目 | 判定方法 |
| --- | --- |
| 文献・数式・図表 | HTMLの引用・文献ID・math要素・表・SVGを検査し、ブラウザでも表示確認 |
| 横断分類・リンク | 親子分野、記事種別、前提・逆リンク、節アンカー、旧URLのHTML検査 |
| 検索 | search.jsonに日本語・別名・タグ・数式原文・文献キーが含まれることを検査。ブラウザで実際の検索結果も確認 |
| UI | PC・モバイルでナビゲーション・検索・表・数式の表示を確認 |
| 正本保全 | git diffと生成先分離を確認 |
| 公開 | PagesのHTTPS・DNS・正規URL・旧URLを公開後に確認 |

インデックスへの収録は検索精度の保証ではない。ブラウザで検索語「勾配降下法」「目的関数」「GD」「gradient descent」「数値最適化」「eta」「boyd2004convex」、LaTeXの記号列を実際に入力する。不足が確認された場合にのみPagefind等の追加を検討する。実機・実公開の未検証項目はIssue/PRで管理する。

参考: [Quarto website](https://quarto.org/docs/websites/)、[検索](https://quarto.org/docs/websites/website-search.html)、[ナビゲーションとリダイレクト](https://quarto.org/docs/websites/website-navigation.html)。

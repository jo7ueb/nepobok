# CI/CDと公開運用

## 方針

GitHub ActionsとDockerでビルド・検査し、Wranglerで既存Cloudflare WorkerのStatic Assetsへ公開する。生成物をGitに保存しない。Quality Check（quality-check.yml）はPRおよび手動実行で品質を検査し、公開しない。Deployment（deployment.yml）はtrunkのサイト関連変更またはtrunkでの手動実行だけを対象とし、同じMakefileによる検査成功後に公開する。Preview Deployment（preview-deployment.yml）はPRの検査済みサイトを独立したWorker Previewsへ公開・削除する。各workflowの実行履歴・責務を分離する。人間のレビュー・公開可否・権利確認は機械検査とは別である。公開ブランチの保護・レビュー運用は管理者が維持する。

## 管理者の初回設定

1. Cloudflare Workers & Pages → Create → Start with Hello World! でWorker名 nepobok を作成（既存の場合は再作成しない）。
2. アカウントのAPI Tokensで名前 nepobok-deploy のトークンを発行。Specified Workersで nepobok のみを選び、Editorを付与する。Entire Account やPages Write、DNS編集は不要。
3. GitHub [Repository secrets](https://github.com/nepo-lab/nepobok/settings/secrets/actions) に CLOUDFLARE_API_TOKEN と CLOUDFLARE_ACCOUNT_ID を登録。Account IDはCloudflareのアカウント識別子でありZone IDとは異なる。値をチャットやログに貼らない。
4. 本PRのレビュー・マージ後、Deploymentのdeployジョブを確認する。失敗時はWorker名、トークン対象、シークレット名・Account IDを確認する。権限を広げて回避しない。
5. 初回公開成功後、CloudflareのWorker → Domains & routes → Add → Custom domain で nepobok.yendo.info を追加する。既存DNSとの競合を確認し、HTTPSで閲覧する。カスタムドメインはWranglerから変更しない。

## PRプレビュー（#55）

本番Worker `nepobok` とは別のWorker `nepobok-preview` に、Cloudflare Worker PreviewsをPR番号ごとに作成する。既存のWrangler 4.168.0は必要な4.135.0以上を満たす。固定URLは `https://pr-<番号>-nepobok-preview.<アカウントサブドメイン>.workers.dev`。Cloudflareが返したURLをPR本文の冒頭に自動掲載する。管理ブロックは新規PR・追加push・再実行・失敗・クローズ時に更新し、PRの作成者による個別指示は不要。専用状態コメントも維持する。

### 初回設定（管理者）

1. Cloudflare Workers & Pagesで `nepobok-preview` Workerを作成する。Hello World等で初期化し、アカウントのworkers.devサブドメインを有効にする。WorkerのDomains → Worker URL → PreviewをONにし、プレビューURLの公開を有効にする。既存Worker `nepobok` のドメイン・ルート・本番設定は変更しない。
2. API Tokensでプレビュー専用のトークンを発行する。Specified Workersで `nepobok-preview` のみを対象としたEditorを付与する。本番Worker、DNS、アカウント全体への権限は与えない。Preview作成・削除に必要な権限が不足する場合は公式仕様と実際のエラーを確認し、無条件で権限を広げない。
3. GitHub Settings → Environments で `preview` を作成し、Deployment branches and tagsをSelected branches and tagsにして `trunk` ブランチのみ許可する。Environment secret `CLOUDFLARE_PREVIEW_API_TOKEN` に新しいトークンを設定する。Account IDは既存の `CLOUDFLARE_ACCOUNT_ID` を利用する。プレビュー用トークンはRepository secretに置かない。利用開始前に環境制限を確認する。
4. workflowのマージ後、既存PRにはtrunkの変更を取り込みQuality Checkを再実行させる。既定ブランチにworkflowが存在すること、検査済み成果物が生成されることが自動公開の前提である。

### 実行と安全性

- Quality Checkはサイト関連変更のある非Draft PRの作成・Ready化・更新・再オープン時に実施する。Draftへの移行で旧実行を取り消し、Draft中は原則実行しない。手動実行は全検査とする。コンテンツ（記事・ナビゲーション・分類データ）・書誌だけの変更では `make check SITE_ONLY=1` で正本の検査、正式サイトの生成と内部リンク検査を行い、基盤の単体試験・fixture・ブラウザ・デプロイ設定検査を省略する。UI・共通基盤等の変更では全検査を実行する。Draft中に残る既存プレビューは最新SHAの検証済みサイトとはみなさない。同一リポジトリからtrunkへのPRのみ、品質検査成功後の正式サイトの静的成果物を7日間保存する。PR番号、head SHA、検査対象のマージ候補SHA、実行attemptを成果物名に含める。
- Preview Deploymentは `workflow_run` で起動し、GitHub APIの実行情報と現在のPRを照合する。実行が成功した最新headの最新attemptのみ、現在のマージ候補に対応する成果物を取得する。古い実行や閉じたPRの公開は行わない。マージ候補が変わり成果物が一致しないときは品質検査をやり直す。
- 認証を持つジョブは既定ブランチの固定設定・Dockerfileだけを使用する。PR成果物は静的ファイルとして別ディレクトリに展開し、PR由来のスクリプト・Wrangler設定・パッケージを実行しない。外部forkは公開・削除対象外。プレビュー用トークンはCloudflare操作ステップにのみ渡し、本番のトークンは利用しない。
- 同じPRの公開・削除は共通のconcurrency groupにキューイングし、ロック取得後および公開直前にPRの状態とSHAを確認する。処理中に更新された場合は新しい検査済み成果物で更新する。失敗時はPRの専用状態コメントに失敗を記録し、古いサイトが残る場合があることを明示する。人間のレビューコメントは編集しない。PR本文では冒頭の専用マーカー間だけを置き換え、元の本文・Closes等の記述を保持する。マーカー異常・検出可能な同時編集時は更新を停止する。GitHub APIの読み取りと更新は原子的ではないため、完全な同時編集防止はできない。
- Wranglerの標準出力はStatic Assetsの進捗ログを含むため、URLの取得には専用のNDJSON出力ファイル（WRANGLER_OUTPUT_FILE_PATH）を利用する。出力ファイルは公開アセットの外に置く。関連不具合：[workers-sdk #16028](https://github.com/cloudflare/workers-sdk/issues/16028)。
- プレビュー専用の `_headers` で `X-Robots-Tag: noindex, nofollow` を設定する。公開後はトップ・search.jsonのHTTP応答とnoindexを検査する。これはアクセス制御ではなく、プレビューは公開可能な内容だけを扱う。必要なら別途Cloudflare Accessを設定する。
- PRクローズ時は既定ブランチの `pull_request_target` により、PRのコードをチェックアウトせず当該Previewのみ削除する。失敗時はActionsのPreview Deploymentからtrunkを選び、閉じたPR番号を指定して手動再実行する。既に存在しないPreviewの削除（Cloudflareエラー10025）は成功と扱う。それ以外の削除失敗はCloudflareダッシュボードで当該Previewの有無を確認する。Worker全体は削除しない。
- 同一リポジトリへpushできる者は信頼された開発者に限定する。既存の本番Repository secretの保護は別途trunk限定のproduction Environmentへの移行を検討する。プレビュー追加だけで既存の本番シークレットの保護設定が変更されるわけではない。

初回受入は、異なる2つのPRを開き、URL・SHA・PC/モバイル表示、検索、追加pushでの更新、品質検査失敗、古い実行の再実行、PRクローズ後の削除、外部forkのスキップおよび本番無影響を確認してIssue #55に記録する。実環境の確認まではIssueを完了としない。

公式資料：[Worker Previews](https://developers.cloudflare.com/workers/previews/)、[設定](https://developers.cloudflare.com/workers/previews/configuration/)、[CI例](https://developers.cloudflare.com/workers/previews/examples/)、[静的アセットのヘッダー](https://developers.cloudflare.com/workers/static-assets/headers/)、[GitHub Actionsイベント](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)、[concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)。

## Dockerイメージの再利用（#81）

開発用 `ghcr.io/nepo-lab/nepobok-dev` と公開用 `ghcr.io/nepo-lab/nepobok-deploy` を独立させる。タグは `<arch>-<SHA-256>` で、識別方式の版、種類、対象プラットフォーム、Dockerfile、.dockerignore、および開発用のみ scripts/requirements.txt の内容を含む。COPY等の入力を追加する場合は同時に scripts/prepare-image.sh の入力一覧を更新する。latestは使わない。ベースは現行のPython 3.12 / Node 22 Debian Bookworm系列のタグを維持する（可変タグであり完全な再現性は保証しない）。新規ビルド時は --pull で更新し、既存ハッシュのイメージは再利用する。ベース・OS依存のセキュリティ更新は対応するDockerfileのFROM更新または更新日コメントをコミットして明示的にキーを変更する。将来のdigest固定は実際のマルチアーキテクチャdigestを確認して行う。Quarto、PyYAML、Wranglerの既存バージョン固定は維持する。

- ローカルはDockerのみで従来のmake操作を利用可能。対象のローカルタグにプラットフォームと入力ラベルが一致すれば再利用し、違えばビルドする。DOCKER_DEFAULT_PLATFORMはlinux/amd64またはlinux/arm64を指定可能。未指定ならDockerサーバーのアーキテクチャを使う。明示的に再作成する場合はローカルイメージを削除する（CIの登録済みタグは変更しない）。
- Quality Checkは packages: read のGITHUB_TOKENで取得を試み、取得できなければ検証対象のソースからローカルビルドする。PR由来のビルドはGHCRに登録しない。forkのトークンも読み取り専用で、Cloudflare資格情報をこのworkflowに渡さない。既存のartifact名と資格情報の境界は維持し、検査範囲は変更内容に応じて選択する。
- Deploymentはtrunk限定の既存ロックを取得した後、最新trunkをcheckoutし、packages: writeのGITHUB_TOKENで登録する。レジストリ書き込みはこのworkflowのみ。Preview Deploymentは信頼済みtrunkのデプロイ用イメージだけを読み取り再利用し、PR成果物からイメージを作成・登録しない。
- 管理者はGHCRの2パッケージのActions accessをこのリポジトリに設定する。公開リポジトリだがパッケージの公開範囲は別設定である。privateのままでもアクセスが許可されたトークンで取得できる。初回登録が権限・未作成エラーで失敗する場合は管理者が信頼済みtrunkからパッケージを初期登録し、再実行する。既存の権限を無条件に拡大しない。
- 同一リポジトリへのpush権限を持つ者は既存方針どおり信頼された開発者に限定する。PRのworkflowを編集できる同一リポジトリの非信頼ユーザーに対する強制的な権限境界はworkflowのpermissionsだけでは実現できない。そうした運用を行う前に、GHCRの登録専用資格情報をtrunk限定Environmentに移し、リポジトリのActions accessをreadに限定する必要がある。本番Repository secretsもtrunk限定production Environmentへの移行が必要である。これらの管理設定は本PRで自動変更しない。
- pull失敗時はローカルビルドにフォールバック。認識できたmanifest/name不在の場合のみ信頼済みpublisherが登録を試みる。認証・ネットワーク障害では既存タグへの上書き防止のためpushしない。プラットフォーム・ラベル不一致は停止し、誤ったイメージで処理を続けない。push失敗は警告して正常に構築できたローカルイメージで処理を継続する。登録済みタグは上書きしない運用とし、既存Deployment concurrencyでpublisherを直列化する。
- イメージの自動削除は行わない。管理者が必要に応じて現在のtrunk、利用中PR、再実行予定のキーを保護し、古い未使用タグを削除する。削除後の取得失敗は通常のローカルビルドにフォールバックする。

### 効果測定と受入

各準備処理のログに `image_prepare kind=... result=... seconds=... key=...`、Actionsのstep summaryに準備時間を出す。local-hit（同じランナー内の再利用）、registry-hit、local-build、built-published、built-fallback、built-push-failedを区別する。初回登録後、同じ環境入力で記事のみのPRとtrunkデプロイを各1回以上実行し、Docker buildがないこと、品質・artifact・公開・削除が維持されることを確認する。Dockerfileまたは依存定義を変更したPRで対象イメージのみmissになること、forkでpushしないこと、取得失敗時のfallbackも確認する。変更前のQuality Check/Deployment/Preview Deploymentの実行ログと、変更後の同等条件のログを比較し、準備時間とworkflow全体時間をIssue #81へ記録する。初回登録の実行とヒット時の実行を混ぜて短縮率を算出しない。マージ前のPRだけでは信頼済み登録・本番公開を実証できないため、実測完了までIssueは閉じない。

## 通常の操作

- `make check`：正本の検査、fixture受入検査、正式サイトビルド、生成HTMLの内部リンク検査。
- `make deploy-check`：生成済み正式サイトをWranglerでdry run（認証不要）。
- `make deploy`：検査済み成果物を公開する管理者向け操作。事前に同じ承認済みtrunkで `make check` を実行する。認証は環境変数で渡す。通常はGitHub Actionsに任せる。
- 手動再公開：GitHub Actions → Deployment → Run workflow → trunk。古い実行を再実行してもロック取得後に最新trunkをチェックアウトする。

生成物は build/site/_site/ に限定し、デプロイ用コンテナにはこのディレクトリとwrangler.jsoncだけを読み取り専用でマウントする。Cloudflare認証情報は公開ステップでのみ渡す。既存Workerのバージョン一覧取得に失敗した場合は停止し、Workerを新規作成しない。versions uploadで新規バージョンを登録し、固有タグにより対象バージョンを指定して公開する。

## 検査範囲と限界

情報アーキテクチャに沿った必須項目、分類、来歴整合性、引用キー、PandocによるBibTeX解析、DOI/arXiv識別子、前提循環、リダイレクト、生成HTMLのリンク・アンカー、fixtureの数式・図表・検索索引を検査する。外部リンクの到達性、引用内容の妥当性、ブラウザの描画・検索精度、公開の権利・機密性は機械検査のみでは保証できない。実サイトの確認は #7 と #10 に記録する。

公式資料：[静的アセット](https://developers.cloudflare.com/workers/static-assets/)、[Workers権限](https://developers.cloudflare.com/workers/authorization/workers/)、[Wranglerコマンド](https://developers.cloudflare.com/workers/wrangler/commands/workers/)、[カスタムドメイン](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)。

## 増分レンダリング（#99）

`make check INCREMENTAL_RENDER=1` は生成QMDの内容と共有入力を照合し、ページ集合・Front Matter・共有設定・書誌・資産・ツールチェーンが同じで、変更が8ページ以内の場合だけ増分レンダリングする。初回、ページ追加・削除、共有入力変更、増分失敗は全生成。全記事のソース検査および生成HTMLのリンク検査は省略しない。キャッシュは `build/render-cache/` の生成物のみで、`make clean` で消去する。品質検査の同一リポジトリ・同一PR内でのみActions cacheを利用し、本番Deploymentでは使わず全生成する。新pushで同じPRの旧品質検査を取り消す。実測に基づき8ページ閾値は見直す。

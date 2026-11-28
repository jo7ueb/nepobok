# CI/CDと公開運用

## 方針

GitHub ActionsとDockerでビルド・検査し、Wranglerで既存Cloudflare WorkerのStatic Assetsへ公開する。生成物をGitに保存しない。Quality Check（quality-check.yml）はPRおよび手動実行で品質を検査し、公開しない。Deployment（deployment.yml）はtrunkのサイト関連変更またはtrunkでの手動実行だけを対象とし、同じMakefileによる検査成功後に公開する。両者の実行履歴・責務を分離する。人間のレビュー・公開可否・権利確認は機械検査とは別である。公開ブランチの保護・レビュー運用は管理者が維持する。

## 管理者の初回設定

1. Cloudflare Workers & Pages → Create → Start with Hello World! でWorker名 nepobok を作成（既存の場合は再作成しない）。
2. アカウントのAPI Tokensで名前 nepobok-deploy のトークンを発行。Specified Workersで nepobok のみを選び、Editorを付与する。Entire Account やPages Write、DNS編集は不要。
3. GitHub [Repository secrets](https://github.com/nepo-lab/nepobok/settings/secrets/actions) に CLOUDFLARE_API_TOKEN と CLOUDFLARE_ACCOUNT_ID を登録。Account IDはCloudflareのアカウント識別子でありZone IDとは異なる。値をチャットやログに貼らない。
4. 本PRのレビュー・マージ後、Deploymentのdeployジョブを確認する。失敗時はWorker名、トークン対象、シークレット名・Account IDを確認する。権限を広げて回避しない。
5. 初回公開成功後、CloudflareのWorker → Domains & routes → Add → Custom domain で nepobok.yendo.info を追加する。既存DNSとの競合を確認し、HTTPSで閲覧する。カスタムドメインはWranglerから変更しない。

## 通常の操作

- `make check`：正本の検査、fixture受入検査、正式サイトビルド、生成HTMLの内部リンク検査。
- `make deploy-check`：生成済み正式サイトをWranglerでdry run（認証不要）。
- `make deploy`：検査済み成果物を公開する管理者向け操作。事前に同じ承認済みtrunkで `make check` を実行する。認証は環境変数で渡す。通常はGitHub Actionsに任せる。
- 手動再公開：GitHub Actions → Deployment → Run workflow → trunk。古い実行を再実行してもロック取得後に最新trunkをチェックアウトする。

生成物は build/site/_site/ に限定し、デプロイ用コンテナにはこのディレクトリとwrangler.jsoncだけを読み取り専用でマウントする。Cloudflare認証情報は公開ステップでのみ渡す。既存Workerのバージョン一覧取得に失敗した場合は停止し、Workerを新規作成しない。versions uploadで新規バージョンを登録し、固有タグにより対象バージョンを指定して公開する。

## 検査範囲と限界

情報アーキテクチャに沿った必須項目、分類、来歴整合性、引用キー、PandocによるBibTeX解析、DOI/arXiv識別子、前提循環、リダイレクト、生成HTMLのリンク・アンカー、fixtureの数式・図表・検索索引を検査する。外部リンクの到達性、引用内容の妥当性、ブラウザの描画・検索精度、公開の権利・機密性は機械検査のみでは保証できない。実サイトの確認は #7 と #10 に記録する。

公式資料：[静的アセット](https://developers.cloudflare.com/workers/static-assets/)、[Workers権限](https://developers.cloudflare.com/workers/authorization/workers/)、[Wranglerコマンド](https://developers.cloudflare.com/workers/wrangler/commands/workers/)、[カスタムドメイン](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)。

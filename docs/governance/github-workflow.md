# GitHub運用規約

本規約は [AGENTS.md](../../AGENTS.md) から必要に応じて参照する。人間とAIの作業に共通するGitHub上の運用を定める。

## GitHubを正本とする：チャットでの指摘と判断の記録

**GitHubはこのリポジトリの作業記録の正本である。**
チャットは人間が指示・相談・レビューを行うための入口であり、GitHubの正本に代わるものではない。
人間がチャットとGitHubを行き来して同じ内容を再入力することを前提としない。
チャットで得た重要な指摘・要求・合意・決定をGitHubに反映することは、AIエージェントの責務である。

- リポジトリの作業に関する人間の指摘、修正要求、方針変更、承認・不承認、決定とその理由、未解決の論点を、関連する既存IssueまたはPRに記録する。
- 作業の要求・方針・完了条件に関する事項はIssueコメント、具体的な変更に対するレビュー・指摘・対応はPRコメントを基本とする。
  両方に関係する場合は主たる記録先を選び、必要に応じて相互参照する。
  関連するIssue/PRが存在しない場合は、作業の追跡に必要なときだけ新規作成し、重複したチケットを作らない。
- **Issue/PR本文はサマリーであり、原則として作成時と作業終了時にのみ記述・更新する。** 起票・PR作成時は背景、目的、範囲、完了条件を記載し、終了時は成果・結果・残課題を要約する。途中経過、追加要求、判断、仕様変更、検証結果、レビュー対応は新規コメントとして時系列に追記し、本文や過去のコメントを上書きしない。重大な誤記・機密情報への対処等の例外では、可能な範囲で理由と経緯をコメントに残す。自動生成された現在状態表示専用のコメント（CI成果物リンク等）は履歴コメントと区別し、必要に応じて更新してよい。
- 人間の指摘・決定とAIの解釈・提案を区別し、未決定事項を承認済みとして扱わない。
  意味のある発言は必要に応じて原文を引用し、簡潔に文脈・対応内容・未対応事項を記録する。
  AIによる投稿であることを明示し、人間本人の投稿や承認を偽装しない。
- 転記は別途の依頼を待つ作業ではない。
  関連する作業を進める中で適宜記録し、遅くとも当該作業の完了報告までに反映する。
  一般的な会話や細かな表現のやり取りまで逐語的に転記する必要はない。
- 体系化した知識の正本はNEPOBOKの知識コンテンツに置く。
  Issue/PRには指示・判断・対応の履歴と正本への参照を残し、知識を重複管理しない。
- 本リポジトリは公開である。未発表研究、秘密情報、個人情報、非公開の会話や資料、無関係な会話、記録先の閲覧者に共有する権限のない情報は転記しない。公開可否は [AI利用・安全規約](ai-use.md) に従う。
  記録のための権限拡大、承認の代行、作業範囲外の実行、マージ等をこの規約で正当化しない。
- GitHubへの書き込みができない場合は、未記録であることと理由を明示し、記録済みと報告しない。

## Issueによる作業管理

- 作業前に対象Issueの目的、完了条件、依存関係、担当者、既存PRを確認する。
- 新規Issueのタイトルは作業内容を簡潔に表す。`[MUST]`、`[SHOULD]`、`[WANT]`、`[Design]`、`[Phase ...]`等の分類・優先度プレフィックスを付けない。
- 要件レベルは `requirement: MUST`、`requirement: SHOULD`、`requirement: WANT`、作業種別は適切な既存ラベルで管理する。工程・期日は必要に応じてMilestoneで管理する。
- Open/Closedを問わずすべてのIssueに既存の要件レベルラベルと作業分類ラベルを1つ以上設定し、担当者を管理者の `jo7ueb` に設定する。未設定を発見したら既存の分類体系に沿って補う。根拠が不明な分類は推測しない。
- 既存Issueで扱える作業は重複起票しない。追加の作業が独立する場合はIssueを分け、依存関係を明記する。

## GitHub Flow

1. 既定ブランチの最新状態と競合する作業がないか確認し、対象Issue用の作業ブランチを作る。既定ブランチに直接変更を加えない。
2. 論理的に区切りのよい小さな変更をコミットする。無関係な変更を混ぜず、コミットメッセージには変更の意図を記す。
3. PRには対象Issueをリンクし、目的、現状、残作業を記載する。
4. 作業が進むたびにコミット・pushし、途中経過、検証結果、未確認事項、依頼にない設計判断を新規PRコメントに記録する。PR本文は作業終了時に成果・結果・残課題を要約する。

### PR state machine

| State | GitHub representation | Next actor |
| --- | --- | --- |
| `NO_PR` | PR not created | agent |
| `DRAFT` | open, draft=true | agent |
| `READY` | open, draft=false, no current human approval | human |
| `APPROVED` | open, draft=false, explicit human approval for current changes | agent |
| `MERGED` | merged=true | none |

| From | Event | Guard | Actions (ordered) | To |
| --- | --- | --- | --- | --- |
| `NO_PR` | `first_meaningful_commit` | authorized task | push; create draft PR | `DRAFT` |
| `DRAFT` | `work_progress` | not reviewable | commit; push; record progress as applicable | `DRAFT` |
| `DRAFT` | `reviewable` | substantive deliverable ready; CI status irrelevant | record changes and verification status; mark ready; request review from `jo7ueb` | `READY` |
| `READY`, `APPROVED` | `revision_start` | changes required by review or instruction | convert to draft; verify draft=true; invalidate previous approval; then start changes | `DRAFT` |
| `READY`, `APPROVED` | `question_only` | no deliverable changes | answer; record relevant discussion | unchanged |
| `READY` | `human_approval` | explicit approval of current changes by `jo7ueb` | record approval | `APPROVED` |
| `DRAFT`, `READY`, `APPROVED` | `ci_status_changed` | no independent state-transition event | report CI status as applicable | unchanged |
| `APPROVED` | `merge` | approval current; merge authorized; GitHub required checks and protections satisfied | merge; verify merged=true | `MERGED` |

- `revision_start`: formal review, PR comment or chat instruction requiring changes. If draft conversion fails, do not start editing.
- `reviewable`: no substantive incompleteness preventing human review; disclose known defects and unverified items.
- `APPROVED`: logical state derived from explicit human approval, not an additional GitHub PR status or label. Substantive changes require renewed approval.
- Review request failure: record the reason in a PR comment, mention `@jo7ueb`, and provide the PR URL.
- No duplicate state labels; no self-approval or bypass of branch protection. CI success is not human approval.

## レビューと完了

- PRには対応Issueを明示し、完了させる場合は `Closes #番号` 等を用いる。
- 検証は変更の性質に合わせる。文書なら内容・リンク・出典等を、コードやビルドなら関連するテストとビルドを確認する。実行していない検証を成功と記載しない。
- 記事・サイト表示を伴う変更は、PRのプレビューURLと対象コミットを確認し、レンダリング済み成果物も人間レビューの対象にする。プレビューが失敗・未生成の場合はその旨を明記し、必要な表示確認を済ませてからマージする。運用は [CI/CDと公開運用](../design/ci-cd.md) に従う。
- CIの成功とレビュー可能性は別である。また、CIの成功は人間の承認ではない。
- マージ後は対象Issueの状態を確認する。完了条件が満たされていない場合はクローズせず、残作業を明記する。
- 他者の変更や履歴を無断で消去・上書きしない。破壊的な操作や権限・公開設定変更は明示的な承認を得る。

## AIによる作業の記録

AIが生成・投稿するIssue/PR本文、コメント、レビュー、Milestone説明等の自由記述には、末尾に区切り線と実際の作成主体・モデル名を含む可視の署名を付ける。人間の判断を文章化した場合も署名する。リポジトリ内の管理文書等には署名を付けず、AI関与はGit・署名済みPRで追跡する。知識記事は来歴メタデータを使用する。詳細と書式は [AI利用・安全規約](ai-use.md) を正本とする。

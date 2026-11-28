# 静的サイトジェネレータの比較選定

対象: [Issue #6](https://github.com/nepo-lab/nepobok/issues/6)  
調査基準日: 2026-11-28  
状態: Quarto採用決定（2026-11-28、オーナー承認。実装検証は #7）

## 結論

Quarto を採用する。Pandoc citeproc による文献処理、数式・図表・学術文書の出版を標準機能として統合でき、Web以外の書籍・教材・PDF等への展開にも適している。Hugoは既存の採用実績が多く、オーナーが特性・運用上の勘所を把握している。時間制約を考慮し両候補の並行PoCは行わず、Quartoのみを #7 で実装・検証する。重大な要件未達が判明した場合に限り再選定する。

NEPOBOK はドキュメントツリーでも論文集でもなく、横断的な知識体系である。閲覧基盤の変更で正本を書き換えないことを最優先とする。[情報アーキテクチャ](information-architecture.md) の記事ID、YAML、Markdown/LaTeX、相対リンク、個別BibTeX、Pandoc互換引用記法を変更しない。

## 比較

凡例: 標準/設定＝標準機能または通常の設定で利用可能、拡張＝既存プラグイン等が必要、変換＝生成側のアダプタが必要。以下は公式文書からの設計評価であり、全候補を実機比較した結果ではない。

| 評価項目 | Hugo | MkDocs + Material | Docusaurus | Sphinx + MyST | Quarto |
| --- | --- | --- | --- | --- | --- |
| Markdown・YAML | 標準、ページバンドルが合う | 標準、docsツリー | Markdown/MDX、固有記法を避ける必要 | 拡張、MyST構文との境界に注意 | Pandoc Markdown、学術文書向き |
| LaTeX数式・表・SVG | 設定、MathJax/KaTeX等 | 拡張、MathJax/KaTeX等 | remark/rehype + KaTeX | MyST拡張・MathJax等 | 標準/設定 |
| 個別BibTeX・Pandoc引用 | 外部Pandocレンダラー（v0.164.0以降はciteproc対応） | Pandoc等による変換 | Pandoc等による変換 | bibtex拡張あり、引用構文の変換が必要 | citeprocを利用、集約は別処理 |
| 記事相対リンク・安定URL | ページバンドル・リンクフック、URL設定 | ディレクトリ構成・リンク変換 | slug等の設定・リンク変換 | 文書参照・URL変換 | リンク処理、正規URLへの配置確認 |
| 階層・複数分野・逆リンク | taxonomyとテンプレート、階層集約は追加 | navとタグ、階層集約は追加 | sidebars、複数分野は追加 | toctree、複数分野は追加 | listings、階層集約は追加 |
| 日本語検索 | Pagefind extended等 | Material検索のja設定 | 外部/ローカル検索拡張 | 検索あり、日本語品質・拡張確認 | 検索あり、日本語品質確認 |
| 来歴・別名・数式原文の検索 | テンプレートと検索対象の調整 | テーマ/プラグイン調整 | React/プラグイン調整 | テンプレート/拡張調整 | フィルタ/テンプレート調整 |
| 運用・保守 | 単体CLI中心、文献・検索の追加依存 | Pythonとテーマ・拡張依存 | Node・React・npm依存 | Python・複数拡張依存 | Quarto CLIと同梱Pandoc中心 |
| 静的ホスティング | public/ | site/ | build/ | HTML出力 | _site/ |

ビルド時間・メモリ・検索速度の実測は行っていない。すべて静的HTMLとして公開可能であり、実行時サーバは必須ではない。

## 判断理由とトレードオフ

- Hugo: index.md と記事内リソースの組が既存構造に合い、分類・索引の生成をテンプレートで制御できる。SSGとしての責務を限定しやすい。一方、外部Pandocレンダラーによるciteproc連携も可能だが、書誌設定やリンク処理の統合を要する。分類・URL制御・軽量性は有力な利点であり、代替候補とする。
- MkDocs: Markdown中心で小規模サイトの立ち上げが容易。Materialの日本語検索も有力。既定の単一ドキュメント階層とタグだけでは分野横断・逆リンクの要件を満たしにくく、文献処理も別途必要。代替候補。
- Docusaurus: 開発者向けの閲覧UIに強い。React/MDXの自由度に対し、今回の静的知識体系では依存と固有記法の増加を正当化しにくい。
- Sphinx: 学術的参照・技術文書の実績があるが、MyST固有の役割や指示子を正本に持ち込まずに運用する変換コストがある。
- Quarto: 採用。Pandocによる引用・数式、図表・式の自動採番、複数形式への出版、必要に応じた計算結果の再現可能な出版に強い。学術的知識を中心とするNEPOBOKの目的に適合する。一方、階層分類・正規URL・逆リンクには追加処理が必要で、日本語検索の品質は未確認。Quarto固有記法を正本に導入する場合は移植性への影響を別途判断する。

Quarto案では次の段階を基本とする。

1. 正本を読み、個別BibTeXをキー順に集約する。Quartoの標準のbibliography・citeprocを用い、記事ごとに引用と参考文献一覧を生成する。中間生成物は正本と分離する。
2. Quarto websiteの標準機能（ナビゲーション、listings、カテゴリ等）を優先する。必要に応じて生成時のメタデータ・フィルタ等で階層分類、前提・逆リンク、来歴、正規URL、旧URLを実現する。相対リンク・画像・アンカーの解決は受入試験で確認する。
3. まずQuarto標準検索を日本語の代表データで確認する。不足する場合に限りPagefind extended等を検討する。別名・タグ・LaTeX原文・文献識別子の索引化も確認する。数式の記号列が通常検索で十分に検索できるとは仮定しない。

通常の記事はコード実行なしで静的に生成する。再現可能な計算を伴う出版機能の利用は必要な記事に限定する。書籍・PDF等への展開は将来の利点であり、MVPの必須要件には追加しない。

テーマ、CSS、具体的なテンプレート、依存バージョン固定、公開・自動検査は #7・#10 で決める。独自の引用パーサや検索エンジンは作らない。SSGを変更する場合も中間生成物だけを変更する。

## 代表データによる判定

[#4 のfixture](../examples/architecture-fixture/README.md) を共通入力にする。[検証記録](../examples/ssg-selection/README.md) にPandoc単体試験と未実施項目を記載する。オーナーの決定により、Quartoによる以下の結合検証は #7 のMVP受入試験へ引き継ぐ。

- 導関数・勾配降下法が正規URLで表示され、節アンカーと相対図が解決される。
- 数式、表、引用、記事別文献一覧、来歴の表示。
- 数学/最適化と人工知能/学習から同一URLへ到達でき、逆リンク・旧URLが機能する。
- 日本語の本文、GD、英語別名、タグ、LaTeX原文、文献識別子で検索できる。
- 正本が変更されない。静的出力のみで閲覧できる。

重大な未達があり、標準機能や小規模な追加処理で解消できない場合は選定を再開し、Hugoを再評価する。並行PoCや全候補の性能測定は行わない。

## 一次資料

- Hugo: [Content formats](https://gohugo.io/content-management/formats/)、[Page resources](https://gohugo.io/content-management/page-resources/)、[Link render hooks](https://gohugo.io/render-hooks/links/)、[Taxonomies](https://gohugo.io/content-management/taxonomies/)、[Mathematics](https://gohugo.io/content-management/mathematics/)
- MkDocs: [Writing your docs](https://www.mkdocs.org/user-guide/writing-your-docs/)、Material [Math](https://squidfunk.github.io/mkdocs-material/reference/math/)、[Search](https://squidfunk.github.io/mkdocs-material/plugins/search/)
- Docusaurus: [Math equations](https://docusaurus.io/docs/markdown-features/math-equations)、[Search](https://docusaurus.io/docs/search)
- Sphinx: [MyST math](https://myst-parser.readthedocs.io/en/latest/syntax/math.html)、[sphinxcontrib-bibtex usage](https://sphinxcontrib-bibtex.readthedocs.io/en/stable/usage.html)
- Quarto: [Citations](https://quarto.org/docs/authoring/citations.html)、[Listings](https://quarto.org/docs/websites/website-listings.html)、[Website search](https://quarto.org/docs/websites/website-search.html)
- Pandoc: [User’s Guide](https://pandoc.org/MANUAL.html)
- Pagefind: [Multilingual search](https://pagefind.app/docs/multilingual/)（日本語分割はextended版）

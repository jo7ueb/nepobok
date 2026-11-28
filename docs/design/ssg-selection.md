# 静的サイトジェネレータの比較選定

対象: [Issue #6](https://github.com/nepo-lab/nepobok/issues/6)  
調査基準日: 2026-11-28  
状態: 選定案（人間の承認待ち、実装検証の残件あり）

## 結論

Hugo を第一候補とする。文献処理に Pandoc citeproc、全文検索に Pagefind extended を組み合わせる案を採用候補とする。SSG単体で全要件を満たすことは前提としない。採否は下記の代表データによる検証結果と人間のレビューに基づく。

NEPOBOK はドキュメントツリーでも論文集でもなく、横断的な知識体系である。閲覧基盤の変更で正本を書き換えないことを最優先とする。[情報アーキテクチャ](information-architecture.md) の記事ID、YAML、Markdown/LaTeX、相対リンク、個別BibTeX、Pandoc互換引用記法を変更しない。

## 比較

凡例: 標準/設定＝標準機能または通常の設定で利用可能、拡張＝既存プラグイン等が必要、変換＝生成側のアダプタが必要。以下は公式文書からの設計評価であり、全候補を実機比較した結果ではない。

| 評価項目 | Hugo | MkDocs + Material | Docusaurus | Sphinx + MyST | Quarto |
| --- | --- | --- | --- | --- | --- |
| Markdown・YAML | 標準、ページバンドルが合う | 標準、docsツリー | Markdown/MDX、固有記法を避ける必要 | 拡張、MyST構文との境界に注意 | Pandoc Markdown、学術文書向き |
| LaTeX数式・表・SVG | 設定、MathJax/KaTeX等 | 拡張、MathJax/KaTeX等 | remark/rehype + KaTeX | MyST拡張・MathJax等 | 標準/設定 |
| 個別BibTeX・Pandoc引用 | Pandocによる変換 | Pandoc等による変換 | Pandoc等による変換 | bibtex拡張あり、引用構文の変換が必要 | citeprocを利用、集約は別処理 |
| 記事相対リンク・安定URL | ページバンドル・リンクフック、URL設定 | ディレクトリ構成・リンク変換 | slug等の設定・リンク変換 | 文書参照・URL変換 | リンク処理、正規URLへの配置確認 |
| 階層・複数分野・逆リンク | taxonomyとテンプレート、階層集約は追加 | navとタグ、階層集約は追加 | sidebars、複数分野は追加 | toctree、複数分野は追加 | listings、階層集約は追加 |
| 日本語検索 | Pagefind extended等 | Material検索のja設定 | 外部/ローカル検索拡張 | 検索あり、日本語品質・拡張確認 | 検索あり、日本語品質確認 |
| 来歴・別名・数式原文の検索 | テンプレートと検索対象の調整 | テーマ/プラグイン調整 | React/プラグイン調整 | テンプレート/拡張調整 | フィルタ/テンプレート調整 |
| 運用・保守 | 単体CLI中心、文献・検索の追加依存 | Pythonとテーマ・拡張依存 | Node・React・npm依存 | Python・複数拡張依存 | Quarto CLIと同梱Pandoc中心 |
| 静的ホスティング | public/ | site/ | build/ | HTML出力 | _site/ |

ビルド時間・メモリ・検索速度の実測は行っていない。すべて静的HTMLとして公開可能であり、実行時サーバは必須ではない。

## 判断理由とトレードオフ

- Hugo: index.md と記事内リソースの組が既存構造に合い、分類・索引の生成をテンプレートで制御できる。SSGとしての責務を限定しやすい。一方、Pandoc互換引用の解決は標準機能に期待せず、文献処理を分離する必要がある。
- MkDocs: Markdown中心で小規模サイトの立ち上げが容易。Materialの日本語検索も有力。既定の単一ドキュメント階層とタグだけでは分野横断・逆リンクの要件を満たしにくく、文献処理も別途必要。代替候補。
- Docusaurus: 開発者向けの閲覧UIに強い。React/MDXの自由度に対し、今回の静的知識体系では依存と固有記法の増加を正当化しにくい。
- Sphinx: 学術的参照・技術文書の実績があるが、MyST固有の役割や指示子を正本に持ち込まずに運用する変換コストがある。
- Quarto: 最有力の代替候補。Pandocによる引用・数式・複数形式への出力に強い。知識体系の階層分類・正規URL・逆リンク・日本語検索に必要な追加処理をHugoと比較する必要がある。論文風表示を重視する場合は再評価する。

Hugo案では論理的に独立した次の段階だけを設ける。

1. 正本を読み、BibTeXをキー順に集約する。記事ごとにPandoc citeprocで引用・文献一覧を解決する。必要ならPandocで記事本文をHTML化し、相対リンクの変換はASTのリンクノード等で行う。生成時だけの中間データに限定し、原文を変更しない。
2. Hugoで記事バンドル、分類索引、前提・逆リンク、来歴、旧URLを静的ページにする。階層分類は taxonomy.yml の親子関係を参照する。PandocでHTML化する場合、HugoのMarkdownリンクフックはそのHTMLに作用しないため、リンク解決は変換段階で一元化する。
3. Pagefind extendedで完成したHTMLを索引化する。lang=jaを指定し、別名・タグ・LaTeX原文・文献識別子を索引に含める。数式の記号列が通常のトークン検索で十分に検索できるとは仮定しない。

テーマ、CSS、具体的なテンプレート、依存バージョン固定、公開・自動検査は #7・#10 で決める。独自の引用パーサや検索エンジンは作らない。SSGを変更する場合も中間生成物だけを変更する。

## 代表データによる判定

[#4 のfixture](../examples/architecture-fixture/README.md) を共通入力にする。詳細な再現手順と結果は検証記録に追記する。最低限、次を満たすことを #7 の本番実装着手前または初期検証で確かめる。

- 導関数・勾配降下法が正規URLで表示され、節アンカーと相対図が解決される。
- 数式、表、引用、記事別文献一覧、来歴の表示。
- 数学/最適化と人工知能/学習から同一URLへ到達でき、逆リンク・旧URLが機能する。
- 日本語の本文、GD、英語別名、タグ、LaTeX原文、文献識別子で検索できる。
- 正本が変更されない。静的出力のみで閲覧できる。

重大な未達があれば選定を再開する。特に文献処理と検索を別実装で過度に補う必要がある場合、Quarto案を優先して比較する。

## 一次資料

- Hugo: [Content formats](https://gohugo.io/content-management/formats/)、[Page resources](https://gohugo.io/content-management/page-resources/)、[Link render hooks](https://gohugo.io/render-hooks/links/)、[Taxonomies](https://gohugo.io/content-management/taxonomies/)、[Mathematics](https://gohugo.io/content-management/mathematics/)
- MkDocs: [Writing your docs](https://www.mkdocs.org/user-guide/writing-your-docs/)、Material [Math](https://squidfunk.github.io/mkdocs-material/reference/math/)、[Search](https://squidfunk.github.io/mkdocs-material/plugins/search/)
- Docusaurus: [Math equations](https://docusaurus.io/docs/markdown-features/math-equations)、[Search](https://docusaurus.io/docs/search)
- Sphinx: [MyST math](https://myst-parser.readthedocs.io/en/latest/syntax/math.html)、[sphinxcontrib-bibtex usage](https://sphinxcontrib-bibtex.readthedocs.io/en/stable/usage.html)
- Quarto: [Citations](https://quarto.org/docs/authoring/citations.html)、[Listings](https://quarto.org/docs/websites/website-listings.html)、[Website search](https://quarto.org/docs/websites/website-search.html)
- Pandoc: [User’s Guide](https://pandoc.org/MANUAL.html)
- Pagefind: [Multilingual search](https://pagefind.app/docs/multilingual/)（日本語分割はextended版）

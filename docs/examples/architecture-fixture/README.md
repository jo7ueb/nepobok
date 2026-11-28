# 情報アーキテクチャ検証用 fixture

このディレクトリは [設計案](../../design/information-architecture.md) の小規模な検証用データであり、公開知識の正本ではない。SSG候補にはここを仮のリポジトリルートとして与える。分類語彙は例に必要な部分集合のみ。

| 確認項目 | 期待結果 |
| --- | --- |
| 複数分類 | gradient-descent は数学/最適化と人工知能/学習の両方から同一URLに到達 |
| 前提と逆リンク | derivative → gradient-descent の逆参照、前提循環なし |
| URL・節 | /knowledge/derivative/#definition と旧ID steepest-gradient-example の解決 |
| 表示 | インライン式、独立式、表、相対SVG、BibTeX引用キーの解決・記事別文献一覧 |
| 検索 | 勾配降下法、GD、gradient descent、数値最適化、LaTeX原文で該当記事を発見 |
| 来歴 | 初稿AI、執筆・編集AI、ChatGPT (GPT-6.2) を表示 |

書誌の検証では references/ の各 .bib に1エントリがあること、ファイル名と引用キーの一致、キー重複・DOI/arXiv重複の検出、未解決引用の検出、キー順の集約を確認する。集約物は生成し、正本には含めない。

来歴の境界値検証は以下の組み合わせを使う。実記事の人間関与を捏造せず、テスト入力としてのみ扱う。

| initial_creation | human_contribution | AI配列 | 期待 |
| --- | --- | --- | --- |
| human | true | 空 | 有効 |
| ai | false | 1件 | 有効 |
| ai | true | 1件 | 有効・共同編集 |
| human | true | 1件 | 有効・共同編集 |
| collaborative | true | 1件 | 有効 |
| collaborative | false | 1件 | 無効 |
| ai | false | 空 | 無効 |
| human | false | 1件 | 無効 |
| ai | false | toolあり、model null | 有効・モデル不明表示 |
| ai | false | 同じtool/model 2件 | 無効 |

文献は著者公式サイト・出版社書誌で存在を確認した。本文は独自の数学例で、書籍全体の精読は行っていない。実際のレンダリング・検索・自動検査は #6・#7・#10 の受入試験とする。

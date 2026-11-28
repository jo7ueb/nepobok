# SSG選定の代表データ検証

[選定案](../../design/ssg-selection.md) の検証記録。入力は [#4 のfixture](../architecture-fixture/README.md) を利用する。専用コンテンツを別に管理しない。

## 実行済み: Pandocによる本文・文献処理

2026-11-28、Pandoc 3.1.11.1。GitHubから取得した2記事・BibTeXの内容を一時環境へ転記して実行した。リポジトリの直接cloneはネットワーク制限で不可。HTML断片を解析し、次の10項目が成立した。ブラウザ描画やSSGの実行とは区別する。

再現コマンド（リポジトリルートから、Bash）:

```bash
set -eu
cd docs/examples/architecture-fixture
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
for id in gradient-descent derivative; do
  pandoc -f markdown -t html5 --mathjax --citeproc \
    --bibliography=references/boyd2004convex.bib \
    --fail-if-warnings "content/articles/$id/index.md" -o "$out/$id.html"
done
# HTML断片の確認（ブラウザ表示の検証ではない）
grep -q 'class="math inline"' "$out/gradient-descent.html"
grep -q 'class="math display"' "$out/gradient-descent.html"
grep -q '<table>' "$out/gradient-descent.html"
grep -q 'src="figures/descent.svg"' "$out/gradient-descent.html"
grep -q 'href="../derivative/index.md#definition"' "$out/gradient-descent.html"
grep -q 'id="definition"' "$out/derivative.html"
grep -q 'data-cites="boyd2004convex"' "$out/gradient-descent.html"
grep -q 'id="ref-boyd2004convex"' "$out/gradient-descent.html"
! grep -q 'id="refs"' "$out/derivative.html"
grep -Fq '\eta' "$out/gradient-descent.html"
```

実行時は同じ10条件をPythonのHTML解析器で検査した。上記は等価な簡易再現手順。両記事のPandoc終了コードは0、警告なし、10/10成立。

| 確認 | 結果 |
| --- | --- |
| インライン数式、独立数式 | HTMLのmath inline/displayクラスを確認 |
| 表 | table要素あり |
| SVG相対パス | img srcが保持された。画像実体の配信は未確認 |
| 記事相対リンク | 元の相対リンクが保持された。正規URLへの変換は未実装 |
| 明示アンカー | 導関数のdefinitionアンカー保持 |
| 引用 | data-cites=boyd2004convex、Boyd and Vandenberghe 2004 |
| 記事別参考文献 | ref-boyd2004convexあり、書誌・URLが出力された |
| 未引用記事 | 文献一覧なし |
| LaTeX原文 | etaの制御綴を含む原文が保持された |

## 未実行: SSG・検索の結合検証

実行環境にはHugo、MkDocs、Docusaurus、Sphinx、Quarto、Pagefindがなく、外部ネットワークの名前解決ができないため追加導入できなかった。従って候補の比較は公式文書による確認であり、Hugoの採用は暫定とする。以下は次の検証で確認すべき具体的な手順・判定基準であり、実行済みではない。

1. HugoとPandoc、Pagefind extendedを固定バージョンで用意する。fixtureを一時ディレクトリにコピーし、記事を /knowledge/<id>/ に生成する。Pandocの出力は中間生成物とし、必要な本文リンクをAST等で変換する。オリジナルのMarkdownやBibTeXは編集しない。
2. Hugoの最小テンプレートで分類索引・記事ページ・来歴・前提/逆リンク・旧URLを作る。taxonomy.yml を用い、数学/最適化と人工知能/学習の両方から同じ勾配降下法のURLへ辿れること、親分類からも辿れることを確認する。
3. ローカルHTTPサーバで配信し、/knowledge/derivative/#definition、相対SVG、旧ID steepest-gradient-example の転送、数式の実表示と文献一覧を確認する。来歴が初稿AI、執筆・編集AI、ChatGPT (GPT-6.2) と表示されることを確認する。
4. Pagefind extendedで索引を生成し、lang=jaのページで勾配降下法、本文中の語、GD、gradient descent、数値最適化、LaTeX原文、boyd2004convex等の文献識別子を実際に検索する。必要に応じて明示的な検索用メタデータや数式検索の補助を検討する。記号列の検索性能は未確認。
5. 一時出力を削除し、正本に変更がないことを確認する。生成物のみでホスティング可能か確認する。

結合検証が終わるまでは #6 の全完了条件を満たしたとは扱わない。#7 の初期スパイクと共通化できるが、採否を確定する前に未達項目を明示し、重大な未達があればQuarto等を再評価する。CI/CDの常設は #10 の範囲とする。

---
schema_version: 2
id: character-encoding
title: "文字符号化"
summary: "文字・符号位置・バイト列を区別し、ASCIIとUnicodeの関係を理解する。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [character encoding, Unicode, ASCII, UTF-8]
prerequisites: [digital-representation]
concept:
  definition: "文字符号化は文字を符号位置やバイト列へ対応付ける規約。"
  significance: "異なるシステム間で文字の意味を保持して交換するために必要となる。"
  scope: "符号位置、エンコードされたバイト数、画面上の字形や利用者が認識する文字数は一致しない場合がある。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 文字の意味と格納形式

文字 A はASCIIで16進数41（10進数65）に対応する。これを8ビットで保存すると01000001となる。データを文字として読むか数値として読むかは符号化規約と型による。ASCIIは7ビットの符号体系であり、現代のUTF-8ではASCII範囲を同じ1バイトで表す [@unicode-utf-faq]。

Unicodeは文字に符号位置を割り当てる体系で、UTF-8はUnicodeの値を可変長のバイト列として符号化する方式である。例えば U+3042（あ）はUTF-8で E3 81 82 の3バイトとなる。UTF-16やUTF-32は同じUnicodeの値に異なる格納形式を与える。UnicodeとUTF-8を同義語として扱わない。

## 実装上の注意

Shift_JIS、EUC-JP、ISO-2022-JPなど既存の符号化方式もあり、誤った方式で復号すると文字化けする。UTF-8を1バイト単位で任意に切断すると不正な符号列になり得る。また結合文字を含む場合、人間が1文字と認識する単位と符号位置数が異なる。データ交換では文字コードの明示、入力検証、文字列処理の単位の選択が必要になる [@unicode-utf-faq]。

## 関連知識

[ビットとディジタル表現](digital-representation.md)の具体例である。[サブワードトークン化](../../artificial-intelligence/foundation-models/language/subword-tokenization.md)はモデルへの入力単位への変換であり、文字コードそのものとは役割が異なる。

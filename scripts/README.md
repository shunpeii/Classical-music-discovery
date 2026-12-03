# Maintenance scripts

## フォルダ構成

```text
scripts/
├── content/        # 編集用データの検証・配信用JSON生成
├── concerts/       # 公演の取得・抽出・検証・公開データ作成
├── portraits/      # 作曲家の肖像画取得
├── config/         # 取得元や候補URLのJSON設定
├── diagnostics/    # 調査・検証結果（既存の保存先を維持）
├── tests/          # Pythonのユニットテスト
├── paths.py        # リポジトリ・設定・診断結果のパス定義
└── requirements.txt
```

## 実行方法

Node.js 22.6以上とPython 3.12を使用し、すべてリポジトリのルートで実行します。
公演検証は生成済みマスターを読むため、実行前に `npm run content:build` を実行してください。
ファイルを直接実行する代わりに `python -m scripts.…` を使用してください。

```sh
npm run content:build
python -m pip install -r scripts/requirements.txt
python -m unittest discover -s scripts/tests -t . -p "test_*.py"
```

| 用途                               | コマンド                                      | 主な出力・更新先                                         |
| ---------------------------------- | --------------------------------------------- | -------------------------------------------------------- |
| 承認済み設定から公演取得           | `python -m scripts.concerts.scrape`           | `public/data/concerts/`                                  |
| 候補サイトの調査                   | `python -m scripts.concerts.probe_sources`    | `scripts/diagnostics/latest.json`                        |
| NHK交響楽団の検証                  | `python -m scripts.concerts.validate_nhk`     | `scripts/diagnostics/nhk-validation.json`                |
| その他サイトの検証                 | `python -m scripts.concerts.validate_sites`   | `scripts/diagnostics/sites-validation.json`              |
| 検証結果から公演データ作成         | `python -m scripts.concerts.publish_concerts` | `public/data/concerts/`                                  |
| ライセンス条件を満たす肖像画の取得 | `python -m scripts.portraits.fetch_portraits` | `public/images/composers/`、`content/composers/`の編集元 |

肖像画の取得には別途 `python -m pip install Pillow` が必要です。
Windowsで `Asia/Tokyo` のタイムゾーンデータが見つからない場合は `python -m pip install tzdata` を実行してください。
取得・検証コマンドは外部サイトへアクセスします。公演データ作成は保存済みの診断結果を使用します。
テストは外部サイトへのアクセスや公開データの更新を行いません。

設定は `config/sources.json`（汎用取得）、`config/candidates.json`（調査候補）、
`config/portrait_sources.json`（肖像画取得元）に分けています。
汎用取得は `--config` で別の設定ファイルも指定できます。

## Daily scraping

Sources are deliberately empty until terms, robots.txt and actual HTML selectors are verified. Each source requires id, url, approved, item, title, date, link, venue and area. CSS selectors must be verified against the actual site. A failed source retains its previous future events. If every source fails, the current snapshot is preserved. No demo events are carried into a real snapshot. Schedule on a local machine using cron or Task Scheduler after verification.

## Extraction configuration

Set methods to an ordered list of jsonld, css, api, rss. JSON-LD reads Event/MusicEvent. CSS uses selectors.item and field selectors (string or {css,attr}). API uses itemsPath and fields mapping to dotted keys. RSS uses fields mapping to selectors; date must be an actual event date, not publication date. Each source must supply area and venue defaults if not extracted. Use the final URL without redirects. Only approve sources after checking actual extraction and access conditions. No browser automation or custom adapter is enabled yet.

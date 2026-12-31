# PULO THEME FOR HFS 3 — 青霧 琥珀 海藍 冷灰 璃窗介面 Pulo 4c Theme

![預覽圖 1](screenshots/1.png)
![預覽圖 2](screenshots/2.png)
![預覽圖 3](screenshots/3.png)
![預覽圖 4](screenshots/4.png)

[![HFS Version](https://img.shields.io/badge/HFS-3.0%2B-blue.svg)](https://github.com/rejetto/hfs)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](https://github.com/pulobox/hfs-pulo-4c-theme/releases/tag/v1.0.0)
[![License](https://img.shields.io/badge/license-MIT-lightgrey.svg)](https://opensource.org/licenses/MIT)

[繁體中文](#繁體中文) | [English](#english)

---

## 繁體中文  hfs3 後台搜尋 pulo 就可找到下載.

- **GitHub 儲存庫**：<https://github.com/pulobox/hfs-pulo-4c-theme>
- **v1.0.0 發佈頁面**：<https://github.com/pulobox/hfs-pulo-4c-theme/releases/tag/v1.0.0>
- **後台搜尋安裝**：可在 HFS 3 後台外掛搜尋 `pulo` 下載安裝

**Pulo 4c Theme（Pulo 4-Color Theme）** 是一款專為 **HFS 3 (HTTP File Server 3)** 打造的四色系璃窗主題外掛（版本 **v1.0.0**）。內建 **青霧（Mist）、琥珀（Amber）、海藍（Deep Teal）、冷灰（Cool Gray）** 四套配色，並整合磚／列快速切換、三通道無段縮放、拖曳框選、內建右鍵檔案選單、單一篩選列與手機端防遮罩鎖死等強化功能，兼顧桌機與行動裝置的操作體驗。

### 核心亮點

- **四色系璃窗介面與燈箱切換（預設青霧）**：底部工具列左側內建色系按鈕，**短按**依序輪換四色，**長按（或右鍵）**開啟四色直選燈箱；主列表、搜尋與篩選列、剪貼簿列、對話框與通知浮卡皆同步變色，並自動記憶最後選擇的色系。
- **頂欄「磚／列」切換鈕與統計重排**：頂部導覽右側新增綠色發光檢視切換鈕（中英文介面皆自動靠右對齊），並將 `#folder-stats` 移至最右側統一呈現「目錄數, 檔案數, 容量」，自動記憶上次的檢視模式。
- **雙模式三通道無段縮放＋浮動徽章**：磁磚模式與列表模式各自獨立記憶縮放比例，會依螢幕寬度自動增減欄數且不影響上下功能列與瀏覽器縮放。桌機支援 **`Ctrl + 滾輪`** 與 **`按住右鍵 + 滾輪`**；手機與平板支援 **雙指捏合**，並顯示跟隨目前色系的浮動提示徽章（`#pulo-zoom-badge`）。
- **滑鼠拖曳框選與 Esc 快捷退出**：主區新增 **滑鼠左鍵拖曳框選**（重複框選或選取模式下點擊項目皆可切換勾選）；在色系面板、彈出對話框、浮動選單或選取模式下，均可按 **`Esc`** 依序關閉或取消。
- **內建右鍵檔案選單（免另掛外掛）**：在目錄或檔案項目上按右鍵會直接開啟 HFS 檔案選單；在空白處按右鍵則保留瀏覽器原生選單（按住 `Shift` / `Alt` / `Ctrl` 鍵也可暫時放行原生選單）。
- **自訂資料夾圖示與縮圖／圖示分流**：後台外掛設定可選擇本機圖片作為資料夾圖示（透過 `/?puloFolderIcon=1` 提供，留空則沿用 HFS 3 內建圖示，並自動清除重複圖示）。磁磚圖片縮圖呈現圓角滿版卡片，`.exe` 與常用 Windows 檔案圖示則保持完整比例不裁切。
- **單一篩選列、剪貼簿列固定與通知優化**：選取模式下自動將單一 `#filter-bar` 固定在底欄上方，剪貼簿列（`#clipBar`）則會疊於篩選列上方；通知浮卡（Toast）與純結果通知視窗會在 **2.5 秒後自動消失**（點擊亦可立即關閉），並附帶四色系打勾框弧線動畫，登入／登出通知會自動帶入帳號名稱。
- **手機端保護與穩定性強化**：針對桌機、平板、手機分層適配，內建多層對話框避讓、開啟時鎖定背景捲動、殘留遮罩自動解鎖與多餘橫線清理。

### 使用提醒

- 磁磚大圖模式建議搭配 **Sharp Thumbnails** 等縮圖外掛使用，圖片會以圓角卡片方式顯示。
- 若同時啟用 **file-icons** 外掛，建議**不要**再為 `jpg`、`png`、`webp` 等圖片副檔名掛載圖示，以免與縮圖顯示衝突；`txt`、`msi`、`exe` 等其他應用檔案則可正常搭配。

### 檔案結構

```text
hfs/
└── plugins/
    └── pulo-4c-theme/           # 外掛目錄（名稱依實際放置資料夾為準）
        ├── plugin.js            # 外掛資訊、資料夾圖示設定與 /?puloFolderIcon=1 路由
        └── public/
            ├── client.js        # 四色切換、縮放、拖曳框選、右鍵選單、篩選列與手機防護
            └── style.css        # 四色系璃窗樣式、磁磚/列表排版與多裝置響應
```

---

## English Search for "pulo" in the HFS3 backend to find the download.

- **GitHub Repository**: <https://github.com/pulobox/hfs-pulo-4c-theme>
- **v1.0.0 Release**: <https://github.com/pulobox/hfs-pulo-4c-theme/releases/tag/v1.0.0>
- **Admin Plugin Search**: Search for `pulo` in the HFS 3 Admin plugin manager to download and install

**Pulo 4c Theme (Pulo 4-Color Theme)** is a 4-color glassmorphism theme plugin built for **HFS 3 (HTTP File Server 3)** (**v1.0.0**). It includes four color palettes—**Mist**, **Amber**, **Deep Teal**, and **Cool Gray**—along with enhancements such as quick tiles/list switching, 3-channel stepless zooming, drag-to-select, a built-in right-click file menu, a single filter bar, and mobile overlay lock protection for a balanced desktop and mobile experience.

### Key Highlights

- **4-Color Glass UI & Popover Switcher (Mist by default)**: A built-in theme button on the left side of the bottom toolbar lets you cycle through all four themes on a **short press**, or open the 4-color picker popover on a **long press (or right-click)**. The main list, search/filter bar, clipboard bar, dialogs, and toast cards update together and automatically remember your last selected theme.
- **Top-Bar View Toggle & Reordered Stats**: Adds a glowing green view toggle button on the right side of the top navigation bar (aligned to the far right in both Chinese and English UIs) and moves `#folder-stats` to the far right with a unified `folders, files, size` format while remembering the last view mode.
- **Dual-Mode 3-Channel Stepless Zoom & Floating Badge**: Tile and list modes remember their zoom levels independently, adjusting column counts to fit the viewport width without affecting toolbars or browser zoom. Desktop supports **`Ctrl + Wheel`** and **`Right-Click Hold + Wheel`**; phones and tablets support **pinch-to-zoom**, with a floating badge (`#pulo-zoom-badge`) matching the active theme.
- **Mouse Drag-to-Select & Esc Quick Exit**: Adds **left-click drag-to-select** in the main area (re-dragging or clicking items in selection mode toggles checkboxes); pressing **`Esc`** closes or cancels the theme popover, dialogs, floating menus, or selection mode in order.
- **Built-In Right-Click File Menu (No Extra Plugin Required)**: Right-clicking a folder or file opens the HFS file menu directly, while right-clicking empty space keeps the native browser menu (holding `Shift` / `Alt` / `Ctrl` also passes through to the native menu).
- **Custom Folder Icons & Thumbnail / Icon Routing**: Admin plugin settings allow selecting a local image as the folder icon (served via `/?puloFolderIcon=1`; leaving it blank falls back to HFS 3's built-in icon and removes duplicate icons automatically). Tile image thumbnails render as rounded full-bleed cards, while `.exe` and common Windows file icons keep their full aspect ratio without cropping.
- **Single Filter Bar, Pinned Clipboard Bar & Toast Polish**: In selection mode, a single `#filter-bar` is pinned above the bottom bar, and the clipboard bar (`#clipBar`) stacks above the filter bar. Toast cards and pure result notification dialogs **auto-dismiss after 2.5 seconds** (or immediately on click) with a 4-theme checkmark arc animation, and login/logout toasts automatically include the username.
- **Mobile Protection & Stability**: Layered adaptation across desktop, tablet, and mobile with multi-dialog avoidance, background scroll locking while open, automatic stale-overlay unlocking, and cleanup of stray horizontal rules.

### Notes

- For large-tile mode, pairing with a thumbnail plugin such as **Sharp Thumbnails** is recommended so images display as rounded cards.
- If you also enable the **file-icons** plugin, avoid assigning icons to image extensions such as `jpg`, `png`, or `webp` to prevent conflicts with thumbnails; other application files like `txt`, `msi`, and `exe` work normally.

### File Structure



```text
hfs/
└── plugins/
    └── pulo-4c-theme/           # Plugin directory (name may vary by folder)
        ├── plugin.js            # Plugin metadata, folder icon config & /?puloFolderIcon=1 route
        └── public/
            ├── client.js        # Theme switcher, zoom, drag select, context menu, filter bar & mobile guards
            └── style.css        # 4-color glass styles, tile/list layo
```
test updata

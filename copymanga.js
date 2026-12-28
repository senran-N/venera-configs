/**
 * 拷貝漫畫 (CopyManga) —— Venera 漫畫源 (免登錄公開瀏覽/閱讀優先)
 *
 * 2026-12-29 真站實測記錄:
 * 1) API 節點分兩類，能力不同，必須分線路使用:
 *    - 內容/瀏覽節點 (DEFAULT_CONTENT_HOSTS): api.manga2026.xyz, api.2024manga.com, mapi.*, www.manga2026.online 等。
 *      配 platform:1 / version:2024.4.28 / webp:1 / x-requested-with:com.manga2020.app 請求頭,
 *      首頁 homeIndex / 列表 comics / 排行榜 ranks / 搜索 search/comic / 詳情 comic2 /
 *      分組目錄 group/{g}/chapters / 章節圖片 chapter/{uuid} 全部 HTTP 200 且數據完整。
 *      官方 api.mangacopy.com 等對 comic2/chapter 會回「假成功」空 results:{} 或 code:210, 不作內容主線路。
 *    - 官方移動端節點 (DEFAULT_COMMENT_HOSTS): api.mangacopy.com, api.copy202601.com 等 6 個節點。
 *      配 region:1 / User-Agent:COPY/3.0.0 / version:<最新版, 自動讀 appVersion/last> / source:copyApp /
 *      referer:com.copymanga.app-3.0.0 (不帶 platform 頭) 可正常讀取公開評論 /api/v3/comments。
 *      登錄接口目前對非官方客戶端直接風控 210, 因此本版不開放登錄入口, 專注穩定的免登錄瀏覽閱讀。
 * 2) 圖片 URL: 形如 https://.../001.jpg.h1500x.webp, 替換檔位數字為 800/1200/1500 即可,
 *    實測 200 image/webp, 支持 Referer 頭。chapter2 有 words 排序數組時按 words 排序; chapter 原序即正序。
 * 3) 分類篩選: theme 與 region(0日漫/1韓漫/2美漫) 已實測生效; status/top 已被服務端忽略, 不放無效篩選。
 * 4) 題材列表來自官網 /filter 真實提取的 69 個題材 (name -> path_word), 支持標籤/作者點擊跳轉。
 */

class CopyManga extends ComicSource {
    name = "拷貝漫畫"
    key = "copymanga"
    version = "1.0.0"
    minAppVersion = "1.6.0"
    url = "https://cdn.jsdelivr.net/gh/senran-N/venera-configs@main/copymanga.js"

    static DEFAULT_APP_VERSION = "3.1.2"
    static UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36 Edg/141.0.0.0"
    static IMG_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

    static DEFAULT_CONTENT_HOSTS = [
        "api.manga2026.xyz",
        "api.2024manga.com",
        "mapi.hotmangasg.com",
        "mapi.hotmangasd.com",
        "mapi.hotmangasf.com",
        "mapi.elfgjfghkk.club",
        "mapi.fgjfghkkcenter.club",
        "mapi.fgjfghkk.club",
        "www.manga2026.online",
    ]

    static DEFAULT_COMMENT_HOSTS = [
        "api.mangacopy.com",
        "api.copy202601.com",
        "api.2026copy.com",
        "api.copy3000.com",
        "api.copy4000.com",
        "api.copy5000.com",
    ]

    static WEB_URLS = [
        "https://mangacopy.com",
        "https://2026copy.com",
        "https://copy3000.com",
        "https://www.copy20.com",
        "https://www.copy7000.com",
    ]

    static BUILTIN_THEMES = [
        { name: "愛情", value: "aiqing" },
        { name: "歡樂向", value: "huanlexiang" },
        { name: "冒險", value: "maoxian" },
        { name: "百合", value: "baihe" },
        { name: "奇幻", value: "qihuan" },
        { name: "校园", value: "xiaoyuan" },
        { name: "科幻", value: "kehuan" },
        { name: "東方", value: "dongfang" },
        { name: "耽美", value: "danmei" },
        { name: "TL", value: "teenslove" },
        { name: "格鬥", value: "gedou" },
        { name: "轻小说", value: "qingxiaoshuo" },
        { name: "生活", value: "shenghuo" },
        { name: "其他", value: "qita" },
        { name: "悬疑", value: "xuanyi" },
        { name: "萌系", value: "mengxi" },
        { name: "神鬼", value: "shengui" },
        { name: "职场", value: "zhichang" },
        { name: "治愈", value: "zhiyu" },
        { name: "节操", value: "jiecao" },
        { name: "四格", value: "sige" },
        { name: "搞笑", value: "gaoxiao" },
        { name: "魔幻", value: "mohuan" },
        { name: "長條", value: "changtiao" },
        { name: "竞技", value: "jingji" },
        { name: "舰娘", value: "jianniang" },
        { name: "伪娘", value: "weiniang" },
        { name: "热血", value: "rexue" },
        { name: "美食", value: "meishi" },
        { name: "惊悚", value: "jingsong" },
        { name: "性转换", value: "xingzhuanhuan" },
        { name: "励志", value: "lizhi" },
        { name: "音乐舞蹈", value: "yinyuewudao" },
        { name: "後宮", value: "hougong" },
        { name: "侦探", value: "zhentan" },
        { name: "彩色", value: "COLOR" },
        { name: "AA", value: "aa" },
        { name: "异世界", value: "yishijie" },
        { name: "穿越", value: "chuanyue" },
        { name: "历史", value: "lishi" },
        { name: "机战", value: "jizhan" },
        { name: "战争", value: "zhanzheng" },
        { name: "都市", value: "dushi" },
        { name: "重生", value: "chongsheng" },
        { name: "C102", value: "comiket102" },
        { name: "生存", value: "shengcun" },
        { name: "恐怖", value: "kongbu" },
        { name: "C103", value: "comiket103" },
        { name: "武侠", value: "wuxia" },
        { name: "C104", value: "comiket104" },
        { name: "C100", value: "comiket100" },
        { name: "C101", value: "comiket101" },
        { name: "C99", value: "comiket99" },
        { name: "C105", value: "comiket105" },
        { name: "C97", value: "comiket97" },
        { name: "宅系", value: "zhaixi" },
        { name: "C106", value: "comiket106" },
        { name: "C96", value: "comiket96" },
        { name: "C107", value: "comiket107" },
        { name: "C108", value: "comiket108" },
        { name: "转生", value: "zhuansheng" },
        { name: "C98", value: "C98" },
        { name: "C95", value: "comiket95" },
        { name: "FATE", value: "fate" },
        { name: "無修正", value: "Uncensored" },
        { name: "仙侠", value: "xianxia" },
        { name: "LoveLive", value: "loveLive" },
        { name: "雜誌附贈寫真集", value: "zazhifuzengxiezhenji" },
        { name: "遊戲", value: "youxi" },
    ]

    // 標籤名 -> theme path_word / 作者名 -> author path_word 緩存
    _themeMap = {}
    _authorMap = {}
    _uuidCache = {}

    // ============================== 基礎工具 ==============================

    get webUrl() {
        let u = this.loadSetting("web_url")
        if (typeof u !== "string" || !u.startsWith("http")) u = "https://mangacopy.com"
        return u.replace(/\/+$/, "")
    }

    get imageQuality() {
        let q = String(this.loadSetting("image_quality") || "1500")
        if (["800", "1200", "1500"].indexOf(q) < 0) q = "1500"
        return q
    }

    _contentHosts() {
        try {
            let saved = this.loadData("contentHosts")
            if (Array.isArray(saved) && saved.length > 0) return saved.filter((h) => typeof h === "string" && h.length > 0)
        } catch (e) { /* ignore */ }
        return CopyManga.DEFAULT_CONTENT_HOSTS.slice()
    }

    _commentHosts() {
        try {
            let saved = this.loadData("commentHosts")
            if (Array.isArray(saved) && saved.length > 0) return saved.filter((h) => typeof h === "string" && h.length > 0)
        } catch (e) { /* ignore */ }
        return CopyManga.DEFAULT_COMMENT_HOSTS.slice()
    }

    _appVersion() {
        try {
            let v = this.loadData("appVersion")
            if (typeof v === "string" && v.trim().length > 0) return v.trim()
        } catch (e) { /* ignore */ }
        return CopyManga.DEFAULT_APP_VERSION
    }

    _contentHeaders() {
        return {
            "User-Agent": CopyManga.UA,
            "platform": "1",
            "version": "2024.4.28",
            "webp": "1",
            "accept": "application/json",
            "x-requested-with": "com.manga2020.app",
        }
    }

    _mobileHeaders() {
        return {
            "webp": "1",
            "region": "1",
            "User-Agent": "COPY/3.0.0",
            "version": this._appVersion(),
            "source": "copyApp",
            "referer": "com.copymanga.app-3.0.0",
            "accept": "application/json",
        }
    }

    _orderedHosts(list) {
        let out = []
        for (let h of list) {
            if (h && typeof h === "string" && out.indexOf(h) < 0) out.push(h)
        }
        return out
    }

    _contentHostList() {
        let hosts = this._contentHosts()
        let settingHost = this.loadSetting("content_host")
        let ordered = this._orderedHosts(hosts)
        if (settingHost && settingHost !== "auto" && ordered.indexOf(settingHost) >= 0) {
            ordered = [settingHost, ...ordered.filter((h) => h !== settingHost)]
        }
        return ordered
    }

    /**
     * 跨節點請求 API JSON:
     * - HTTP 非 200 / 非 JSON / code!=200 (含 210 風控) / check 不通過 自動切換下一個節點
     * - check 返回 true: 數據完整; 返回 "empty": 結構有效但為空 (僅作最後兜底, 防止假空響應); false: 不匹配
     * - 成功節點記憶到 lastKey (若提供)
     */
    async _fetchApi(hosts, path, headers, check, lastKey) {
        let ordered = this._orderedHosts(hosts)
        if (lastKey) {
            let last = null
            try { last = this.loadData(lastKey) } catch (e) { /* ignore */ }
            if (last && ordered.indexOf(last) >= 0) {
                ordered = [last, ...ordered.filter((h) => h !== last)]
            }
        }
        let lastError = null
        let emptyResult
        for (let i = 0; i < ordered.length; i++) {
            let host = ordered[i]
            try {
                let res = await Network.get("https://" + host + path, headers)
                if (!res || res.status !== 200) {
                    lastError = "HTTP " + (res ? res.status : "?")
                    continue
                }
                let j = null
                try { j = JSON.parse(res.body) } catch (e) { lastError = "Invalid JSON"; continue }
                if (!j || (j.code !== undefined && Number(j.code) !== 200)) {
                    lastError = (j && (j.message || j.errorMsg)) ? String(j.message || j.errorMsg) : ("code " + (j && j.code))
                    continue
                }
                if (j.results === undefined || j.results === null) {
                    lastError = "Empty results"
                    continue
                }
                let st = check ? check(j.results) : true
                if (st === true) {
                    if (i !== 0 && lastKey) {
                        try { this.saveData(lastKey, host) } catch (e) { /* ignore */ }
                    }
                    return j.results
                }
                if (st === "empty" && emptyResult === undefined) emptyResult = j.results
                lastError = "Empty data"
            } catch (e) {
                lastError = (e && e.message) ? e.message : String(e)
            }
        }
        if (emptyResult !== undefined) return emptyResult
        throw new Error(lastError || this.translate("API 線路暫不可用"))
    }

    _normCover(u) {
        if (!u || typeof u !== "string") return ""
        if (u.indexOf("//") === 0) return "https:" + u
        return u
    }

    _mapImageUrl(url) {
        if (!url) return ""
        let u = String(url)
        if (u.indexOf("//") === 0) u = "https:" + u
        let q = this.imageQuality
        if (/[ch]\d+x\.webp(\?.*)?$/i.test(u)) {
            return u.replace(/([ch])\d+x\.webp(\?.*)?$/i, "$1" + q + "x.webp$2")
        }
        if (/\d+x\.webp(\?.*)?$/i.test(u)) {
            return u.replace(/\d+x\.webp(\?.*)?$/i, q + "x.webp$1")
        }
        return u
    }

    parseComic(item) {
        if (!item) return null
        let c = (item["comic"] && typeof item["comic"] === "object") ? item["comic"] : item
        let id = c["path_word"]
        if (id === undefined || id === null || String(id) === "") return null
        id = String(id)

        let author = ""
        if (Array.isArray(c["author"]) && c["author"].length > 0) {
            let a = c["author"][0]
            author = typeof a === "string" ? a : (a && a.name ? String(a.name) : "")
        } else if (typeof c["author"] === "string") {
            author = c["author"]
        }

        let tags = []
        if (Array.isArray(c["theme"])) {
            for (let t of c["theme"]) {
                let name = typeof t === "string" ? t : (t && t.name ? String(t.name) : "")
                if (name) tags.push(name)
            }
        }

        let desc = ""
        if (item["sort"] !== undefined && item["sort"] !== null) {
            let rise = Number(item["rise_sort"]) || 0
            let arrow = rise > 0 ? "▲" : (rise < 0 ? "▽" : "-")
            let pop = Number(item["popular"] !== undefined ? item["popular"] : (c["popular"] || 0))
            desc = "#" + item["sort"] + " " + arrow + " · 人氣 " + (pop >= 10000 ? (pop / 10000).toFixed(1) + "W" : pop)
        } else if (c["datetime_updated"]) {
            desc = String(c["datetime_updated"]).slice(0, 10)
        } else if (item["datetime_created"]) {
            desc = String(item["datetime_created"]).slice(0, 10)
        }

        return new Comic({
            id: id,
            title: c["name"] || "",
            subtitle: author || undefined,
            cover: this._normCover(c["cover"]),
            tags: tags,
            description: desc,
        })
    }

    _parseComicList(list) {
        let out = []
        if (!Array.isArray(list)) return out
        for (let e of list) {
            try {
                let c = this.parseComic(e)
                if (c && c.id) out.push(c)
            } catch (e) { /* skip */ }
        }
        return out
    }

    _maxPage(total, limit) {
        let t = Number(total) || 0
        return t > 0 ? Math.max(1, Math.ceil(t / limit)) : 1
    }

    async _fetchGroupChaptersPage(id, groupPath, offset) {
        let url = `/api/v3/comic/${encodeURIComponent(id)}/group/${encodeURIComponent(groupPath)}/chapters?limit=100&offset=${offset}&_update=true`
        return await this._fetchApi(
            this._contentHostList(),
            url,
            this._contentHeaders(),
            (res) => (Array.isArray(res.list) && typeof res.total === "number") ? (res.list.length > 0 ? true : "empty") : false,
            "lastContentHost"
        )
    }

    async init() {
        try {
            await this._refreshAppVersion()
        } catch (e) { /* 使用默認/緩存版本 */ }
    }

    async _refreshAppVersion() {
        let hosts = this._commentHosts()
        for (let h of hosts.slice(0, 3)) {
            try {
                let res = await Network.get("https://" + h + "/api/v3/system/appVersion/last", this._mobileHeaders())
                if (res.status !== 200) continue
                let j = JSON.parse(res.body)
                let v = j && j.results && j.results.android && j.results.android.version
                if (typeof v === "string" && v.trim().length > 0) {
                    this.saveData("appVersion", v.trim())
                    return v.trim()
                }
            } catch (e) { /* next */ }
        }
        return null
    }

    // ============================== 探索頁 ==============================

    explore = [
        {
            title: "拷貝漫畫",
            type: "multiPartPage",
            load: async () => {
                let r = await this._fetchApi(
                    this._contentHostList(),
                    "/api/v3/h5/homeIndex",
                    this._contentHeaders(),
                    (res) => (res && (res.newComics || res.hotComics || res.recComics)) ? true : false,
                    "lastContentHost"
                )
                let listOf = (v) => Array.isArray(v) ? v : ((v && Array.isArray(v.list)) ? v.list : [])
                let vm = (category, param) => ({ page: "category", attributes: { category: category, param: param } })
                // 合併每週收費+免費更新並按 path_word 去重 (實測內容節點首頁返回這套結構)
                let weeklyUpdate = []
                let seenId = new Set()
                for (let it of listOf(r.updateWeeklyChargeComics).concat(listOf(r.updateWeeklyFreeComics))) {
                    let c = it && it.comic ? it.comic : it
                    let pw = c && c.path_word ? String(c.path_word) : ""
                    if (pw && seenId.has(pw)) continue
                    if (pw) seenId.add(pw)
                    weeklyUpdate.push(it)
                }

                let defs = [
                    ["推薦", listOf(r.recComics), null],
                    ["每週熱門", listOf(r.rankWeeklyChargeComics).length ? listOf(r.rankWeeklyChargeComics) : listOf(r.hotComics), vm("本週排行", "ranking:male:week")],
                    ["每週免費熱門", listOf(r.rankWeeklyFreeComics), null],
                    ["最新更新", listOf(r.newComics).length ? listOf(r.newComics) : weeklyUpdate, vm("最新更新", "__latest")],
                    ["完結", listOf(r.finishComics), null],
                    ["今日排行", listOf(r.rankDayComics), vm("今日排行", "ranking:male:day")],
                    ["本月排行", listOf(r.rankMonthComics), vm("本月排行", "ranking:male:month")],
                ]
                let out = []
                for (let [title, items, viewMore] of defs) {
                    let comics = this._parseComicList(items)
                    if (comics.length === 0) continue
                    let part = { title: title, comics: comics }
                    if (viewMore) part.viewMore = viewMore
                    out.push(part)
                }
                return out
            },
        },
    ]

    // ============================== 分類 / 排行 ==============================

    category = {
        title: "拷貝漫畫",
        parts: [
            {
                name: "題材",
                type: "fixed",
                categories: ["全部", ...CopyManga.BUILTIN_THEMES.map((t) => t.name)],
                categoryParams: ["", ...CopyManga.BUILTIN_THEMES.map((t) => t.value)],
                itemType: "category",
            },
        ],
        enableRankingPage: true,
    }

    categoryComics = {
        load: async (category, param, options, page) => {
            options = Array.isArray(options) ? options : (options == null ? [] : [options])
            page = Number(page) || 1

            let orderMap = {
                "upd_desc": "-datetime_updated",
                "pop_desc": "-popular",
                "upd_asc": "datetime_updated",
                "pop_asc": "popular",
            }
            let opt0 = options[0] ? String(options[0]).split("-")[0] : "upd_desc"
            let ordering = orderMap[opt0] || "-datetime_updated"
            let region = ""
            if (options.length > 1) {
                let opt1 = String(options[1])
                if (["0", "1", "2"].indexOf(opt1) >= 0) region = opt1
            }

            let theme = ""
            let author = ""
            let rankMode = null

            if (param !== null && param !== undefined && String(param) !== "") {
                let p = String(param)
                if (p.indexOf("ranking:") === 0) {
                    let parts = p.split(":")
                    rankMode = { audience: parts[1] === "female" ? "female" : "male", dateType: ["day", "week", "month", "total"].indexOf(parts[2]) >= 0 ? parts[2] : "week" }
                } else if (p.indexOf("author:") === 0) {
                    let raw = p.substring("author:".length)
                    try { author = decodeURIComponent(raw) } catch (e) { author = raw }
                } else if (p.indexOf("theme:") === 0) {
                    let raw = p.substring("theme:".length)
                    try { theme = decodeURIComponent(raw) } catch (e) { theme = raw }
                } else if (p === "__latest") {
                    ordering = "-datetime_updated"
                } else if (p === "__popular") {
                    ordering = "-popular"
                } else {
                    theme = p
                }
            } else {
                if (category === "全部" || !category) {
                    theme = ""
                } else {
                    let hit = CopyManga.BUILTIN_THEMES.find((t) => t.name === category)
                    theme = hit ? hit.value : ""
                }
            }

            const LIMIT = 30
            let offset = (page - 1) * LIMIT
            let url

            if (rankMode) {
                let audience = rankMode.audience
                let dateType = rankMode.dateType
                if (category === "本週排行" || category === "本周排行") dateType = "week"
                if (category === "今日排行") dateType = "day"
                if (category === "本月排行") dateType = "month"
                url = `/api/v3/ranks?limit=${LIMIT}&offset=${offset}&type=1&audience_type=${audience}&date_type=${dateType}`
            } else {
                let qs = `limit=${LIMIT}&offset=${offset}&ordering=${encodeURIComponent(ordering)}&theme=${encodeURIComponent(theme)}`
                if (region !== "") qs += "&region=" + encodeURIComponent(region)
                if (author !== "") qs += "&author=" + encodeURIComponent(author)
                url = "/api/v3/comics?" + qs
            }

            let r = await this._fetchApi(
                this._contentHostList(),
                url,
                this._contentHeaders(),
                (res) => (Array.isArray(res.list)) ? (res.list.length > 0 ? true : "empty") : false,
                "lastContentHost"
            )

            return {
                comics: this._parseComicList(r.list),
                maxPage: this._maxPage(r.total, LIMIT),
            }
        },

        optionList: [
            {
                label: "排序",
                options: [
                    "upd_desc-最新更新",
                    "pop_desc-人气最高",
                    "upd_asc-最早更新",
                    "pop_asc-人气最低",
                ],
            },
            {
                label: "地区",
                options: [
                    "all-全部地区",
                    "0-日漫",
                    "1-韩漫",
                    "2-美漫",
                ],
            },
        ],

        ranking: {
            options: [
                "male:day-男频·上升最快",
                "male:week-男频·最近7天",
                "male:month-男频·最近30天",
                "male:total-男频·总榜单",
                "female:day-女频·上升最快",
                "female:week-女频·最近7天",
                "female:month-女频·最近30天",
                "female:total-女频·总榜单",
            ],
            load: async (option, page) => {
                let parts = String(option || "male:day").split(":")
                let audience = parts[0] === "female" ? "female" : "male"
                let dateType = ["day", "week", "month", "total"].indexOf(parts[1]) >= 0 ? parts[1] : "day"
                page = Number(page) || 1
                const LIMIT = 30
                let url = `/api/v3/ranks?limit=${LIMIT}&offset=${(page - 1) * LIMIT}&type=1&audience_type=${audience}&date_type=${dateType}`
                let r = await this._fetchApi(
                    this._contentHostList(),
                    url,
                    this._contentHeaders(),
                    (res) => (Array.isArray(res.list)) ? (res.list.length > 0 ? true : "empty") : false,
                    "lastContentHost"
                )
                return {
                    comics: this._parseComicList(r.list),
                    maxPage: this._maxPage(r.total, LIMIT),
                }
            },
        },
    }

    // ============================== 搜索 ==============================

    search = {
        load: async (keyword, options, page) => {
            keyword = String(keyword || "").trim()
            if (!keyword) return { comics: [], maxPage: 1 }
            options = Array.isArray(options) ? options : (options == null ? [] : [options])
            let opt0 = options[0] ? String(options[0]).split("-")[0] : "all"
            let qType = ""
            if (opt0 === "name" || opt0 === "author" || opt0 === "local") qType = opt0

            page = Number(page) || 1
            const LIMIT = 20
            let offset = (page - 1) * LIMIT
            const fetchSearch = (qt) => {
                let url = `/api/v3/search/comic?limit=${LIMIT}&offset=${offset}&q=${encodeURIComponent(keyword)}&q_type=${encodeURIComponent(qt)}`
                return this._fetchApi(
                    this._contentHostList(),
                    url,
                    this._contentHeaders(),
                    (res) => (Array.isArray(res.list)) ? (res.list.length > 0 ? true : "empty") : false,
                    "lastContentHost"
                )
            }
            let r
            try {
                r = await fetchSearch(qType)
            } catch (e) {
                // 部分節點/關鍵詞對特定 q_type 會回 400, 回退到全部範圍搜索
                if (qType) r = await fetchSearch("")
                else throw e
            }
            return {
                comics: this._parseComicList(r.list),
                maxPage: this._maxPage(r.total, LIMIT),
            }
        },
        optionList: [
            {
                type: "select",
                label: "搜索範圍",
                options: [
                    "all-全部",
                    "name-名稱",
                    "author-作者",
                    "local-漢化組",
                ],
            },
        ],
    }

    // ============================== 詳情 / 閱讀 / 評論 ==============================

    comic = {
        loadInfo: async (id) => {
            id = this._cleanId(id)
            if (!id) throw "Invalid comic id"

            let r = await this._fetchApi(
                this._contentHostList(),
                "/api/v3/comic2/" + encodeURIComponent(id),
                this._contentHeaders(),
                (res) => (res && res.comic && (res.comic.name || res.comic.path_word)) ? true : false,
                "lastContentHost"
            )

            let comic = r.comic || {}
            if (comic.uuid) this._uuidCache[id] = String(comic.uuid)

            let authors = []
            let authorList = Array.isArray(comic.author) ? comic.author : []
            for (let a of authorList) {
                let name = typeof a === "string" ? a : (a && a.name ? String(a.name) : "")
                if (!name) continue
                authors.push(name)
                if (a && typeof a === "object" && a.path_word) this._authorMap[name] = String(a.path_word)
            }
            if (Object.keys(this._authorMap).length > 500) this._authorMap = {}

            let themeNames = []
            let themeList = Array.isArray(comic.theme) ? comic.theme : []
            for (let t of themeList) {
                let name = typeof t === "string" ? t : (t && t.name ? String(t.name) : "")
                if (!name) continue
                themeNames.push(name)
                if (t && typeof t === "object" && t.path_word) this._themeMap[name] = String(t.path_word)
            }

            let rawGroups = r.groups || {}
            let groupArr = []
            if (Array.isArray(rawGroups)) {
                groupArr = rawGroups.filter((g) => g && g.path_word)
            } else {
                groupArr = Object.keys(rawGroups).map((k) => ({ key: k, ...(rawGroups[k] || {}) })).filter((g) => g && g.path_word)
            }
            if (groupArr.length === 0) groupArr.push({ name: "默認", path_word: "default" })

            let groupChapterMaps = []
            for (let g of groupArr) {
                let gp = String(g.path_word)
                let first = await this._fetchGroupChaptersPage(id, gp, 0)
                let all = []
                if (first && Array.isArray(first.list)) all.push(...first.list)
                let total = first ? (Number(first.total) || 0) : 0
                let offsets = []
                for (let off = 100; off < total && off < 2000; off += 100) offsets.push(off)
                if (offsets.length > 0) {
                    let pages = await Promise.all(offsets.map((off) => this._fetchGroupChaptersPage(id, gp, off)))
                    for (let p of pages) {
                        if (p && Array.isArray(p.list)) all.push(...p.list)
                    }
                }

                let m = new Map()
                let idx = 0
                for (let e of all) {
                    if (!e || !e.uuid) continue
                    idx++
                    let name = e.name ? String(e.name).trim() : ""
                    if (!name) name = "第" + idx + "話"
                    let key = String(e.uuid)
                    if (!m.has(key)) m.set(key, name)
                }
                groupChapterMaps.push({ name: String(g.name || g.path_word || "默認"), pw: gp, map: m, count: m.size })
            }

            // Venera 支持分組章節 Map<分組名, Map<章節id, 標題>>; 僅一個有效分組時直接用扁平 Map
            let nonEmpty = groupChapterMaps.filter((g) => g.count > 0)
            let chapters
            if (nonEmpty.length <= 1) {
                let m = (nonEmpty[0] || groupChapterMaps[0]).map
                chapters = m.size > 0 ? m : new Map([[String(id), "第1話"]])
            } else {
                chapters = new Map()
                let usedNames = new Set()
                for (let gm of nonEmpty) {
                    let label = gm.name
                    if (usedNames.has(label)) label = gm.name + " (" + gm.pw + ")"
                    usedNames.add(label)
                    chapters.set(label, gm.map)
                }
            }

            let statusText = (comic.status && comic.status.display) ? String(comic.status.display) : ""
            let tagsObj = {
                "作者": authors,
                "標籤": themeNames,
            }

            let cover = this._normCover(comic.cover)
            let brief = comic.brief ? String(comic.brief).replace(/<[^>]*>/g, "").trim() : ""
            let description = statusText ? ("【" + statusText + "】" + (brief ? " " + brief : "")) : brief

            return new ComicDetails({
                id: String(id),
                title: comic.name || String(id),
                subtitle: authors[0] || undefined,
                cover: cover,
                description: description,
                tags: tagsObj,
                chapters: chapters,
                isFavorite: false,
                updateTime: comic.datetime_updated ? String(comic.datetime_updated).slice(0, 10) : "",
                url: this.webUrl + "/comic/" + id,
                thumbnails: null,
                subId: comic.uuid ? String(comic.uuid) : undefined,
            })
        },

        loadEp: async (comicId, epId) => {
            let id = this._cleanId(comicId)
            let chId = epId !== undefined && epId !== null ? String(epId).trim() : ""
            if (chId.indexOf("|") >= 0) chId = chId.split("|").pop().trim()
            if (!chId) chId = id
            if (!id || !chId) throw "Invalid chapter id"

            let ordered = this._contentHostList()
            let lastHost = null
            try { lastHost = this.loadData("lastContentHost") } catch (e) { /* ignore */ }
            if (lastHost && ordered.indexOf(lastHost) >= 0) {
                ordered = [lastHost, ...ordered.filter((h) => h !== lastHost)]
            }

            let lastError = null
            for (let host of ordered) {
                // 優先 chapter (實測所有內容節點可用且按頁序返回), 再嘗試 chapter2 (含 words 排序)
                for (let mode of ["chapter", "chapter2"]) {
                    let url = `https://${host}/api/v3/comic/${encodeURIComponent(id)}/${mode}/${encodeURIComponent(chId)}`
                    try {
                        let res = await Network.get(url, this._contentHeaders())
                        if (!res || res.status !== 200) {
                            lastError = "HTTP " + (res ? res.status : "?")
                            continue
                        }
                        let j = null
                        try { j = JSON.parse(res.body) } catch (e) { continue }
                        let ch = j && j.results && j.results.chapter
                        if (Number(j.code) !== 200 || !ch || !Array.isArray(ch.contents) || ch.contents.length === 0) {
                            lastError = (j && j.message) ? String(j.message) : "Empty chapter"
                            continue
                        }

                        let urls = []
                        if (Array.isArray(ch.words) && ch.words.length === ch.contents.length) {
                            let pairs = ch.contents.map((c, i) => ({ url: c && c.url, order: Number(ch.words[i]) || 0 }))
                            pairs.sort((a, b) => a.order - b.order)
                            urls = pairs.map((p) => p.url)
                        } else {
                            urls = ch.contents.map((c) => c && c.url)
                        }
                        let images = urls.filter((u) => typeof u === "string" && u.length > 0).map((u) => this._mapImageUrl(u))
                        if (images.length === 0) {
                            lastError = "No images"
                            continue
                        }
                        if (host !== ordered[0]) {
                            try { this.saveData("lastContentHost", host) } catch (e) { /* ignore */ }
                        }
                        return { images: images }
                    } catch (e) {
                        lastError = (e && e.message) ? e.message : String(e)
                    }
                }
            }
            throw new Error("章節圖片加載失敗: " + (lastError || "未知錯誤"))
        },

        onImageLoad: (url, comicId, epId) => {
            let referer = "https://mangacopy.com/"
            try { referer = this.webUrl + "/" } catch (e) { /* ignore */ }
            return {
                headers: {
                    "User-Agent": CopyManga.IMG_UA,
                    "Referer": referer,
                    "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
                },
            }
        },

        onThumbnailLoad: (url) => {
            let referer = "https://mangacopy.com/"
            try { referer = this.webUrl + "/" } catch (e) { /* ignore */ }
            return {
                headers: {
                    "User-Agent": CopyManga.IMG_UA,
                    "Referer": referer,
                },
            }
        },

        loadComments: async (comicId, subId, page, replyTo) => {
            page = Number(page) || 1
            const LIMIT = 20

            let uuid = (subId && String(subId).indexOf("-") >= 0) ? String(subId) : ""
            let cleanId = this._cleanId(comicId)
            if (!uuid) uuid = this._uuidCache[cleanId] || ""
            if (!uuid) {
                // 兜底: 先拉一次詳情拿 comic.uuid (評論接口只認 uuid, 傳 path_word 會 500)
                try {
                    let r = await this._fetchApi(
                        this._contentHostList(),
                        "/api/v3/comic2/" + encodeURIComponent(cleanId),
                        this._contentHeaders(),
                        (res) => (res && res.comic && res.comic.uuid) ? true : false,
                        "lastContentHost"
                    )
                    uuid = String(r.comic.uuid)
                    this._uuidCache[cleanId] = uuid
                } catch (e) { /* fallthrough */ }
            }
            if (!uuid) throw new Error("無法獲取評論 ID")

            let url = `/api/v3/comments?comic_id=${encodeURIComponent(uuid)}&limit=${LIMIT}&offset=${(page - 1) * LIMIT}`
            if (replyTo) url += "&reply_id=" + encodeURIComponent(replyTo) + "&_update=true"

            let r = await this._fetchApi(
                this._commentHosts(),
                url,
                this._mobileHeaders(),
                (res) => Array.isArray(res.list) ? (res.list.length > 0 ? true : "empty") : false,
                "lastCommentHost"
            )

            let comments = []
            for (let e of (r.list || [])) {
                try {
                    let userName = String(e.user_name || "")
                    if (replyTo && e.parent_user_name) userName = userName + " 回覆 " + e.parent_user_name
                    comments.push(new Comment({
                        userName: userName,
                        avatar: e.user_avatar ? this._normCover(String(e.user_avatar)) : "",
                        content: String(e.comment || ""),
                        time: e.create_at ? String(e.create_at) : "",
                        replyCount: Number(e.count) || 0,
                        id: e.id !== undefined && e.id !== null ? String(e.id) : undefined,
                    }))
                } catch (err) { /* skip */ }
            }

            let limitField = Number(r.limit) || LIMIT
            return {
                comments: comments,
                maxPage: this._maxPage(r.total, limitField),
            }
        },

        onClickTag: (namespace, tag) => {
            namespace = String(namespace || "")
            tag = String(tag || "").trim()
            if (!tag) return null

            if (namespace === "作者" || /^author$/i.test(namespace)) {
                let pw = this._authorMap[tag]
                if (pw) {
                    return {
                        page: "category",
                        attributes: { category: tag, param: "author:" + encodeURIComponent(pw) },
                    }
                }
                return { page: "search", attributes: { keyword: tag, options: ["author"] } }
            }

            let themePw = this._themeMap[tag]
            if (!themePw) {
                let hit = CopyManga.BUILTIN_THEMES.find((t) => t.name === tag)
                if (hit) themePw = hit.value
            }
            if (themePw) {
                return {
                    page: "category",
                    attributes: { category: tag, param: "theme:" + encodeURIComponent(themePw) },
                }
            }
            return { page: "search", attributes: { keyword: tag, options: ["name"] } }
        },

        idMatch: "^[A-Za-z0-9_-]{1,100}$",

        link: {
            domains: [
                "mangacopy.com", "copy20.com", "2025copy.com", "2026copy.com",
                "copy3000.com", "copy4000.com", "copy5000.com", "copy7000.com",
                "copymanga.site", "copymanga.com",
            ],
            linkToId: (url) => {
                return this._cleanId(url)
            },
        },

        enableTagsTranslate: false,
    }

    _cleanId(input) {
        if (!input) return ""
        let s = String(input).trim()
        let m = /\/comic\/([^/?#\s]+)/.exec(s)
        if (m) {
            let seg = m[1]
            try { seg = decodeURIComponent(seg) } catch (e) { /* ignore */ }
            return seg
        }
        if (/^https?:\/\//i.test(s)) return ""
        s = s.replace(/^\/+|\/+$/g, "")
        if (/^[^/?#\s]{1,120}$/.test(s)) return s
        return ""
    }

    // ============================== 設置與線路刷新 ==============================

    async refreshDomains(showDialog) {
        let found = []
        let pushHost = (h) => {
            if (typeof h !== "string") return
            h = h.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").toLowerCase()
            if (!h || found.indexOf(h) >= 0) return
            if (/t66y\.com|google|cloudflare|w3\.org/i.test(h)) return
            found.push(h)
        }

        for (let b of ["api.2024manga.com", "api.manga2026.xyz", "api.mangacopy.com"]) {
            try {
                let res = await Network.get("https://" + b + "/api/v3/system/network2?platform=3", this._contentHeaders())
                if (res.status !== 200) continue
                let j = JSON.parse(res.body)
                let r = j && j.results
                if (r) {
                    if (Array.isArray(r.api)) {
                        for (let item of r.api) {
                            if (Array.isArray(item)) item.forEach(pushHost)
                            else pushHost(item)
                        }
                    }
                    if (Array.isArray(r.share)) r.share.forEach(pushHost)
                }
            } catch (e) { /* next */ }
        }
        CopyManga.DEFAULT_CONTENT_HOSTS.forEach(pushHost)
        CopyManga.DEFAULT_COMMENT_HOSTS.forEach(pushHost)

        let checks = found.map(async (host) => {
            let cOk = false, mOk = false
            try {
                let res = await Network.get("https://" + host + "/api/v3/comic2/dianjuren", this._contentHeaders())
                if (res.status === 200) {
                    let j = JSON.parse(res.body)
                    if (j && Number(j.code) === 200 && j.results && j.results.comic && j.results.comic.name) cOk = true
                }
            } catch (e) { /* ignore */ }
            try {
                let res = await Network.get("https://" + host + "/api/v3/comments?comic_id=259e688c-f526-11e8-b542-00163e0ca5bd&limit=1&offset=0", this._mobileHeaders())
                if (res.status === 200) {
                    let j = JSON.parse(res.body)
                    if (j && Number(j.code) === 200 && j.results && Array.isArray(j.results.list)) mOk = true
                }
            } catch (e) { /* ignore */ }
            return { host, cOk, mOk }
        })
        let results = await Promise.all(checks)
        let verifiedContent = []
        let verifiedComment = []
        for (let r of results) {
            if (r.cOk) verifiedContent.push(r.host)
            if (r.mOk) verifiedComment.push(r.host)
        }

        let okC = verifiedContent.length > 0
        let okM = verifiedComment.length > 0
        let apply = () => {
            if (okC) {
                try { this.saveData("contentHosts", verifiedContent) } catch (e) { /* ignore */ }
            }
            if (okM) {
                try { this.saveData("commentHosts", verifiedComment) } catch (e) { /* ignore */ }
            }
            try { this.deleteData("lastContentHost"); this.deleteData("lastCommentHost") } catch (e) { /* ignore */ }
            this._refreshAppVersion().catch(() => {})
        }

        let msg = (okC || okM ? this.translate("更新成功") : this.translate("更新失敗，保留當前線路")) + "\n\n"
            + this.translate("可用內容線路") + ": " + (okC ? verifiedContent.length : this._contentHosts().length) + "\n"
            + this.translate("可用評論線路") + ": " + (okM ? verifiedComment.length : this._commentHosts().length)

        if (showDialog) {
            UI.showDialog(okC || okM ? this.translate("更新成功") : this.translate("更新失敗"), msg, [
                { text: this.translate("取消"), callback: () => {} },
                { text: this.translate("應用"), callback: () => { apply() } },
            ])
        } else {
            apply()
        }
    }

    get settings() {
        let hosts = this._contentHosts()
        let hostOptions = [{ value: "auto", text: this.translate("自動（推薦）") }]
        for (let h of hosts) hostOptions.push({ value: h, text: h })

        return {
            image_quality: {
                title: this.translate("圖片質量"),
                type: "select",
                options: [
                    { value: "800", text: this.translate("低 (800)") },
                    { value: "1200", text: this.translate("中 (1200)") },
                    { value: "1500", text: this.translate("高 (1500)") },
                ],
                default: "1500",
            },
            content_host: {
                title: this.translate("內容線路選擇"),
                type: "select",
                options: hostOptions,
                default: "auto",
            },
            web_url: {
                title: this.translate("網頁鏈接域名"),
                type: "select",
                options: CopyManga.WEB_URLS.map((u) => ({ value: u, text: u })),
                default: "https://mangacopy.com",
            },
            refresh_domains: {
                title: this.translate("刷新 API 線路"),
                type: "callback",
                buttonText: this.translate("刷新"),
                callback: () => this.refreshDomains(true),
            },
        }
    }

    translation = {
        "zh_CN": {
            "圖片質量": "图片质量",
            "內容線路選擇": "内容线路选择",
            "自動（推薦）": "自动（推荐）",
            "網頁鏈接域名": "网页链接域名",
            "刷新 API 線路": "刷新 API 线路",
            "刷新": "刷新",
            "更新成功": "更新成功",
            "更新失敗": "更新失败",
            "更新失敗，保留當前線路": "更新失败，保留当前线路",
            "可用內容線路": "可用内容线路",
            "可用評論線路": "可用评论线路",
            "取消": "取消",
            "應用": "应用",
            "搜索範圍": "搜索范围",
            "名稱": "名称",
            "漢化組": "汉化组",
        },
        "zh_TW": {},
        "en_US": {
            "圖片質量": "Image Quality",
            "低 (800)": "Low (800)",
            "中 (1200)": "Medium (1200)",
            "高 (1500)": "High (1500)",
            "內容線路選擇": "Content API Line",
            "自動（推薦）": "Auto (Recommended)",
            "網頁鏈接域名": "Web Domain",
            "刷新 API 線路": "Refresh API Lines",
            "刷新": "Refresh",
            "更新成功": "Update Success",
            "更新失敗": "Update Failed",
            "更新失敗，保留當前線路": "Update failed, keeping current lines",
            "可用內容線路": "Available content hosts",
            "可用評論線路": "Available comment hosts",
            "取消": "Cancel",
            "應用": "Apply",
            "搜索範圍": "Search Scope",
            "全部": "All",
            "名稱": "Name",
            "漢化組": "Team",
        },
    }
}

class JM extends ComicSource {
    // Note: The fields which are marked as [Optional] should be removed if not used

    // name of the source
    name = "禁漫天堂"

    // unique id of the source
    key = "jm"

    version = "1.6.0"

    minAppVersion = "1.5.0"

    static jmVersion = "2.0.16"

    static jmPkgName = "com.example.app"

    // update url
    url = "https://cdn.jsdelivr.net/gh/senran-N/venera-configs@main/jm.js"

    dailyCheckInInProgress = false

    // 2026-12 官方 newsvr 下发列表: www.cdnbtd.net / www.cdnutc.cc / www.cdngwc.net / www.cdngwc.club
    // (旧内置的 cdnhjk.net 与 cdngwc.cc 已下线, 首次刷新失败时会全部线路不可用)
    static fallbackServers = [
        "www.cdnbtd.net",
        "www.cdnutc.cc",
        "www.cdngwc.net",
        "www.cdngwc.club",
    ];

    // Current api domains (init'ed from fallback, refreshed from the official domain list).
    // Must be declared here so baseUrl works even before refreshApiDomains completes.
    static apiDomains = [
        "www.cdnbtd.net",
        "www.cdnutc.cc",
        "www.cdngwc.net",
        "www.cdngwc.club",
    ];

    // Refresh the domain list at most every 12h on startup (failover covers the rest).
    static domainCacheTtl = 12 * 3600 * 1000

    static imageUrl = "https://cdn-msp.jmapinodeudzn.net"

    // 2026-12-29 從官方 /categories 接口提取的分類與標籤塊快照（離線/首次啟動兜底）
    static FALLBACK_CATEGORIES = {"categories":[{"id":0,"name":"最新A漫","slug":"","total_albums":0},{"id":"1","name":"同人","slug":"doujin","type":"slug","total_albums":"362662","sub_categories":[{"CID":"1","name":"漢化","slug":"chinese"},{"CID":"2","name":"日語","slug":"japanese"},{"CID":"3","name":"CG圖集","slug":"CG"},{"CID":"20","name":"禁漫去碼","slug":"no_mosaic"},{"CID":"23","name":"禁漫上色","slug":"coloring"}]},{"id":"2","name":"單本","slug":"single","type":"slug","total_albums":"43797","sub_categories":[{"CID":"5","name":"漢化","slug":"chinese"},{"CID":"6","name":"日語","slug":"japanese"},{"CID":"12","name":"青年漫","slug":"youth"},{"CID":"21","name":"禁漫去碼","slug":"no_mosaic"},{"CID":"24","name":"禁漫上色","slug":"coloring"}]},{"id":"3","name":"短篇","slug":"short","type":"slug","total_albums":"122213","sub_categories":[{"CID":"7","name":"漢化","slug":"chinese"},{"CID":"8","name":"日語","slug":"japanese"},{"CID":"22","name":"禁漫去碼","slug":"no_mosaic"},{"CID":"25","name":"禁漫上色","slug":"coloring"}]},{"id":"4","name":"其他類","slug":"another","type":"slug","total_albums":"53611","sub_categories":[{"CID":"9","name":"其他漫畫","slug":"other"},{"CID":"10","name":"3D","slug":"3d"},{"CID":"11","name":"角色扮演","slug":"cosplay"}]},{"id":"5","name":"韓漫","slug":"hanman","type":"slug","total_albums":"134526","sub_categories":[{"CID":"19","name":"漢化","slug":"chinese"}]},{"id":"6","name":"English Manga","slug":"meiman","type":"slug","total_albums":"397294","sub_categories":[{"CID":"13","name":"IRODORI","slug":"irodori"},{"CID":"14","name":"FAKKU","slug":"fakku"},{"CID":"15","name":"18scan","slug":"18scan"},{"CID":"16","name":"Manhwa","slug":"manhwa"},{"CID":"17","name":"Comic","slug":"comic"},{"CID":"18","name":"Other","slug":"other"}]},{"id":"7","name":"Cosplay","slug":"another_cosplay","type":"search","total_albums":0},{"id":"8","name":"3D","type":"search","slug":"3D","total_albums":0},{"id":"9","name":"禁漫漢化組","type":"search","slug":"禁漫漢化組","total_albums":0}],"blocks":[{"title":"主題A漫","content":["劇情向","校園","純愛","人妻","師生","近親","百合","YAOI","性轉","NTR","偽娘","癡女","全彩","女性向"]},{"title":"角色 / 扮演","content":["蘿莉","禦姐","熟女","正太","巨乳","貧乳","女王","教師","女僕","護士","泳裝","眼鏡","連褲襪","其他制服","兔女郎"]},{"title":"特殊PLAY","content":["群交","足交","SM","肛交","阿黑顏","藥物","扶他","調教","野外露出","催眠","自慰","觸手","獸交"]},{"title":"其他","content":["CG集","重口","獵奇","非H","血腥暴力"]}]}

    static ua = "Mozilla/5.0 (Linux; Android 10; K; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36"

    get ua() {
        return JM.ua;
    }

    get baseUrl() {
        let index = this.loadData('lastApiDomain')
        if (typeof index !== 'number') {
            index = parseInt(this.loadSetting('apiDomain')) - 1
        }
        if (isNaN(index) || index < 0 || index >= JM.apiDomains.length) {
            index = 0
        }
        return `https://${JM.apiDomains[index]}`
    }

    get imageUrl() {
        return JM.imageUrl
    }

    overwriteApiDomains(domains) {
        if (!Array.isArray(domains)) return
        let cleaned = []
        for (let d of domains) {
            if (typeof d !== "string") continue
            d = d.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "")
            if (d.length > 0 && cleaned.indexOf(d) < 0) cleaned.push(d)
        }
        if (cleaned.length != 0) JM.apiDomains = cleaned
    }

    overwriteImgUrl(url) {
        if (url.length != 0) JM.imageUrl = url
    }

    isNum(str) {
        return /^\d+$/.test(str)
    }

    get baseHeaders() {
        return {
            "Accept": "*/*",
            "Accept-Encoding": "gzip, deflate, br, zstd",
            "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7",
            "Connection": "keep-alive",
            "Origin": "https://localhost",
            "Referer": "https://localhost/",
            "Sec-Fetch-Dest": "empty",
            "Sec-Fetch-Mode": "cors",
            "Sec-Fetch-Site": "cross-site",
            "X-Requested-With": JM.jmPkgName,
        }
    }

    getApiHeaders(time) {
        if (this.loadSetting("dailyCheckInTask")) {
            // fire-and-forget: a failing check-in must never break api requests
            this.dailyCheckIn(true).catch(() => {})
        }
        const jmAuthKey = "18comicAPPContent"
        let token = Convert.md5(Convert.encodeUtf8(`${time}${jmAuthKey}`))

        return {
            ...this.baseHeaders,
            "Authorization": "Bearer",
            "Sec-Fetch-Storage-Access": "active",
            "token": Convert.hexEncode(token),
            "tokenparam": `${time},${JM.jmVersion}`,
            "User-Agent": this.ua,
        }
    }

    getImgHeaders() {
        return {
            "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
            "Accept-Encoding": "gzip, deflate, br, zstd",
            "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7",
            "Connection": "keep-alive",
            "Referer": "https://localhost/",
            "Sec-Fetch-Dest": "image",
            "Sec-Fetch-Mode": "no-cors",
            "Sec-Fetch-Site": "cross-site",
            "Sec-Fetch-Storage-Access": "active",
            "User-Agent": this.ua,
            "X-Requested-With": JM.jmPkgName,
        }
    }

    getCoverUrl(id) {
        return `${this.imageUrl}/media/albums/${id}_3x4.jpg`
    }

    getImageUrl(id, imageName) {
        return `${this.imageUrl}/media/photos/${id}/${imageName}`
    }

    getAvatarUrl(imageName) {
        return `${this.imageUrl}/media/users/${imageName}`
    }

    async init() {
        // Restore cached domains first so the source is usable immediately (offline-safe).
        try {
            let cache = this.loadData('domainCache')
            let cached = cache && Array.isArray(cache.domains) && cache.domains.length > 0 ? cache : null
            if (cached) {
                this.overwriteApiDomains(cached.domains)
            }
            let stale = !cached || !cached.ts || Date.now() - cached.ts > JM.domainCacheTtl
            if (this.loadSetting('refreshDomainsOnStart') && stale) {
                await this.refreshApiDomains(false)
            }
        } catch (error) {
            // keep current/fallback domains
        }
        try {
            await this.refreshImgUrl(false)
        } catch (error) {
            // keep current/static image host
        }
        try {
            let savedParts = this.loadData('categoryParts')
            if (Array.isArray(savedParts) && savedParts.length > 0) this.category.parts = savedParts
        } catch (error) { /* ignore */ }
        try {
            let res = await this.get(`${this.baseUrl}/categories`)
            let data = JSON.parse(res)
            let parts = this._buildCategoryParts(data)
            if (parts.length > 0) {
                this.category.parts = parts
                this.saveData('categoryParts', parts)
            }
        } catch (error) {
            // 分類刷新失敗不影響主流程，保留快照/緩存
        }
    }

    /**
     *
     * @param showConfirmDialog {boolean}
     */
    async refreshApiDomains(showConfirmDialog) {
        let url = "https://rup4a04-c02.tos-cn-hongkong.bytepluses.com/newsvr-2025.txt"
        let domainSecret = "diosfjckwpqpdfjkvnqQjsik"
        let title = ""
        let message = ""
        let servers = []
        let domains = []
        let res = null;
        try {
            res = await fetch(url, { headers: this.baseHeaders });
        } catch (error) {
            res = null;
        }
        if (res && res.status === 200) {
            try {
                let data = this.convertData(await res.text(), domainSecret)
                let json = JSON.parse(data)
                let list = []
                // 新版下发文件同时含 Server 与 jm3_Server(带线路名的二元组), 优先 Server
                if (Array.isArray(json["Server"])) {
                    list.push(...json["Server"])
                }
                if (list.length === 0 && Array.isArray(json["jm3_Server"])) {
                    for (let item of json["jm3_Server"]) {
                        if (Array.isArray(item) && typeof item[0] === "string") list.push(item[0])
                    }
                }
                let cleaned = []
                for (let d of list) {
                    if (typeof d === "string" && d.trim().length > 0 && cleaned.indexOf(d.trim()) < 0) {
                        cleaned.push(d.trim())
                    }
                }
                if (cleaned.length > 0) {
                    title = "Update Success"
                    message = "\n"
                    servers = cleaned
                    this.saveData('domainCache', { domains: servers, ts: Date.now() })
                }
            } catch (error) {
                servers = []
            }
        }
        if (servers.length === 0) {
            title = "Update Failed"
            message = `Using built-in domains:\n\n`
            // keep the current (possibly cached) domains if a refresh fails,
            // only fall back to built-ins when nothing usable exists yet
            servers = JM.apiDomains && JM.apiDomains.length > 0 ? JM.apiDomains : JM.fallbackServers
        }
        for (let i = 0; i < servers.length; i++) {
            message = message + `線路${i + 1}:  ${servers[i]}\n\n`
            domains.push(servers[i])
        }
        if (showConfirmDialog) {
            UI.showDialog(
                title,
                message,
                [
                    {
                        text: "Cancel",
                        callback: () => {}
                    },
                    {
                        text: "Apply",
                        callback: () => {
                            this.overwriteApiDomains(domains)
                            this.refreshImgUrl(true)
                        }
                    }
                ]
            )
        } else {
            this.overwriteApiDomains(domains)
        }
    }

    /**
     *
     * @param showMessage {boolean}
     */
    async refreshImgUrl(showMessage) {
        let index = this.loadSetting('imageStream')
        let res = await this.get(
            `${this.baseUrl}/setting?app_img_shunt=${index}&express=`
        )
        let setting = JSON.parse(res)
        if (setting["img_host"]) {
            if (showMessage) {
                UI.showMessage(`Image Stream ${index}:\n${setting["img_host"]}`)
            }
            this.overwriteImgUrl(setting["img_host"])
        }
    }

    /**
     *
     * @param comic {object}
     * @returns {Comic}
     */
    parseComic(comic) {
        let id = comic.id.toString()
        let author = comic.author
        let title = comic.name
        let description = comic.description ?? ""
        let cover = this.getCoverUrl(id)
        let tags = []
        // 禁漫書庫 / 小說 等板塊的條目沒有 category 字段, 直接取會拋錯
        if (comic["category"] && comic["category"]["title"]) {
            tags.push(comic["category"]["title"])
        }
        if (comic["category_sub"] && comic["category_sub"]["title"]) {
            tags.push(comic["category_sub"]["title"])
        }
        return new Comic({
            id: id,
            title: title,
            subTitle: author,
            cover: cover,
            tags: tags,
            description: description
        })
    }

    /**
     *
     * @param input {string}
     * @param secret {string}
     * @returns {string}
     */
    convertData(input, secret) {  
        let key = Convert.encodeUtf8(Convert.hexEncode(Convert.md5(Convert.encodeUtf8(secret))))
        let data = Convert.decodeBase64(input)
        let decrypted = Convert.decryptAesEcb(data, key)
        let res = Convert.decodeUtf8(decrypted)
        let start = 0
        while (start < res.length && res[start] !== '{' && res[start] !== '[') {
            start++
        }
        let end = res.length - 1
        while(end > start && res[end] !== '}' && res[end] !== ']') {
            end--
        }
        return res.substring(start, end + 1)
    }

    /**
     *
     * @param url {string}
     * @returns {Promise<string>}
     */
    async get(url, skipCurrent = false) {
        let path = url.substring(url.indexOf('/', 8))
        let domains = JM.apiDomains && JM.apiDomains.length > 0 ? JM.apiDomains : JM.fallbackServers
        let start = parseInt(this.loadData('lastApiDomain'))
        if (isNaN(start) || start < 0 || start >= domains.length) {
            start = parseInt(this.loadSetting('apiDomain')) - 1
        }
        if (isNaN(start) || start < 0 || start >= domains.length) {
            start = 0
        }
        if (skipCurrent) {
            start = (start + 1) % domains.length
        }
        let lastError = null
        // try the current line first, then rotate through the rest (anti-blocking failover)
        for (let i = 0; i < domains.length; i++) {
            let idx = (start + i) % domains.length
            try {
                let data = await this.requestGet(`https://${domains[idx]}${path}`)
                if (idx !== start) {
                    // remember the working line so subsequent requests start from it
                    this.saveData('lastApiDomain', idx)
                }
                return data
            } catch (error) {
                if (error && error.noFailover) {
                    throw error
                }
                lastError = error
            }
        }
        throw lastError
    }

    /**
     *
     * @param url {string}
     * @returns {Promise<string>}
     */
    async requestGet(url) {
        let time = Math.floor(Date.now() / 1000)
        let kJmSecret = "185Hcomic3PAPP7R"
        let res = await Network.get(url, this.getApiHeaders(time))
        if(res.status !== 200) {
            if(res.status === 401) {
                let json = {}
                try { json = JSON.parse(res.body) } catch (e) { /* 部分分流 401 返回 html */ }
                let message = json.errorMsg
                let error = new Error(message === "請先登入會員" && this.isLogged ? 'Login expired' : (message ?? 'Invalid Status Code: ' + res.status))
                error.noFailover = true
                throw error
            }
            throw new Error('Invalid Status Code: ' + res.status)
        }
        let json
        try {
            json = JSON.parse(res.body)
        } catch (e) {
            // 分流返回了 html/空页, 换下一条线路再试
            throw new Error('Invalid Response')
        }
        // 业务错误 (HTTP 200 但 code != 200 / 带 errorMsg) 统一按错误处理
        let apiMsg = json && (json.errorMsg || json.msg)
        if (json && json.code !== undefined && Number(json.code) !== 200) {
            let code = Number(json.code)
            let raw = apiMsg || ('Invalid Code: ' + json.code)
            let error = new Error(code === 401 && raw === "請先登入會員" && this.isLogged ? 'Login expired' : raw)
            error.noFailover = code === 401
            throw error
        }
        let data = json ? json.data : undefined
        if (typeof data !== 'string') {
            // 2026-12 实测: 部分镜像对新上架作品尚未同步, 返回 HTTP 200 + {"code":200,"data":[]}。
            // 旧实现把它标成 noFailover → 默认第一线路 www.cdnbtd.net 直接报 Invalid Data,
            // 不会切到已同步的 cdnutc.cc / cdngwc.net / cdngwc.club。
            // 这里允许故障转移到其他镜像; 全部线路都拿不到时才抛出明确提示。
            throw new Error(Array.isArray(data) && data.length === 0
                ? 'Invalid Data: 作品不存在或镜像尚未同步'
                : 'Invalid Data')
        }
        return this.convertData(data, `${time}${kJmSecret}`)
    }

    async requestPost(url, body) {
        let time = Math.floor(Date.now() / 1000)
        let kJmSecret = "185Hcomic3PAPP7R"
        let res = await Network.post(url, {
            ...this.getApiHeaders(time),
            "Content-Type": "application/x-www-form-urlencoded"
        }, body)
        if(res.status !== 200) {
            if(res.status === 401) {
                let json = {}
                try { json = JSON.parse(res.body) } catch (e) { /* ignore */ }
                let message = json.errorMsg
                let raw = message === "請先登入會員" && this.isLogged ? 'Login expired' : (message ?? 'Invalid Status Code: ' + res.status)
                let error = new Error(String(raw))
                error.noFailover = true
                error.raw = raw
                throw error
            }
            throw new Error('Invalid Status Code: ' + res.status)
        }
        let json
        try {
            json = JSON.parse(res.body)
        } catch (e) {
            // 分流返回 html/空页, 换下一条线路再试
            throw new Error('Invalid Response')
        }
        let apiMsg = json && (json.errorMsg || json.msg)
        if (json && json.code !== undefined && Number(json.code) !== 200) {
            let code = Number(json.code)
            let raw = apiMsg || ('Invalid Code: ' + json.code)
            if (code === 401 && raw === "請先登入會員" && this.isLogged) raw = 'Login expired'
            let error = new Error(String(raw))
            error.noFailover = code === 401
            error.raw = raw
            throw error
        }
        let data = json ? json.data : undefined
        if (typeof data !== 'string') {
            // 与 requestGet 一致: 镜像未同步(data:[])时允许切换到其他线路重试,
            // 不能因 noFailover 卡死在第一条线路上
            throw new Error(Array.isArray(data) && data.length === 0
                ? 'Invalid Data: 作品不存在或镜像尚未同步'
                : 'Invalid Data')
        }
        return this.convertData(data, `${time}${kJmSecret}`)
    }

    async post(url, body) {
        let path = url.substring(url.indexOf('/', 8))
        let domains = JM.apiDomains && JM.apiDomains.length > 0 ? JM.apiDomains : JM.fallbackServers
        let start = parseInt(this.loadData('lastApiDomain'))
        if (isNaN(start) || start < 0 || start >= domains.length) {
            start = parseInt(this.loadSetting('apiDomain')) - 1
        }
        if (isNaN(start) || start < 0 || start >= domains.length) {
            start = 0
        }
        let lastError = null
        // 与 get 一致的线路故障转移: 当前分流超时/返回非 200 时切换下一条线路
        for (let i = 0; i < domains.length; i++) {
            let idx = (start + i) % domains.length
            try {
                let data = await this.requestPost(`https://${domains[idx]}${path}`, body)
                if (idx !== start) {
                    this.saveData('lastApiDomain', idx)
                }
                return data
            } catch (error) {
                if (error && error.noFailover) {
                    if (error.raw !== undefined) throw error.raw
                    throw error
                }
                lastError = error
            }
        }
        throw lastError
    }

    async dailyCheckIn(isTask = false) {
        if (this.dailyCheckInInProgress) return
        this.dailyCheckInInProgress = true
        const throwError = (msg) => {
            UI.showMessage(msg)
            throw msg
        }
        try {
            const lastCheckInDate = this.loadData("lastCheckInDate")
            const today = new Date().toLocaleDateString('zh-CN')
            if (lastCheckInDate && lastCheckInDate === today) {
                if (isTask) return
                throwError("Already checked in today")
            }
            if (!this.isLogged) {
                if (isTask) return
                throwError("Please login to check-in")
            }
            const uid = this.loadData("uid")
            if (!uid) {
                throwError("Invalid uid, please login again")
            }
            const checkRecordRes = await this.get(`${this.baseUrl}/daily?user_id=${uid}`)
            const checkRecord = JSON.parse(checkRecordRes)
            if (!('daily_id' in checkRecord)) {
                throwError("Invalid daily_id, check-in failed")
            }
            const daily_id = checkRecord.daily_id
            const checkResultRes = await this.post(`${this.baseUrl}/daily_chk`, `user_id=${uid}&daily_id=${daily_id}`)
            const checkResult = JSON.parse(checkResultRes)
            if (!checkResult.msg) {
                throwError("Invalid check-in result, check-in failed")
            }
            UI.showMessage(checkResult.msg)
            this.saveData("lastCheckInDate", today)
        } finally {
            this.dailyCheckInInProgress = false
        }
    }

    // [Optional] account related
    account = {
        /**
         * [Optional] login with account and password, return any value to indicate success
         * @param account {string}
         * @param pwd {string}
         * @returns {Promise<any>}
         */
        login: async (account, pwd) => {
            let time = Math.floor(Date.now() / 1000)
            let res = await this.post(
                `${this.baseUrl}/login`,
                `username=${encodeURIComponent(account)}&password=${encodeURIComponent(pwd)}`
            )
            let json = JSON.parse(res)
            if (json.uid) {
                this.saveData("uid", json.uid)
            }
            return "ok"
        },

        /**
         * logout function, clear account related data
         */
        logout: () => {
            for (let url of JM.apiDomains) {
                Network.deleteCookies(url)
            }
        },

        // {string?} - register url
        registerWebsite: null
    }

    // explore page list
    explore = [
        {
            // title of the page.
            // title is used to identify the page, it should be unique
            title: "禁漫天堂",

            /// multiPartPage or multiPageComicList or mixed
            type: "multiPartPage",

            /**
             * load function
             * @param page {number | null} - page number, null for `singlePageWithMultiPart` type
             * @returns {{}}
             * - for `multiPartPage` type, return [{title: string, comics: Comic[], viewMore: string?}]
             * - for `multiPageComicList` type, for each page(1-based), return {comics: Comic[], maxPage: number}
             * - for `mixed` type, use param `page` as index. for each index(0-based), return {data: [], maxPage: number?}, data is an array contains Comic[] or {title: string, comics: Comic[], viewMore: string?}
             */
            load: async (page) => {
                let res = await this.get(`${this.baseUrl}/promote?page=0`)
                let result = []

                for(let e of JSON.parse(res)) {
                    let title = e["title"]
                    let type = e.type
                    let id = e.id.toString()
                    let viewMore = null
                    // 'category_id' and 'not_in_category_id' sections are filterable
                    // by their slug via categories/filter (e.g. hanman / 禁漫漢化組).
                    // Numeric ids are NOT accepted by that endpoint (falls back to the
                    // default list), and 'promote' sections have no detail page at all.
                    if (type === 'category_id' || type === 'not_in_category_id') {
                        id = e.slug
                        viewMore = `category:${title}@${id}`
                    }
                    if (['library', 'novels'].includes(type)) {
                        continue
                    }
                    let comics = (e.content ?? []).map((e) => this.parseComic(e))
                    result.push({
                        title: e.title,
                        comics: comics,
                        viewMore: viewMore
                    })
                }

                return result
            },
        }
    ]

    // 把官方 /categories 返回的 categories(slug/search) + blocks(標籤塊) 轉成 category.parts
    // 關鍵: 主分類(type=slug)走 /categories/filter 的 c=slug; 標籤與 type=search 分類走 /search?search_query=
    // (實測把中文標籤名塞進 c= 會被服務端忽略並返回同一個默認混合列表, 導致切換分類完全沒效果)
    _buildCategoryParts(data) {
        let parts = [
            {
                name: "每週必看",
                type: "fixed",
                categories: ["每週必看"],
                itemType: "category",
            }
        ];
        if (!data || typeof data !== 'object') return parts;

        let topCats = [], topParams = [];
        if (Array.isArray(data.categories)) {
            for (let c of data.categories) {
                if (!c || typeof c !== 'object') continue;
                let label = String(c.name || c.slug || "").trim();
                if (!label) continue;
                topCats.push(label);
                if (c.type === "search") {
                    // type=search 的分類用 name 做搜索詞 (實測用 slug 如 another_cosplay 搜不到)
                    topParams.push("search:" + encodeURIComponent(label));
                } else {
                    topParams.push(String(c.slug || ""));
                }
            }
        }
        if (topCats.length > 0) {
            parts.push({
                name: "分類",
                type: "fixed",
                categories: topCats,
                categoryParams: topParams,
                itemType: "category",
            });
        }

        let usedNames = new Set(parts.map(p => p.name));
        if (Array.isArray(data.blocks)) {
            for (let b of data.blocks) {
                if (!b || !Array.isArray(b.content)) continue;
                let tags = [];
                for (let t of b.content) {
                    let s = String(t || "").trim();
                    if (s && tags.indexOf(s) < 0) tags.push(s);
                }
                if (tags.length === 0) continue;
                let baseName = String(b.title || "標籤").trim() || "標籤";
                let name = baseName, n = 2;
                while (usedNames.has(name)) name = baseName + " " + (n++);
                usedNames.add(name);
                parts.push({
                    name: name,
                    type: "fixed",
                    categories: tags,
                    categoryParams: tags.map(t => "search:" + encodeURIComponent(t)),
                    itemType: "category",
                });
            }
        }
        return parts;
    }

    // categories
    category = {
        title: "禁漫天堂",
        parts: this._buildCategoryParts(JM.FALLBACK_CATEGORIES),
        enableRankingPage: true,
    }

    _validSort(o) {
        let s = o ? String(o).split("-")[0] : "mr";
        return ["mr", "mv", "mv_m", "mv_w", "mv_t", "mp", "tf"].indexOf(s) >= 0 ? s : "mr";
    }

    _validSortGroup() {
        return {
            label: "排序",
            options: [
                "mr-最新",
                "mv-總排行",
                "mv_m-月排行",
                "mv_w-周排行",
                "mv_t-日排行",
                "mp-最多圖片",
                "tf-最多喜歡",
            ],
        }
    }

    async _weekCategories() {
        if (Array.isArray(this._weekCatsCache) && this._weekCatsCache.length > 0) return this._weekCatsCache;
        let data = JSON.parse(await this.get(`${this.baseUrl}/week`));
        let list = (data && Array.isArray(data.categories)) ? data.categories : [];
        if (list.length > 0) this._weekCatsCache = list;
        return list;
    }

    /// category comic loading related
    categoryComics = {
        load: async (category, param, options, page) => {
            options = Array.isArray(options) ? options : (options == null ? [] : [options])
            page = Number(page) || 1
            let sort = this._validSort(options[0])

            if (category === "每週必看") {
                let type = options[1] ? String(options[1]).split("-")[0] : "manga"
                if (["manga", "hanman", "another"].indexOf(type) < 0) type = "manga"
                let weekId = options[0] ? String(options[0]).split("-")[0] : ""
                if (!weekId || weekId === "undefined") {
                    try {
                        let wk = await this._weekCategories()
                        if (wk.length > 0 && wk[0]["id"] != null) weekId = String(wk[0]["id"])
                    } catch (e) { /* ignore */ }
                }
                if (!weekId) throw "Unable to load weekly categories"
                let res = await this.get(`${this.baseUrl}/week/filter?id=${encodeURIComponent(weekId)}&type=${type}&page=0`)
                let data = JSON.parse(res)
                let comics = (data.list ?? []).map((e) => this.parseComic(e))
                // /week/filter 一次返回整期數組(實測 page 參數被忽略), 故 maxPage 恆為 1
                return {
                    comics: comics,
                    maxPage: 1
                }
            }

            let url;
            let p = param === undefined || param === null ? null : String(param)
            if (p !== null && p.indexOf("search:") === 0) {
                let raw = p.substring("search:".length)
                let kw = raw
                try { kw = decodeURIComponent(raw) } catch (e) { /* keep raw */ }
                url = `${this.baseUrl}/search?search_query=${encodeURIComponent(kw)}&o=${sort}&page=${page}`
            } else {
                let slug = p !== null ? p : ""
                if (p === null) {
                    // param 缺失時從分類定義中找回真實 slug / 搜索參數
                    let found = null
                    for (let part of (this.category.parts || [])) {
                        if (!part.categories || !part.categoryParams) continue
                        let idx = part.categories.indexOf(category)
                        if (idx >= 0) { found = part.categoryParams[idx]; break }
                    }
                    if (found !== null && found !== undefined) return this.categoryComics.load(category, found, options, page)
                    slug = ""
                }
                let cParam = slug ? ("&c=" + encodeURIComponent(slug)) : ""
                url = `${this.baseUrl}/categories/filter?o=${sort}${cParam}&page=${page}`
            }

            let res = await this.get(url)
            let data = JSON.parse(res)
            let total = Number(data.total) || 0
            let content = Array.isArray(data.content) ? data.content : []
            let maxPage = total > 0 ? Math.max(1, Math.ceil(total / 80)) : 1
            let comics = content.map((e) => this.parseComic(e))
            return {
                comics: comics,
                maxPage: maxPage
            }
        },

        optionLoader: async (category, param) => {
            if (category !== "每週必看") {
                return [this._validSortGroup()]
            }
            try {
                let list = await this._weekCategories()
                let options = []
                for (let e of list) {
                    if (e && e.id != null) options.push(`${e["id"]}-${e["time"] || e["title"] || e["id"]}`)
                }
                if (options.length === 0) return [this._validSortGroup()]
                return [
                    {
                        label: "時間",
                        options: options,
                    },
                    {
                        label: "類型",
                        options: [
                            "manga-日漫",
                            "hanman-韓漫",
                            "another-其他",
                        ]
                    }
                ]
            } catch (e) {
                return [this._validSortGroup()]
            }
        },

        ranking: {
            options: [
                "mv-總排行",
                "mv_m-月排行",
                "mv_w-周排行",
                "mv_t-日排行",
            ],
            load: async (option, page) => {
                return this.categoryComics.load("總排行", "0", [option], page)
            }
        }
    }

    /// search related
    search = {
        /**
         * load search result
         * @param keyword {string}
         * @param options {(string | null)[]} - options from optionList
         * @param page {number}
         * @returns {Promise<{comics: Comic[], maxPage: number}>}
         */
        load: async (keyword, options, page) => {
            keyword = (keyword ?? "").trim()
            keyword = encodeURIComponent(keyword)
            keyword = keyword.replace(/%20/g, '+')
            options = Array.isArray(options) ? options : (options == null ? [] : [options])
            let sort = options[0] ? String(options[0]).split("-")[0] : "mr"
            // 旧实现无 optionList, 标签/分类跳转进来 options[0] 为 undefined, 拼出 o=undefined
            if (["mr", "mv", "mv_m", "mv_w", "mv_t", "mp", "tf"].indexOf(sort) < 0) {
                sort = "mr"
            }
            let url = `${this.baseUrl}/search?search_query=${keyword}&o=${sort}`
            if(page > 1) {
                url += `&page=${page}`
            }
            let res = await this.get(url)
            let data = JSON.parse(res)
            // 部分鏡像對周/日排行搜索偶爾返回加密的 total=0 空數組 (HTTP 200, 不觸發通用故障轉移)
            // 首頁有關鍵詞卻為 0 條時換下一條線路重試一次
            if (page <= 1 && keyword && !(data.content ?? []).length) {
                try {
                    let retryData = JSON.parse(await this.get(url, true))
                    if ((retryData.content ?? []).length) data = retryData
                } catch (e) { /* keep original empty result */ }
            }
            let total = Number(data.total) || 0
            let maxPage = Math.max(1, Math.ceil(total / 80))
            let comics = (data.content ?? []).map((e) => this.parseComic(e))
            return {
                comics: comics,
                maxPage: maxPage
            }
        },
        // provide options for search
        optionList: [
            {
                type: "select",
                label: "排序",
                options: [
                    "mr-最新",
                    "mv-總排行",
                    "mv_m-月排行",
                    "mv_w-周排行",
                    "mv_t-日排行",
                    "mp-最多圖片",
                    "tf-最多喜歡",
                ],
            }
        ],
    }

    favorites = {
        multiFolder: true,
        /**
         * add or delete favorite.
         * throw `Login expired` to indicate login expired, App will automatically re-login and re-add/delete favorite
         * @param comicId {string}
         * @param folderId {string}
         * @param isAdding {boolean} - true for add, false for delete
         * @param favoriteId {string?} - [Comic.favoriteId]
         * @returns {Promise<any>} - return any value to indicate success
         */
        addOrDelFavorite: async (comicId, folderId, isAdding, favoriteId) => {
            if (isAdding) {
                await this.post(`${this.baseUrl}/favorite`, `aid=${comicId}`)
                await this.post(`${this.baseUrl}/favorite_folder`, `type=move&folder_id=${folderId}&aid=${comicId}`)
            } else {
                await this.post(`${this.baseUrl}/favorite`, `aid=${comicId}`)
            }
        },
        /**
         * load favorite folders.
         * throw `Login expired` to indicate login expired, App will automatically re-login retry.
         * if comicId is not null, return favorite folders which contains the comic.
         * @param comicId {string?}
         * @returns {Promise<{folders: {[p: string]: string}, favorited: string[]}>} - `folders` is a map of folder id to folder name, `favorited` is a list of folder id which contains the comic
         */
        loadFolders: async (comicId) => {
            let res = await this.get(`${this.baseUrl}/favorite`)
            let folders = {
                "0": this.translate("All")
            }
            let json = JSON.parse(res)
            // 未登录/空收藏夹时接口可能不返回 folder_list
            for (let e of (json.folder_list ?? [])) {
                folders[e.FID.toString()] = e.name
            }
            // 传入 comicId 时应返回该漫画所属的收藏夹, 否则 App 无法显示已收藏状态
            let favorited = []
            if (comicId) {
                for (let e of (json.list ?? [])) {
                    let cid = e.id ?? e.aid
                    if (cid != null && String(cid) === String(comicId)) {
                        let fid = e.fid ?? e.FID
                        if (fid != null) favorited.push(String(fid))
                    }
                }
            }
            return {
                folders: folders,
                favorited: favorited
            }
        },
        /**
         * add a folder
         * @param name {string}
         * @returns {Promise<any>} - return any value to indicate success
         */
        addFolder: async (name) => {
            await this.post(`${this.baseUrl}/favorite_folder`, `type=add&folder_name=${encodeURIComponent(name)}`)
        },
        /**
         * delete a folder
         * @param folderId {string}
         * @returns {Promise<void>} - return any value to indicate success
         */
        deleteFolder: async (folderId) => {
            await this.post(`${this.baseUrl}/favorite_folder`, `type=del&folder_id=${folderId}`)
        },
        /**
         * load comics in a folder
         * throw `Login expired` to indicate login expired, App will automatically re-login retry.
         * @param page {number}
         * @param folder {string?} - folder id, null for non-multi-folder
         * @returns {Promise<{comics: Comic[], maxPage: number}>}
         */
        loadComics: async (page, folder) => {
            // 设置未初始化时 loadSetting 返回 undefined, 请求会变成 o=undefined
            let order = this.loadSetting('favoriteOrder') || 'mr'
            let res = await this.get(`${this.baseUrl}/favorite?folder_id=${folder}&page=${page}&o=${order}`)
            let json = JSON.parse(res)
            let total = Number(json.total) || 0
            let maxPage = Math.max(1, Math.ceil(total / 20))
            // 空收藏夹时接口不返回 list
            let comics = (json.list ?? []).map((e) => this.parseComic(e))
            return {
                comics: comics,
                maxPage: maxPage
            }
        },
        singleFolderForSingleComic: true,
    }

    /// single comic related
    comic = {
        /**
         * load comic info
         * @param id {string}
         * @returns {Promise<ComicDetails>}
         */
        loadInfo: async (id) => {
            id = String(id ?? "").trim()
            // 兼容大小写前缀: JM123 / jm123 / 123
            if (/^jm/i.test(id)) {
                id = id.substring(2)
            }
            let res = await this.get(`${this.baseUrl}/album?id=${id}`);
            let data = JSON.parse(res)
            let author = data.author ?? []
            let works = data.works ?? []
            let actors = data.actors ?? []
            let chapters = new Map()
            let series = (data.series ?? []).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
            for(let e of series) {
                let title = e.name ?? ''
                title = title.trim()
                if(title.length === 0) {
                    title = `第${e["sort"]}話`
                }
                let id = e.id.toString()
                chapters.set(id, title)
            }
            if(chapters.size === 0) {
                chapters.set(id, '第1話')
            }
            let tags = data.tags ?? []
            let related = (data["related_list"] ?? []).map((e) => new Comic({
                id: e.id.toString(),
                title: e.name,
                subtitle: e.author ?? "",
                cover: this.getCoverUrl(e.id),
                description: e.description ?? ""
            }))
            let updateTimeStamp = data["addtime"];
            let updateDate = "";
            if (updateTimeStamp) {
                let date = new Date(updateTimeStamp * 1000)
                updateDate = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
            }

            return new ComicDetails({
                title: data.name,
                cover: this.getCoverUrl(id),
                description: data.description,
                likesCount: Number(data.likes),
                chapters: chapters,
                tags: {
                    "Author": author,
                    "Tag": tags,
                    "Work": works,
                    "Actor": actors,
                    "View": data.total_views ? [data.total_views] : [],
                },
                recommend: related,
                isFavorite: data.is_favorite ?? false,
                isLiked: data.liked ?? false,
                updateTime: updateDate,
            })
        },
        /**
         * load images of a chapter
         * @param comicId {string}
         * @param epId {string?}
         * @returns {Promise<{images: string[]}>}
         */
        loadEp: async (comicId, epId) => {
            let res = await this.get(`${this.baseUrl}/chapter?id=${epId}`);
            let data = JSON.parse(res)
            if (!Array.isArray(data.images) || data.images.length === 0) {
                throw new Error('No images found in this chapter')
            }
            let images = data.images.map((e) => this.getImageUrl(epId, e))
            return {
                images: images
            }
        },
        /**
         * [Optional] provide configs for an image loading
         * @param url
         * @param comicId
         * @param epId
         * @returns {{} | Promise<{}>}
         */
        onImageLoad: (url, comicId, epId) => {
            const scrambleId = 220980
            // 取文件名再去扩展名: 部分旧章节仍是 .jpg/.png/.gif,
            // 旧实现固定截掉末尾 4 个字符(按 .webp 假设), 会算错散列 → 图片错位
            let name = url.substring(url.lastIndexOf('/') + 1)
            let dot = name.lastIndexOf('.')
            let pictureName = dot > 0 ? name.substring(0, dot) : name
            epId = Number(epId);
            let num = 0
            if(isNaN(epId) || epId < scrambleId) {
                num = 0
            } else if (epId < 268850) {
                num = 10
            } else {
                // >= 421926 uses mod 8, below uses mod 10 (same as the official client)
                let mod = epId < 421926 ? 10 : 8
                let str = epId.toString() + pictureName
                let bytes = Convert.encodeUtf8(str)
                let hash = Convert.md5(bytes)
                let hashStr = Convert.hexEncode(hash)
                let charCode = hashStr.charCodeAt(hashStr.length-1)
                let remainder = charCode % mod
                num = remainder * 2 + 2
            }
            if (num <= 1) {
                return {}
            }
            return {
                headers: this.getImgHeaders(),
                // gif 图片不需要修改
                modifyImage: url.endsWith(".gif") ? null : `
                    let modifyImage = (image) => {
                        const num = ${num}
                        let blockSize = Math.floor(image.height / num)
                        let remainder = image.height % num
                        let blocks = []
                        for(let i = 0; i < num; i++) {
                            let start = i * blockSize
                            let end = start + blockSize + (i !== num - 1 ? 0 : remainder)
                            blocks.push({
                                start: start,
                                end: end
                            })
                        }
                        let res = Image.empty(image.width, image.height)
                        let y = 0
                        for(let i = blocks.length - 1; i >= 0; i--) {
                            let block = blocks[i]
                            let currentHeight = block.end - block.start
                            res.fillImageRangeAt(0, y, image, 0, block.start, image.width, currentHeight)
                            y += currentHeight
                        }
                        return res
                    }
                `,
            }
        },
        /**
         * [Optional] provide configs for a thumbnail loading
         * @param url {string}
         * @returns {{}}
         */
        onThumbnailLoad: (url) => {
            return {
                headers: this.getImgHeaders()
            }
        },
        /**
         * [Optional] like or unlike a comic
         * @param id {string}
         * @param isLike {boolean} - true for like, false for unlike
         * @returns {Promise<void>}
         */
        likeComic: async (id, isLike) => {
            let res = await this.post(`${this.baseUrl}/like`, `id=${id}`)
            let json = JSON.parse(res)
            if (json.code !== 200 || json.status === 'error') {
                throw json.msg ?? 'Failed to like/unlike comic'
            }
            return "ok"
        },
        /**
         * [Optional] load comments
         * @param comicId {string}
         * @param subId {string?} - ComicDetails.subId
         * @param page {number}
         * @param replyTo {string?} - commentId to reply, not null when reply to a comment
         * @returns {Promise<{comments: Comment[], maxPage: number?}>}
         */
        loadComments: async (comicId, subId, page, replyTo) => {
            let res = await this.get(`${this.baseUrl}/forum?mode=manhua&aid=${comicId}&page=${page}`)
            let json = JSON.parse(res)
            // the forum api returns 10 comments per page
            const pageSize = 10
            let total = Number(json.total) || 0
            return {
                comments: (json.list ?? []).map((e) => {
                    let content = e.content ?? ''
                    let start = content.indexOf('>')
                    let end = content.lastIndexOf('<')
                    if (start >= 0 && end > start) {
                        content = content.substring(start + 1, end)
                    }
                    return new Comment({
                        avatar: e.photo ? this.getAvatarUrl(e.photo) : "",
                        userName: e.username,
                        time: e.addtime,
                        content: content,
                    })
                }),
                maxPage: Math.max(1, Math.ceil(total / pageSize))
            }
        },
        /**
         * [Optional] send a comment, return any value to indicate success
         * @param comicId {string}
         * @param subId {string?} - ComicDetails.subId
         * @param content {string}
         * @param replyTo {string?} - commentId to reply, not null when reply to a comment
         * @returns {Promise<any>}
         */
        sendComment: async (comicId, subId, content, replyTo) => {
            let res = await this.post(`${this.baseUrl}/comment`, `aid=${comicId}&comment=${encodeURIComponent(content)}&status=undefined`)
            let json = JSON.parse(res)
            if (json.status === "fail") {
                throw json.msg ?? 'Failed to send comment'
            }
            return "ok"
        },
        // {string?} - regex string, used to identify comic id from user input
        idMatch: "^(\\d+|[jJ][mM]\\d+)$",
        /**
         * [Optional] Handle tag click event
         * @param namespace {string}
         * @param tag {string}
         * @returns {{action: string, keyword: string, param: string?}}
         */
        onClickTag: (namespace, tag) => {
            return {
                action: 'search',
                keyword: tag,
            }
        },
    }


    /*
    [Optional] settings related
    Use this.loadSetting to load setting
    ```
    let setting1Value = this.loadSetting('setting1')
    console.log(setting1Value)
    ```
     */
    get settings() {
        // 域名列表会在启动时由官方下发文件刷新, 选项必须动态生成,
        // 否则刷新出 5 条线路后设置里仍只有 4 个硬编码选项
        let domainList = (JM.apiDomains && JM.apiDomains.length > 0) ? JM.apiDomains : JM.fallbackServers
        let domainOptions = domainList.map((d, i) => ({
            value: String(i + 1),
            text: `${i + 1}. ${d}`,
        }))
        return {
            refreshDomains: {
                title: "Refresh Domain List",
                type: "callback",
                buttonText: "Refresh",
                callback: () => this.refreshApiDomains(true)
            },
            refreshDomainsOnStart: {
                title: "Refresh Domain List on Startup",
                type: "switch",
                default: true,
            },
            apiDomain: {
                title: "Api Domain",
                type: "select",
                options: domainOptions,
                default: "1",
            },
            imageStream: {
                title: "Image Stream",
                type: "select",
                options: [
                    {
                        value: '1',
                    },
                    {
                        value: '2',
                    },
                    {
                        value: '3',
                    },
                    {
                        value: '4',
                    },
                ],
                default: "1",
            },
            favoriteOrder: {
                title: "Favorite Order",
                type: "select",
                options: [
                    {
                        value: 'mr',
                        text: 'Add Time',
                    },
                    {
                        value: 'mp',
                        text: 'Update Time',
                    }
                ],
                default: 'mr'
            },
            dailyCheckInTask: {
                title: "Daily Check-in Task",
                type: "switch",
                default: false
            },
            dailyCheckIn: {
                title: "Manual Check-In",
                type: "callback",
                buttonText: "Check-In",
                callback: () => this.dailyCheckIn()
            },
        }
    }

    // [Optional] translations for the strings in this config
    translation = {
        'zh_CN': {
            'Refresh Domain List': '刷新域名列表',
            'Refresh': '刷新',
            'Refresh Domain List on Startup': '启动时刷新域名列表',
            'Api Domain': 'Api域名',
            'Image Stream': '图片分流',
            'Favorite Order': '收藏夹排序',
            'Daily Check-in Task': '每日自动签到',
            'Manual Check-In': '手动签到',
            'Check-In': '签到',
            'Add Time': '添加时间',
            'Update Time': '更新时间',
            'All': '全部',
            'Author': '作者',
            'Tag': '标签',
            'Work': '作品',
            'Actor': '角色',
            'View': '浏览量',
        },
        'zh_TW': {
            'Refresh Domain List': '刷新域名列表',
            'Refresh': '刷新',
            'Refresh Domain List on Startup': '啟動時刷新域名列表',
            'Api Domain': 'Api域名',
            'Image Stream': '圖片分流',
            'Favorite Order': '收藏夾排序',
            'Daily Check-in Task': '每日自動簽到',
            'Manual Check-In': '手動簽到',
            'Check-In': '簽到',
            'Add Time': '添加時間',
            'Update Time': '更新時間',
            'All': '全部',
            'Author': '作者',
            'Tag': '標籤',
            'Work': '作品',
            'Actor': '角色',
            'View': '瀏覽量',
        },
    }
}

class MXS extends ComicSource {
    // 统一请求头 (防封: 模拟真实浏览器, Referer 跟随域名设置)
    get webHeaders() {
        return {
            "User-Agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
            "Referer": this.baseUrl + "/",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        };
    }

    // 漫画源基本信息
    name = "漫小肆";
    key = "mxs";
    version = "1.1.0";
    minAppVersion = "1.5.0";
    url = "https://cdn.jsdelivr.net/gh/senran-N/venera-configs@main/mxs.js";

    // 漫画源设置项
    settings = {
        // 域名选择功能
        domains: {
            title: "选择域名",
            type: "select",
            options: [
                { value: "https://www.mxshm.top", text: "mxshm.top" },
                { value: "https://www.jjmhw1.top", text: "jjmhw1.top" },
                { value: "https://www.jjmh.top", text: "jjmh.top" },
                { value: "https://www.jjmh.cc", text: "jjmh.cc" },
                { value: "https://www.wzd1.cc", text: "wzd1.cc" },
                { value: "https://www.wzdhm1.cc", text: "wzdhm1.cc" },
                { value: "https://www.ikanwzd.cc", text: "ikanwzd.cc" }
            ],
            default: "https://www.mxshm.top"
        },

        // 域名检测功能
        domainCheck: {
            title: "检测当前域名",
            type: "callback",
            buttonText: "检测",
            callback: () => {
                const currentDomain = this.loadSetting("domains");
                const startTime = Date.now();
                let isCompleted = false;

                // 显示加载对话框
                const loadingId = UI.showLoading(() => {
                    UI.showMessage("检测已取消");
                    isCompleted = true;
                });

                // 10秒超时检测
                setTimeout(() => {
                    if (!isCompleted) {
                        UI.cancelLoading(loadingId);
                        UI.showMessage("❌ 连接超时，可能需要 🚀");
                        isCompleted = true;
                    }
                }, 10000);

                // 测试网络连接
                Network.get(currentDomain, this.webHeaders).then(res => {
                    if (isCompleted) return;
                    const delay = Date.now() - startTime;
                    UI.cancelLoading(loadingId);
                    UI.showMessage(`✅ 连接正常，延迟: ${delay}ms`);
                    isCompleted = true;
                }).catch(() => {
                    if (isCompleted) return;
                    UI.cancelLoading(loadingId);
                    UI.showMessage("❌ 连接失败，可能需要 🚀");
                    isCompleted = true;
                });
            }
        }
    };

    // 获取基础URL
    get baseUrl() {
        return this.loadSetting("domains");
    }

    // 从 book 链接中提取漫画ID (兼容 "/book/123" 与 "book/123")
    extractBookId(href) {
        if (!href) return null;
        const parts = href.split("/").filter(Boolean);
        const idx = parts.indexOf("book");
        if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];
        return null;
    }

    // 解析新版网格列表 (首页/更新页/列表页: ul.manga-list-2 li)
    parseMangaList(items) {
        const comics = [];
        for (let item of items) {
            const id = this.extractBookId(item.querySelector(".manga-list-2-cover a")?.attributes?.href);
            const title = item.querySelector(".manga-list-2-title a")?.text?.trim();
            const description = item.querySelector(".manga-list-2-tip")?.text?.trim();
            const cover = item.querySelector(".manga-list-2-cover img")?.attributes?.["data-original"];
            if (id && title) {
                comics.push(new Comic({
                    id: id,
                    title: title,
                    cover: cover || `${this.baseUrl}/static/upload/book/${id}/cover.jpg`,
                    description: description
                }));
            }
        }
        return comics;
    }

    // 解析排行榜 (新版: <a> 包裹 <li>, 榜单 id 为 rankList_1/2/3)
    parseRankList(doc, listId) {
        const list = doc.querySelector("#" + listId);
        if (!list) return [];
        const comics = [];
        for (let a of list.querySelectorAll("a[href*='book/']")) {
            const id = this.extractBookId(a.attributes?.href);
            const title = a.attributes?.title || a.querySelector(".rank-list-info-right-title")?.text?.trim();
            const description = a.querySelector(".rank-list-info-right-subtitle")?.text?.trim();
            const cover = a.querySelector(".rank-list-cover img")?.attributes?.["data-original"];
            if (id && title) {
                comics.push(new Comic({
                    id: id,
                    title: title,
                    cover: cover || `${this.baseUrl}/static/upload/book/${id}/cover.jpg`,
                    description: description
                }));
            }
        }
        return comics;
    }

    // 解析搜索结果 (新版: ul.book-list li)
    parseBookList(items) {
        const comics = [];
        for (let item of items) {
            const id = this.extractBookId(item.querySelector(".book-list-cover a")?.attributes?.href);
            const title = item.querySelector(".book-list-info-title")?.text?.trim();
            const description = item.querySelector(".book-list-info-desc")?.text?.trim();
            const author = item.querySelector(".book-list-info-bottom-item")?.text?.replace(/^作者：/, "").trim();
            const cover = item.querySelector(".book-list-cover img")?.attributes?.["data-original"];
            if (id && title) {
                comics.push(new Comic({
                    id: id,
                    title: title,
                    subTitle: author,
                    cover: cover || `${this.baseUrl}/static/upload/book/${id}/cover.jpg`,
                    description: description
                }));
            }
        }
        return comics;
    }

    // 解析评论列表 (新版页面评论为动态加载, 静态解析结果为空)
    parseCommentList(items) {
        const comments = [];
        for (let item of items) {
            const userName = item.querySelector(".title")?.text?.trim();
            const content = item.querySelector(".content")?.text?.trim();
            const time = item.querySelector(".bottom")?.text?.match(/\d{4}-\d{2}-\d{2}/)?.[0]?.trim();
            const avatar = item.querySelector(".cover img")?.attributes?.src;
            if (userName && content) {
                comments.push(new Comment({
                    userName: userName,
                    avatar: `${this.baseUrl}${avatar}`,
                    content: content,
                    time: time
                }));
            }
        }
        return comments;
    }

    // 执行网络请求并返回HTML文档对象
    async fetchDocument(url) {
        const res = await Network.get(url, this.webHeaders);

        if (res.status !== 200) {
            throw `请求失败: ${res.status}`;
        }

        return new HtmlDocument(res.body);
    }

    // === 探索页面配置 ===
    explore = [
        {
            title: "漫小肆",
            type: "multiPartPage",
            load: async (page) => {
                const doc = await this.fetchDocument(this.baseUrl);

                // 首页三个板块: 万人追更 / 最热漫画 / 完结优选
                const sectionTitles = ["万人追更", "最热漫画", "完结优选"];
                const viewMoreCats = ["最近更新", "全部漫画", "排行榜"];

                const sections = [];
                const lists = doc.querySelectorAll("ul.manga-list-2");
                for (let i = 0; i < lists.length && i < 3; i++) {
                    const comics = this.parseMangaList(lists[i].querySelectorAll("li"));
                    if (comics.length) {
                        sections.push({
                            title: sectionTitles[i] || "推荐",
                            comics: comics,
                            viewMore: {
                                page: "category",
                                attributes: { category: viewMoreCats[i] || "全部漫画" }
                            }
                        });
                    }
                }

                doc.dispose();
                return sections;
            }
        }
    ];

    // === 分类页面配置 ===
    category = {
        title: "漫小肆",
        parts: [
            {
                name: "推荐",
                type: "fixed",
                categories: ["最近更新", "排行榜", "全部漫画"],
                itemType: "category"
            },
            {
                name: "题材",
                type: "fixed",
                categories: [
                    "都市", "校园", "青春", "性感", "长腿", "多人", "御姐", "巨乳",
                    "新婚", "媳妇", "暧昧", "清纯", "调教", "少妇", "风骚", "同居",
                    "淫乱", "好友", "女神", "诱惑", "偷情", "出轨", "正妹", "家教"
                ],
                itemType: "category"
            }
        ],
        enableRankingPage: false
    };

    // === 分类漫画加载配置 ===
    categoryComics = {
        // 加载分类漫画
        load: async (category, param, options, page) => {
            // 根据分类构建不同的请求URL
            let url;
            if (category === "最近更新") {
                url = `${this.baseUrl}/update?page=${page}`;
            } else if (category === "排行榜") {
                url = `${this.baseUrl}/rank`;
            } else {
                const tag = (category !== "全部漫画") ? category : "全部";
                const area = options?.[0] || "-1";
                const end = options?.[1] || "-1";
                url = `${this.baseUrl}/booklist?tag=${encodeURIComponent(tag)}&area=${area}&end=${end}&page=${page}`;
            }

            const doc = await this.fetchDocument(url);
            let comics = [];
            let maxPage = 1;

            // 排行榜特殊处理 (新版只有三个榜: 新番榜/人气榜/完结榜)
            if (category === "排行榜") {
                const selectedRank = options?.[0] || "new";
                const rankMapping = {
                    "new": "rankList_1",
                    "popular": "rankList_2",
                    "end": "rankList_3"
                };
                comics = this.parseRankList(doc, rankMapping[selectedRank] || "rankList_1");
            } else {
                // 普通分类/更新页: 新版统一使用 ul.manga-list-2 网格
                comics = this.parseMangaList(doc.querySelectorAll("ul.manga-list-2 li"));

                // 解析最大页数 (排行榜不分页)
                const pageLinks = doc.querySelectorAll(".pagination a[href*='page=']");
                for (let link of pageLinks) {
                    const match = link.attributes?.href?.match(/page=(\d+)/);
                    if (match) {
                        const pageNum = parseInt(match[1]);
                        if (!isNaN(pageNum) && pageNum > maxPage) {
                            maxPage = pageNum;
                        }
                    }
                }
            }

            doc.dispose();
            return { comics, maxPage };
        },

        // 动态加载分类选项
        optionLoader: async (category, param) => {
            if (category === "最近更新") {
                return [];
            } else if (category === "排行榜") {
                return [{
                    options: [
                        "new-新番榜",
                        "popular-人气榜",
                        "end-完结榜"
                    ]
                }];
            } else {
                return [
                    {
                        label: "地区",
                        options: [
                            "-全部",
                            "1-韩国",
                            "2-日本",
                            "3-台湾"
                        ]
                    },
                    {
                        label: "状态",
                        options: [
                            "-全部",
                            "0-连载",
                            "1-完结"
                        ]
                    }
                ];
            }
        }
    };

    // === 搜索功能配置 ===
    search = {
        // 搜索漫画
        load: async (keyword, options, page) => {
            const url = `${this.baseUrl}/search?keyword=${encodeURIComponent(keyword)}`;
            const doc = await this.fetchDocument(url);
            const comics = this.parseBookList(doc.querySelectorAll("ul.book-list li"));

            doc.dispose();
            return {
                comics: comics,
                maxPage: 1
            };
        },
        enableTagsSuggestions: false
    };

    // === 漫画详情和阅读功能配置 ===
    comic = {
        // 加载漫画详情
        loadInfo: async (id) => {
            const url = `${this.baseUrl}/book/${id}`;
            const doc = await this.fetchDocument(url);

            // 提取标题信息 (新版: .detail-main-info-title)
            const title = doc.querySelector(".detail-main-info-title")?.text?.trim();

            // 提取别名/作者/地区 (新版: .detail-main-info-author 段落)
            let author = "";
            let subTitle = "";
            let area = "";
            const subTitleElems = doc.querySelectorAll(".detail-main-info-author");
            for (let elem of subTitleElems) {
                const text = elem.text;
                if (text.includes("别名：")) subTitle = text.replace("别名：", "").trim();
                else if (text.includes("作者：")) author = text.replace("作者：", "").trim();
                else if (text.includes("地区：")) area = text.replace("地区：", "").trim();
            }
            const authors = author ? author.split("&").map(a => a.trim()).filter(a => a) : [];

            // 提取描述信息 (新版: .detail-desc)
            const description = doc.querySelector(".detail-desc")?.text?.trim();

            // 提取封面 (新版: .detail-main-cover img 的 data-original)
            const cover = doc.querySelector(".detail-main-cover img")?.attributes?.["data-original"]
                || `${this.baseUrl}/static/upload/book/${id}/cover.jpg`;

            // 提取标签信息 (新版: .detail-main-info-class a)
            const tagList = [];
            const tagElems = doc.querySelectorAll(".detail-main-info-class a");
            for (let elem of tagElems) {
                const tagName = elem.text?.trim();
                if (tagName) tagList.push(tagName);
            }

            // 提取章节列表 (新版: a.chapteritem, href 为 /chapter/{id})
            const chapters = {};
            const chapterElems = doc.querySelectorAll("a.chapteritem");
            for (let elem of chapterElems) {
                const chapterUrl = elem.attributes?.href;
                const chapterTitle = elem.text?.trim();
                if (chapterUrl && chapterTitle) {
                    const chapterId = chapterUrl.split("/").filter(Boolean).pop();
                    if (chapterId) chapters[chapterId] = chapterTitle;
                }
            }

            // 提取推荐漫画 (新版: #recommand .buy-manga)
            const recommend = [];
            const recommendElems = doc.querySelectorAll("#recommand .buy-manga");
            for (let elem of recommendElems) {
                const rid = this.extractBookId(elem.querySelector("a")?.attributes?.href);
                const rtitle = elem.querySelector(".buy-manga-title")?.text?.trim();
                const rauthor = elem.querySelector(".buy-manga-author")?.text?.trim();
                const rcover = elem.querySelector(".buy-manga-cover img")?.attributes?.src;
                if (rid && rtitle) {
                    recommend.push(new Comic({
                        id: rid,
                        title: rtitle,
                        subTitle: rauthor,
                        cover: rcover
                    }));
                }
            }

            // 提取评论 (新版页面评论为动态加载, 静态解析结果为空)
            const comments = this.parseCommentList(doc.querySelectorAll(".view-comment-main .postlist li.dashed"));

            doc.dispose();

            // 创建并返回漫画详情对象
            const tags = {
                "作者": authors,
                "题材": tagList
            };
            if (area) tags["地区"] = [area];
            return new ComicDetails({
                title: title,
                subTitle: subTitle,
                cover: cover,
                description: description,
                tags: tags,
                chapters: chapters,
                recommend: recommend,
                commentCount: comments.length,
                url: url,
                comments: comments
            });
        },

        // 加载章节图片
        loadEp: async (comicId, epId) => {
            const url = `${this.baseUrl}/chapter/${epId}`;
            const doc = await this.fetchDocument(url);

            // 提取章节图片 (新版: #cp_img 内的懒加载图片)
            const images = [];
            const imageElems = doc.querySelectorAll("#cp_img img");
            for (let img of imageElems) {
                const src = img.attributes?.["data-original"] || img.attributes?.src;
                if (src) images.push(src);
            }

            if (images.length === 0) {
                doc.dispose();
                throw "本章中未找到图片";
            }

            doc.dispose();
            return {
                images: images
            };
        },

        // 加载评论列表 (新版页面评论为动态加载, 此处保持兼容返回空列表)
        loadComments: async (comicId, subId, page, replyTo) => {
            return {
                comments: [],
                maxPage: 0
            };
        },

        // 处理标签点击事件
        onClickTag: (namespace, tag) => {
            // 作者标签跳转到搜索页面
            if (namespace === "作者") {
                return {
                    page: "search",
                    attributes: {
                        keyword: tag
                    }
                };
            }
            // 题材标签跳转到分类页面
            else if (namespace === "题材") {
                return {
                    page: "category",
                    attributes: {
                        category: tag
                    }
                };
            }
        },
        enableTagsTranslate: false
    };
}

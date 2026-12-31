// The game can have several different pieces with the same translated name.
// A missing description must not fall back to a neighboring ID or to another part.
var FeriasInfo = (function (document) {
    "use strict";
    var base = document.currentScript.src.replace(/[^/]+$/, ""), loading = {};
    if (!window.FeriasGameIndex) return null;
    var absent = Object.create(null);
    FeriasGameIndex.absent.forEach(function (id) { absent[id] = true; });
    var style = document.createElement("style");
    style.textContent = ".gameInfo{display:block;margin:.18em 0;white-space:normal;text-align:left}" +
        ".gameInfo>summary,.gameExtras>summary{cursor:pointer;color:#325b75;font-size:90%}" +
        ".gameInfo>div{font-size:100%;margin-left:0;white-space:pre-wrap;line-height:1.45;padding:.3em .5em;border-left:2px solid #849ca5;background:#f4f7f8;color:#193040;min-width:13em}" +
        ".gameExtras{margin:.8em 0;padding:.5em;border:1px solid #b0bec5;max-width:48em}" +
        ".gameExtras>p{font-size:90%;margin:.5em 0}.gameExtras>div{padding:.4em 0;border-top:1px solid #ddd}" +
        ".gameExtras small{color:#51616b;margin-left:.7em}";
    document.head.appendChild(style);

    function tag(key) {
        if (absent[key] || !/^(?:i|b[hbawlHB]|w[0-9ABCDacm])[0-9A-F]{4}$/.test(key)) return "";
        return '<details class="gameInfo" data-game-id="' + key +
            '"><summary>게임 설명</summary><div></div></details>';
    }

    function load(letter, done) {
        var entry = FeriasGameIndex.versions[letter], variable = "FeriasGame" + entry[0];
        if (window[variable]) return done(window[variable]);
        if (loading[letter]) return loading[letter].push(done);
        loading[letter] = [done];
        var script = document.createElement("script");
        script.src = base + "game" + entry[0] + ".js?dataSync=" + entry[1];
        script.onload = script.onerror = function () {
            var handlers = loading[letter];
            delete loading[letter];
            for (var i = 0; i < handlers.length; i++) handlers[i](window[variable]);
        };
        document.head.appendChild(script);
    }

    document.addEventListener("toggle", function (event) {
        var box = event.target, key = box.getAttribute && box.getAttribute("data-game-id");
        if (!box.open || !key || !box.classList.contains("gameInfo")) return;
        var body = box.lastChild;
        body.textContent = "게임 설명을 불러오는 중…";
        load(key[0], function (data) {
            body.textContent = data ? data[1][data[0][key]] || "이 장비에 등록된 게임 설명이 없습니다."
                                    : "설명을 읽지 못했습니다. 닫았다가 다시 열어 주세요.";
        });
    }, true);

    function extraResults(container, type, match, regular) {
        var box = document.createElement("details"), title = document.createElement("summary");
        var issue = document.createElement("p"), rows = FeriasGameIndex.extra, count = 0;
        container.textContent = "";
        if (!match) return 0;
        box.className = "gameExtras";
        box.appendChild(title);
        issue.textContent = "게임에 이름과 설명이 등록돼 있습니다. 성능과 현재 입수 가능 여부는 확인되지 않았습니다.";
        box.appendChild(issue);
        for (var key in rows) {
            if (key[0] !== type || !match(rows[key][0], rows[key][1])) continue;
            var row = document.createElement("div"), meta = document.createElement("small");
            row.textContent = rows[key][0];
            meta.textContent = rows[key][1] + " · ID " + key.slice(-4);
            row.appendChild(meta);
            if (type === "i") {
                var description = document.createElement("div");
                description.setAttribute("data-item-id", key);
                row.appendChild(description);
            } else {
                row.insertAdjacentHTML("beforeend", tag(key));
            }
            box.appendChild(row);
            count++;
        }
        if (count) {
            title.textContent = (type === "i" ? "아이템" : "근접 무기") + " · 게임 설명만 확인된 ID " + count + "개";
            box.open = !regular;
            container.appendChild(box);
            if (type === "i") load(type, function (data) {
                var descriptions = box.querySelectorAll("[data-item-id]");
                for (var i = 0; i < descriptions.length; i++) {
                    var element = descriptions[i], id = element.getAttribute("data-item-id");
                    element.textContent = data ? data[1][data[0][id]] || "—" : "설명을 읽지 못했습니다.";
                }
            });
        }
        return count;
    }

    return { tag: tag, extraResults: extraResults };
})(document);

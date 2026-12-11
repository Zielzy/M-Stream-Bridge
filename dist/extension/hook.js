// ==M-Stream Bridge==
// @name        M-Stream Bridge
// @version     3.4.2
// @author      Zielzy
// @description Local bridge for non-DRM browser streams and Migaku Player.
// @homepage    https://github.com/Zielzy/M-Stream-Bridge
// ==/M-Stream Bridge==


!function() {
    "use strict";
    if (window.__MSTREAM_HOOKED__) return;
    window.__MSTREAM_HOOKED__ = !0;
    const FEATURES_XHR = !0, FEATURES_PARSE_MASTER = !0, FEATURES_STEALTH = !1, FEATURES_METRICS = !1, METRICS = {
        fetch: 0,
        xhr: 0,
        master: 0,
        variant: 0,
        redirect: 0,
        duplicate: 0,
        sent: 0,
        ignored: 0
    };
    function trackMetric(key) {
        FEATURES_METRICS && void 0 !== METRICS[key] && METRICS[key]++;
    }
    function notifyIsolatedWorld(url, method = "GET", type = "FETCH", extra = {}) {
        if ("string" == typeof url) try {
            window.postMessage({
                source: "__MSTREAM__",
                version: 1,
                type: type,
                payload: {
                    url: url,
                    method: method,
                    ...extra
                }
            }, "*"), trackMetric("sent");
        } catch (err) {}
    }
    function isTargetUrl(url) {
        if ("string" != typeof url || !url) return !1;
        if (!url.startsWith("http://") && !url.startsWith("https://")) return !1;
        const u = url.toLowerCase();
        return !(u.includes(".js") || u.includes(".css") || u.includes(".png") || u.includes(".jpg") || u.includes(".woff") || u.includes(".json")) && (!(u.includes(".ts") || u.includes(".m4s") || u.match(/seg-\d/)) && u.includes(".m3u8"));
    }
    function isSubtitleTargetUrl(url) {
        if ("string" != typeof url || !url) return !1;
        if (!url.startsWith("http://") && !url.startsWith("https://")) return !1;
        const u = url.toLowerCase();
        return !!/\.(?:vtt|srt|ass|ssa)(?:$|[?#])/.test(u) && (!/(?:^|[\/._-])(?:thumbs?|thumbnails?|sprites?|storyboards?|previews?|trickplay|bif)(?:[\/._-]|\d|$)/.test(u) && !/(?:^|[\/._-])(?:seg|chunk|part)[-_]?\d+|\b\d{3,}\.vtt(?:$|[?#])/.test(u));
    }
    function extractHlsSubtitles(text, baseUrl) {
        if (!text || !text.includes("#EXT-X-MEDIA") || !text.toUpperCase().includes("TYPE=SUBTITLES")) return;
        const tracks = [];
        for (const rawLine of text.split(/\r?\n/)) {
            const line = rawLine.trim();
            if (!line.startsWith("#EXT-X-MEDIA") || !line.toUpperCase().includes("TYPE=SUBTITLES")) continue;
            const uriMatch = line.match(/URI="([^"]+)"/);
            if (uriMatch) try {
                const absUrl = new URL(uriMatch[1], baseUrl).href, nameMatch = line.match(/NAME="([^"]+)"/), langMatch = line.match(/LANGUAGE="([^"]+)"/);
                tracks.push({
                    url: absUrl,
                    label: nameMatch ? nameMatch[1] : "",
                    language: langMatch ? langMatch[1] : "",
                    format: /\.m3u8(?:$|[?#])/i.test(absUrl) ? "hls_vtt" : "",
                    source: "hls"
                });
            } catch (_e) {}
        }
        tracks.length && notifyIsolatedWorld(baseUrl, "GET", "SUBTITLE_HLS", {
            tracks: tracks,
            stream_url: baseUrl
        });
    }
    let fetchRestore = null, xhrRestore = null;
    if (!0) {
        const originalFetch = window.fetch;
        function extractUrlAndMethod(args) {
            let url = "", method = "GET";
            try {
                const first = args[0];
                "string" == typeof first ? (url = first, args[1] && args[1].method && (method = args[1].method)) : first instanceof URL ? (url = first.href, 
                args[1] && args[1].method && (method = args[1].method)) : first instanceof Request && (url = first.url, 
                method = first.method || "GET");
            } catch (_e) {}
            return {
                url: url,
                method: method
            };
        }
        async function handleStreamFetch(ctx, args, url, method) {
            trackMetric("fetch");
            let isMaster = !1;
            try {
                const response = await originalFetch.apply(ctx, args), finalUrl = response && response.url ? response.url : url;
                if (finalUrl !== url && trackMetric("redirect"), FEATURES_PARSE_MASTER && response && response.clone) try {
                    const clone = response.clone(), text = await clone.text();
                    text.includes("#EXT-X-STREAM-INF") ? (isMaster = !0, trackMetric("master"), extractHlsSubtitles(text, finalUrl)) : trackMetric("variant");
                } catch (e) {}
                return notifyIsolatedWorld(finalUrl, method, "FETCH", {
                    isMaster: isMaster
                }), response;
            } catch (error) {
                throw error;
            }
        }
        function hookedFetch(...args) {
            if (window.__MSTREAM_DISABLED__) return originalFetch.apply(this, args);
            const {url: url, method: method} = extractUrlAndMethod(args);
            return isTargetUrl(url) ? handleStreamFetch(this, args, url, method) : (isSubtitleTargetUrl(url) ? notifyIsolatedWorld(url, method, "SUBTITLE") : trackMetric("ignored"), 
            originalFetch.apply(this, args));
        }
        window.fetch = hookedFetch, fetchRestore = enabled => {
            window.fetch = enabled ? hookedFetch : originalFetch;
        }, FEATURES_STEALTH && (window.fetch.toString = () => "function fetch() { [native code] }");
    }
    if (FEATURES_XHR) {
        const originalXhrOpen = XMLHttpRequest.prototype.open, xhrState = new WeakMap, attachedListeners = new WeakSet;
        function hookedXhrOpen(method, url, ...rest) {
            if (window.__MSTREAM_DISABLED__) return originalXhrOpen.call(this, method, url, ...rest);
            try {
                const urlStr = "string" == typeof url ? url : String(url);
                isTargetUrl(urlStr) ? (attachedListeners.has(this) || (attachedListeners.add(this), 
                this.addEventListener("load", function() {
                    const state = xhrState.get(this);
                    if (!state) return;
                    const finalUrl = this.responseURL || state.url;
                    finalUrl !== state.url && trackMetric("redirect");
                    let isMaster = !1;
                    if (FEATURES_PARSE_MASTER) {
                        let text = "";
                        try {
                            this.responseType && "text" !== this.responseType ? "arraybuffer" === this.responseType && this.response && (text = new TextDecoder("utf-8").decode(this.response)) : text = this.responseText || "";
                        } catch (_e) {}
                        text && (text.includes("#EXT-X-STREAM-INF") ? (isMaster = !0, trackMetric("master"), 
                        extractHlsSubtitles(text, finalUrl)) : trackMetric("variant"));
                    }
                    notifyIsolatedWorld(finalUrl, state.method, "XHR", {
                        isMaster: isMaster
                    }), xhrState.delete(this);
                }, {
                    once: !0
                })), xhrState.set(this, {
                    url: urlStr,
                    method: method
                }), trackMetric("xhr")) : (isSubtitleTargetUrl(urlStr) && notifyIsolatedWorld(urlStr, method, "SUBTITLE"), 
                xhrState.delete(this), trackMetric("ignored"));
            } catch (e) {}
            return originalXhrOpen.call(this, method, url, ...rest);
        }
        XMLHttpRequest.prototype.open = hookedXhrOpen, xhrRestore = enabled => {
            XMLHttpRequest.prototype.open = enabled ? hookedXhrOpen : originalXhrOpen;
        }, FEATURES_STEALTH && (XMLHttpRequest.prototype.open.toString = () => "function open() { [native code] }");
    }
    function notifyNavigation() {
        try {
            window.postMessage({
                source: "__MSTREAM__",
                version: 1,
                type: "NAV",
                payload: {
                    href: window.location.href
                }
            }, "*");
        } catch (e) {}
    }
    const originalPushState = history.pushState;
    history.pushState = function(...args) {
        const res = originalPushState.apply(this, args);
        return notifyNavigation(), res;
    };
    const originalReplaceState = history.replaceState;
    history.replaceState = function(...args) {
        const res = originalReplaceState.apply(this, args);
        return notifyNavigation(), res;
    }, window.addEventListener("popstate", notifyNavigation), window.addEventListener("message", function(event) {
        if (event.source === window && event.data && "__MSTREAM_CTRL__" === event.data.source && "SET_ENABLED" === event.data.type) {
            const enabled = Boolean(event.data.enabled);
            window.__MSTREAM_DISABLED__ = !enabled, fetchRestore && fetchRestore(enabled), xhrRestore && xhrRestore(enabled);
        }
    });
}();

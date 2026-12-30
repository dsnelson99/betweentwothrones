/* One live-chapter list for Library gating.
   live-chapters.json is the published set, matching the ch/*.json files.
   Add a chapter there when its ch/{book}-{n}.json file goes live. */
(function (root) {
  var FALLBACK = ["1-1","1-2","1-3","1-4","1-5","1-6","1-7","1-8","1-9","1-10","1-11","1-12","1-13","1-14","1-15","1-16","1-17","2-1","2-2","2-3","2-4","2-5","2-6","2-7","2-8","2-9","2-10"];

  root.BTT_FALLBACK_LIVE_CHAPTERS = FALLBACK.slice();
  root.discoverLiveChapters = function () {
    return fetch("live-chapters.json")
      .then(function (r) { if (!r.ok) throw new Error("missing"); return r.json(); })
      .then(function (list) {
        return Array.isArray(list) && list.length ? list.map(String) : FALLBACK.slice();
      })
      .catch(function () { return FALLBACK.slice(); });
  };
  root.isLiveChapter = function (chapter, live) {
    return (live || FALLBACK).indexOf(String(chapter)) !== -1;
  };
  root.liveChaptersOf = function (entry, live) {
    return (entry.chapters || []).filter(function (chapter) {
      return root.isLiveChapter(chapter, live);
    });
  };
  root.isPublishedEntry = function (entry, live) {
    if (!entry || entry.hold) return false;
    return root.liveChaptersOf(entry, live).length > 0;
  };
})(window);

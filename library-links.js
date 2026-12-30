/* Shared Library lookups for the reader and the Codex.
   Uses the same live-chapter gate as library.html. */
(function (root) {
  var cache = null;
  function load() {
    if (cache) return cache;
    cache = Promise.all([
      discoverLiveChapters(),
      fetch("library-entries.json").then(function (r) {
        if (!r.ok) throw new Error("missing");
        return r.json();
      })
    ]).then(function (pair) {
      var live = pair[0];
      var entries = pair[1].filter(function (entry) {
        return isPublishedEntry(entry, live);
      }).map(function (entry) {
        return {
          id: entry.id,
          title: entry.title,
          related_codex: entry.related_codex || [],
          chapters: liveChaptersOf(entry, live)
        };
      });
      return { live: live, entries: entries };
    });
    return cache;
  }
  root.BTTLibrary = {
    load: load,
    forChapter: function (book, chapter) {
      var key = String(book) + "-" + String(chapter);
      return load().then(function (data) {
        if (!isLiveChapter(key, data.live)) return [];
        return data.entries.filter(function (entry) {
          return entry.chapters.indexOf(key) !== -1;
        });
      });
    },
    forCodexName: function (name) {
      return load().then(function (data) {
        return data.entries.filter(function (entry) {
          return entry.related_codex.indexOf(name) !== -1;
        });
      });
    }
  };
})(window);

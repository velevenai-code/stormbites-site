(function () {
  var latestSection = document.getElementById("latest-section");
  var latestGrid = document.getElementById("latest-grid");
  var comingSection = document.getElementById("coming-up");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".premiere[data-video-id]"));

  function formatDate(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "America/Los_Angeles",
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function markLive(article, info) {
    if (!article || article.classList.contains("is-live")) return;
    var id = article.getAttribute("data-video-id");
    var url = (info && info.url) || ("https://www.youtube.com/watch?v=" + encodeURIComponent(id));
    var thumb = (info && info.thumbnail) || ("https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg");
    article.classList.add("is-live");
    var badge = article.querySelector(".badge");
    if (badge) {
      badge.textContent = "Now on YouTube";
      badge.classList.add("badge-live");
    }
    var thumbBox = article.querySelector(".premiere-thumb");
    if (thumbBox) {
      thumbBox.hidden = false;
      thumbBox.innerHTML = '<img src="' + escapeHtml(thumb) + '" alt="" loading="lazy" width="640" height="360">';
    }
    var link = document.createElement("a");
    link.className = article.className;
    link.href = url;
    link.rel = "noopener noreferrer";
    for (var i = 0; i < article.attributes.length; i++) {
      var attr = article.attributes[i];
      if (attr.name !== "class") link.setAttribute(attr.name, attr.value);
    }
    while (article.firstChild) link.appendChild(article.firstChild);
    article.parentNode.replaceChild(link, article);
  }

  function renderLatest(videos) {
    if (!latestSection || !latestGrid || !videos || !videos.length) return;
    latestGrid.innerHTML = "";
    videos.forEach(function (v) {
      var id = v.id || "";
      var url = v.url || (id ? "https://www.youtube.com/watch?v=" + encodeURIComponent(id) : "#");
      var thumb =
        v.thumbnail ||
        (id ? "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg" : "");
      var title = escapeHtml(v.title || "Stormbites Short");
      var date = formatDate(v.published);
      var li = document.createElement("li");
      li.innerHTML =
        '<a class="card" href="' +
        escapeHtml(url) +
        '" rel="noopener noreferrer">' +
        '<div class="thumb">' +
        (thumb
          ? '<img src="' + escapeHtml(thumb) + '" alt="" loading="lazy" width="720" height="1280">'
          : "") +
        "</div>" +
        '<div class="card-body"><p class="card-title">' +
        title +
        "</p>" +
        (date ? '<p class="card-meta">' + escapeHtml(date) + "</p>" : "") +
        "</div></a>";
      latestGrid.appendChild(li);
    });
    latestSection.hidden = false;
  }

  function byId(list) {
    var map = {};
    (list || []).forEach(function (v) {
      if (v && v.id) map[v.id] = v;
    });
    return map;
  }

  function oembed(id) {
    var url =
      "https://www.youtube.com/oembed?format=json&url=" +
      encodeURIComponent("https://www.youtube.com/watch?v=" + id);
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error("private");
        return res.json();
      })
      .then(function (data) {
        return {
          id: id,
          title: data.title,
          url: "https://www.youtube.com/watch?v=" + id,
          thumbnail: data.thumbnail_url,
        };
      });
  }

  var jsonUrl = new URL("videos.json", window.location.href).toString();
  fetch(jsonUrl, { credentials: "same-origin" })
    .then(function (res) {
      if (!res.ok) throw new Error("no feed");
      return res.json();
    })
    .catch(function () {
      return { videos: [] };
    })
    .then(function (data) {
      var publicVideos = (data && data.videos) || [];
      var known = byId(publicVideos);
      var upcomingIds = {};
      var now = Date.now();
      var probes = [];

      cards.forEach(function (article) {
        var id = article.getAttribute("data-video-id");
        var premiere = article.getAttribute("data-premiere");
        upcomingIds[id] = true;
        if (known[id]) {
          markLive(article, known[id]);
          return;
        }
        if (premiere && Date.parse(premiere) <= now) {
          probes.push(
            oembed(id)
              .then(function (info) {
                known[id] = info;
                var el = document.querySelector('.premiere[data-video-id="' + id + '"]');
                markLive(el, info);
              })
              .catch(function () {})
          );
        }
      });

      var extras = publicVideos.filter(function (v) {
        return v && v.id && !upcomingIds[v.id];
      });
      if (extras.length) renderLatest(publicVideos);

      return Promise.all(probes).then(function () {
        var remaining = document.querySelectorAll(".premiere[data-video-id]:not(.is-live)");
        if (comingSection && remaining.length === 0) comingSection.hidden = true;
      });
    });
})();

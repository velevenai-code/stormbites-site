(function () {
  var root = document.getElementById("shorts");
  if (!root) return;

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

  function render(videos) {
    if (!videos || !videos.length) return;
    var ul = document.createElement("ul");
    ul.className = "grid";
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
        '<div class="card-body">' +
        '<p class="card-title">' +
        title +
        "</p>" +
        (date ? '<p class="card-meta">' + escapeHtml(date) + "</p>" : "") +
        "</div></a>";
      ul.appendChild(li);
    });
    root.innerHTML = "";
    root.appendChild(ul);
  }

  var jsonUrl = new URL("videos.json", window.location.href).toString();
  fetch(jsonUrl, { credentials: "same-origin" })
    .then(function (res) {
      if (!res.ok) throw new Error("no feed");
      return res.json();
    })
    .then(function (data) {
      render((data && data.videos) || []);
    })
    .catch(function () {
      /* Keep the built-in empty state. */
    });
})();

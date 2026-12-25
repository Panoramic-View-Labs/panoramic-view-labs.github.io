(function () {
  "use strict";

  function dot(a, b) {
    var sum = 0;
    for (var i = 0; i < a.length && i < b.length; i++) {
      sum += a[i] * b[i];
    }
    return sum;
  }

  function norm(a) {
    return Math.sqrt(dot(a, a));
  }

  function cosine(a, b) {
    var d = norm(a) * norm(b);
    return d === 0 ? 0 : dot(a, b) / d;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, attrs[k]);
    });
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function init() {
    var dataEl = document.getElementById("pvl-syllabus-corpus");
    var svg = document.getElementById("syll-graph-svg");
    var inspector = document.getElementById("syll-inspector");
    if (!dataEl || !svg || !inspector) return;

    var corpus;
    try {
      corpus = JSON.parse(dataEl.textContent);
    } catch (e) {
      inspector.innerHTML = "<p>Could not parse syllabus corpus JSON.</p>";
      return;
    }

    var searchInput = document.getElementById("syll-search");
    var toggleVector = document.getElementById("syll-toggle-vector");
    var filterBar = document.getElementById("syll-filter-bar");

    var byKey = {};
    var incoming = {};
    var outgoing = {};
    var vectorEntities = [];

    function ensureBucket(k) {
      if (!incoming[k]) incoming[k] = [];
      if (!outgoing[k]) outgoing[k] = [];
    }

    function addEdge(src, tgt, type, rationale) {
      ensureBucket(src);
      ensureBucket(tgt);
      outgoing[src].push({ from: src, to: tgt, type: type, rationale: rationale });
      incoming[tgt].push({ from: src, to: tgt, type: type, rationale: rationale });
    }

    corpus.modules.forEach(function (m, idx) {
      byKey[m.id] = {
        kind: "module",
        id: m.id,
        label: "M" + m.number + ": " + m.title,
        shortLabel: "M" + m.number,
        moduleIndex: idx,
        data: m,
        vector: m.vector || [0.5, 0.5, 0.5, 0.5, 0.5],
      };
      vectorEntities.push(byKey[m.id]);
      (m.prerequisites || []).forEach(function (pre) {
        addEdge(pre, m.id, "prerequisite", "Module curriculum sequence");
      });
      (m.concept_keys || []).forEach(function (ck) {
        addEdge(m.id, ck, "teaches", "Primary concept taught in Module " + m.number);
      });
      (m.citation_keys || []).forEach(function (ctk) {
        addEdge(m.id, ctk, "cites", "Module " + m.number + " primary citation");
      });
      (m.proof_keys || []).forEach(function (pk) {
        addEdge(m.id, pk, "verified_by", "Module " + m.number + " reality proof");
      });
    });

    corpus.concepts.forEach(function (c) {
      byKey[c.id] = {
        kind: "concept",
        id: c.id,
        label: c.label,
        shortLabel: c.label.length > 20 ? c.label.slice(0, 18) + ".." : c.label,
        moduleId: c.module,
        data: c,
        vector: c.vector || [0.5, 0.5, 0.5, 0.5, 0.5],
      };
      vectorEntities.push(byKey[c.id]);
    });

    corpus.citations.forEach(function (cit) {
      byKey[cit.id] = {
        kind: "citation",
        id: cit.id,
        label: cit.title,
        shortLabel: cit.authors + " (" + cit.year + ")",
        data: cit,
      };
    });

    corpus.proofs.forEach(function (prf) {
      byKey[prf.id] = {
        kind: "proof",
        id: prf.id,
        label: prf.title,
        shortLabel: prf.id.replace("prf:", "Z3: "),
        data: prf,
      };
    });

    corpus.edges.forEach(function (e) {
      addEdge(e.source, e.target, e.type, e.rationale);
    });

    var pos = {};
    var W = 1040;
    var leftPad = 88;
    var colStep = (W - leftPad * 2) / Math.max(1, corpus.modules.length - 1);

    corpus.modules.forEach(function (m, idx) {
      var mx = leftPad + idx * colStep;
      var my = 112 + (idx % 2 === 0 ? -16 : 16);
      pos[m.id] = { x: mx, y: my, r: 22 };

      var cKeys = m.concept_keys || [];
      cKeys.forEach(function (ck, cIdx) {
        var rowY = 212 + cIdx * 42;
        var offsetX = (cIdx % 2 === 0 ? -14 : 14);
        pos[ck] = { x: mx + offsetX, y: rowY, r: 10 };
      });
    });

    corpus.proofs.forEach(function (prf, idx) {
      var px = 135 + idx * ((W - 270) / Math.max(1, corpus.proofs.length - 1));
      pos[prf.id] = { x: px, y: 500, r: 15 };
    });

    // Compute strong cross-module cosine vector resonance edges
    var vectorBridges = [];
    for (var i = 0; i < corpus.concepts.length; i++) {
      for (var j = i + 1; j < corpus.concepts.length; j++) {
        var a = corpus.concepts[i];
        var b = corpus.concepts[j];
        if (a.module === b.module) continue;
        var sim = cosine(a.vector, b.vector);
        if (sim >= 0.935) {
          vectorBridges.push({ source: a.id, target: b.id, sim: sim });
        }
      }
    }

    var state = {
      selected: "m8-variational-bisociation",
      filter: "all",
      query: "",
      showVector: true,
    };

    function matchesSearch(key) {
      if (!state.query) return true;
      var node = byKey[key];
      if (!node) return false;
      var hay = [
        node.id,
        node.label,
        node.data && node.data.summary,
        node.data && node.data.guiding_question,
        node.data && node.data.claim,
        node.data && node.data.authors,
      ]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(state.query) !== -1;
    }

    function isConnectedToSelection(key) {
      if (key === state.selected) return true;
      var outs = outgoing[state.selected] || [];
      var ins = incoming[state.selected] || [];
      return (
        outs.some(function (e) {
          return e.to === key;
        }) ||
        ins.some(function (e) {
          return e.from === key;
        })
      );
    }

    function renderGraph() {
      svg.innerHTML = "";
      var defs = svgEl("defs");
      var marker = svgEl("marker", {
        id: "syll-arrow",
        viewBox: "0 0 10 10",
        refX: "8",
        refY: "5",
        markerWidth: "5",
        markerHeight: "5",
        orient: "auto-start-reverse",
      });
      marker.appendChild(svgEl("path", { d: "M 0 1 L 8 5 L 0 9 z", fill: "rgba(223, 193, 120, 0.65)" }));
      defs.appendChild(marker);
      svg.appendChild(defs);

      // Subtle track bands
      svg.appendChild(
        svgEl("text", { x: 20, y: 36, fill: "rgba(194,187,208,0.7)", "font-size": "11", "font-family": "var(--mono)" }, "MODULES (M1 -> M8 CURRICULUM DAG)")
      );
      svg.appendChild(
        svgEl("text", { x: 20, y: 185, fill: "rgba(194,187,208,0.7)", "font-size": "11", "font-family": "var(--mono)" }, "KEYED CONCEPTS (GRAPH EDGES + 5D COSINE VECTOR BRIDGES)")
      );
      svg.appendChild(
        svgEl("text", { x: 20, y: 465, fill: "rgba(152,187,108,0.85)", "font-size": "11", "font-family": "var(--mono)" }, "Z3 / DETERMINISTIC REALITY PROOFS")
      );

      var edgeLayer = svgEl("g");
      var nodeLayer = svgEl("g");
      svg.appendChild(edgeLayer);
      svg.appendChild(nodeLayer);

      // Draw module prerequisites
      corpus.modules.forEach(function (m) {
        (m.prerequisites || []).forEach(function (pre) {
          var p1 = pos[pre];
          var p2 = pos[m.id];
          if (!p1 || !p2) return;
          var active = state.selected === pre || state.selected === m.id;
          var d = "M " + p1.x + " " + p1.y + " Q " + (p1.x + p2.x) / 2 + " " + (Math.min(p1.y, p2.y) - 34) + " " + p2.x + " " + p2.y;
          edgeLayer.appendChild(
            svgEl("path", {
              d: d,
              fill: "none",
              stroke: active ? "#f4c868" : "rgba(223,193,120,0.34)",
              "stroke-width": active ? "2.4" : "1.5",
              "marker-end": "url(#syll-arrow)",
            })
          );
        });
      });

      // Draw proof anchors
      if (state.filter === "all" || state.filter === "proofs") {
        corpus.modules.forEach(function (m) {
          var p1 = pos[m.id];
          (m.proof_keys || []).forEach(function (pk) {
            var p2 = pos[pk];
            if (!p1 || !p2) return;
            var active = state.selected === m.id || state.selected === pk;
            var d = "M " + p1.x + " " + (p1.y + 20) + " C " + p1.x + " 410 " + p2.x + " 425 " + p2.x + " " + (p2.y - 16);
            edgeLayer.appendChild(
              svgEl("path", {
                d: d,
                fill: "none",
                stroke: active ? "#98bb6c" : "rgba(152,187,108,0.22)",
                "stroke-width": active ? "2.2" : "1",
              })
            );
          });
        });
      }

      // Draw explicit concept graph edges
      if (state.filter !== "proofs") {
        corpus.edges.forEach(function (e) {
          var p1 = pos[e.source];
          var p2 = pos[e.target];
          if (!p1 || !p2) return;
          var active = state.selected === e.source || state.selected === e.target;
          var crossModule = byKey[e.source] && byKey[e.target] && byKey[e.source].moduleId !== byKey[e.target].moduleId;
          if (state.filter === "bridges" && !crossModule) return;
          var ctrlX = (p1.x + p2.x) / 2;
          var ctrlY = (p1.y + p2.y) / 2 + (crossModule ? -28 : 16);
          edgeLayer.appendChild(
            svgEl("path", {
              d: "M " + p1.x + " " + p1.y + " Q " + ctrlX + " " + ctrlY + " " + p2.x + " " + p2.y,
              fill: "none",
              stroke: active ? "#e6c384" : crossModule ? "rgba(241,122,54,0.34)" : "rgba(194,187,208,0.24)",
              "stroke-width": active ? "2.2" : "1.1",
            })
          );
        });
      }

      // Draw cosine vector bridges (dashed spectral cyan/magma resonance)
      if (state.showVector && state.filter !== "proofs") {
        vectorBridges.forEach(function (vb) {
          var p1 = pos[vb.source];
          var p2 = pos[vb.target];
          if (!p1 || !p2) return;
          var active = state.selected === vb.source || state.selected === vb.target;
          var ctrlY = Math.max(p1.y, p2.y) + 28;
          edgeLayer.appendChild(
            svgEl("path", {
              d: "M " + p1.x + " " + p1.y + " Q " + (p1.x + p2.x) / 2 + " " + ctrlY + " " + p2.x + " " + p2.y,
              fill: "none",
              stroke: active ? "#8bbad1" : "rgba(139,186,209,0.24)",
              "stroke-width": active ? "2.2" : "1.1",
              "stroke-dasharray": "4 4",
            })
          );
        });
      }

      // Render nodes
      Object.keys(pos).forEach(function (key) {
        var node = byKey[key];
        var p = pos[key];
        if (!node || !p) return;
        if (state.filter === "proofs" && node.kind === "concept") return;

        var selected = key === state.selected;
        var neighbor = isConnectedToSelection(key);
        var match = matchesSearch(key);
        var opacity = !match ? "0.22" : selected || neighbor ? "1" : "0.86";

        var fill = "#1b1725";
        var stroke = "#dfc178";
        if (node.kind === "module") {
          fill = selected ? "#352815" : "#231e30";
          stroke = selected ? "#f4c868" : "#dfc178";
        } else if (node.kind === "concept") {
          fill = selected ? "#14303a" : "#15121d";
          stroke = selected ? "#8bbad1" : neighbor ? "#f4c868" : "rgba(139,186,209,0.7)";
        } else if (node.kind === "proof") {
          fill = selected ? "#1f301b" : "#151c16";
          stroke = "#98bb6c";
        }

        var g = svgEl("g", {
          class: "syll-node",
          tabindex: "0",
          role: "button",
          "aria-label": node.kind + " " + node.id + ": " + node.label,
          "data-key": node.id,
          style: "cursor:pointer; opacity:" + opacity,
        });

        g.appendChild(
          svgEl("circle", {
            cx: p.x,
            cy: p.y,
            r: selected ? p.r + 3 : p.r,
            fill: fill,
            stroke: stroke,
            "stroke-width": selected ? "3" : "1.8",
          })
        );

        var textY = node.kind === "module" ? p.y + 4 : node.kind === "proof" ? p.y + 28 : p.y + 21;
        var labelTxt = svgEl(
          "text",
          {
            x: p.x,
            y: textY,
            "text-anchor": "middle",
            fill: selected ? "#f4efe2" : "#c2bbd0",
            "font-size": node.kind === "module" ? "12" : "9.5",
            "font-weight": node.kind === "module" ? "700" : "500",
            "font-family": node.kind === "module" ? "var(--sans)" : "var(--mono)",
          },
          node.shortLabel
        );
        g.appendChild(labelTxt);

        function selectNode() {
          state.selected = key;
          renderGraph();
          renderInspector();
        }
        g.addEventListener("click", selectNode);
        g.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            selectNode();
          }
        });
        nodeLayer.appendChild(g);
      });
    }

    function renderInspector() {
      var node = byKey[state.selected];
      if (!node) return;
      var outs = outgoing[node.id] || [];
      var ins = incoming[node.id] || [];

      var vecHtml = "";
      if (node.vector) {
        var bars = corpus.vector_axes
          .map(function (ax, idx) {
            var val = Math.round((node.vector[idx] || 0) * 100);
            return (
              '<div class="syll-vec-row">' +
              "<span>" + esc(ax.label) + "</span>" +
              '<div class="syll-vec-track"><div class="syll-vec-fill" style="width:' + val + '%"></div></div>' +
              "<code>" + (node.vector[idx] || 0).toFixed(2) + "</code>" +
              "</div>"
            );
          })
          .join("");

        var neighbors = vectorEntities
          .filter(function (other) {
            return other.id !== node.id && other.vector;
          })
          .map(function (other) {
            return { item: other, score: cosine(node.vector, other.vector) };
          })
          .sort(function (a, b) {
            return b.score - a.score;
          })
          .slice(0, 4);

        vecHtml =
          '<div class="syll-insp-block">' +
          "<h4>5D Coordinate Signature</h4>" +
          bars +
          '<h4 style="margin-top:0.85rem;">Nearest Vector Neighbors (Cosine Similarity)</h4>' +
          '<ul class="syll-chip-list">' +
          neighbors
            .map(function (n) {
              return (
                '<li><button type="button" class="syll-jump" data-key="' +
                esc(n.item.id) +
                '"><code>' +
                esc(n.score.toFixed(3)) +
                "</code> " +
                esc(n.item.label) +
                "</button></li>"
              );
            })
            .join("") +
          "</ul></div>";
      }

      var desc = "";
      var extraLinks = "";
      if (node.kind === "module") {
        desc = esc(node.data.guiding_question);
        extraLinks =
          '<p style="margin:0.5rem 0 0;"><a href="' +
          esc(node.data.cluster_ref) +
          '">Open Concept Cluster</a> · <a href="#' +
          esc(node.id) +
          '">Jump to Nested Module Card</a></p>';
      } else if (node.kind === "concept") {
        desc = esc(node.data.summary);
        extraLinks =
          '<p style="margin:0.5rem 0 0;"><a href="' +
          esc(node.data.cluster_url) +
          '">Cluster Definition</a> · <a href="#' +
          esc(node.data.module) +
          '">Parent Module: ' +
          esc(node.data.module) +
          "</a></p>";
      } else if (node.kind === "proof") {
        desc = esc(node.data.claim) + " (" + esc(node.data.solver) + ")";
        extraLinks =
          '<p style="margin:0.5rem 0 0;"><a href="' +
          esc(node.data.source_path) +
          '" target="_blank" rel="noopener">Proof Artifact</a> · <a href="' +
          esc(node.data.site_url) +
          '">Interactive Lab</a></p>';
      } else if (node.kind === "citation") {
        desc = esc(node.data.authors) + " (" + esc(node.data.year) + ") - " + esc(node.data.ref);
        extraLinks = '<p style="margin:0.5rem 0 0;"><a href="' + esc(node.data.url) + '">Primary Source / Reference</a></p>';
      }

      function renderEdgeList(title, list, dirKey) {
        if (!list.length) {
          return '<div class="syll-insp-block"><h4>' + title + '</h4><p style="margin:0;color:var(--muted);">None recorded.</p></div>';
        }
        return (
          '<div class="syll-insp-block"><h4>' +
          title +
          '</h4><ul class="syll-chip-list">' +
          list
            .map(function (e) {
              var targetKey = e[dirKey];
              var targetNode = byKey[targetKey];
              var lbl = targetNode ? targetNode.label : targetKey;
              return (
                '<li><button type="button" class="syll-jump" data-key="' +
                esc(targetKey) +
                '"><code>' +
                esc(e.type) +
                "</code> " +
                esc(lbl) +
                "</button></li>"
              );
            })
            .join("") +
          "</ul></div>"
        );
      }

      inspector.innerHTML =
        '<div class="syll-insp-head">' +
        '<span class="card-tag">' + esc(node.kind.toUpperCase()) + " · <code>" + esc(node.id) + "</code></span>" +
        '<h3 style="margin:0.25rem 0;">' + esc(node.label) + "</h3>" +
        '<p style="margin:0;color:var(--muted);">' + desc + "</p>" +
        extraLinks +
        "</div>" +
        '<div class="syll-insp-grid">' +
        renderEdgeList("Outgoing Linkages (" + outs.length + ")", outs, "to") +
        renderEdgeList("Incoming Backlinks (" + ins.length + ")", ins, "from") +
        vecHtml +
        "</div>";

      inspector.querySelectorAll(".syll-jump").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var k = btn.getAttribute("data-key");
          if (k && byKey[k]) {
            state.selected = k;
            renderGraph();
            renderInspector();
          }
        });
      });
    }

    document.querySelectorAll("[data-syll-focus]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-syll-focus");
        if (k && byKey[k]) {
          state.selected = k;
          renderGraph();
          renderInspector();
          svg.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value.trim().toLowerCase();
        renderGraph();
      });
    }

    if (toggleVector) {
      toggleVector.addEventListener("change", function () {
        state.showVector = !!toggleVector.checked;
        renderGraph();
      });
    }

    if (filterBar) {
      filterBar.querySelectorAll("button[data-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.filter = btn.getAttribute("data-filter") || "all";
          filterBar.querySelectorAll("button[data-filter]").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
          renderGraph();
        });
      });
    }

    renderGraph();
    renderInspector();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

import {
  $,
  ago,
  amount,
  attempt,
  clock,
  confirmDialog,
  dayName,
  dialogActions,
  empty,
  esc,
  fullTime,
  groupAvatar,
  highlight,
  icon,
  niceTop,
  segmented,
  spinner,
  split,
  toast,
} from "./ui.js";

const bridge = window.AstrBotPluginView;

// Which time the last column shows with each order.
const TIMES = {
  learned: ["last_learned", "最近学到"],
  count: ["last_learned", "最近学到"],
  used: ["last_used", "最近带上"],
  created: ["created_at", "第一次学到"],
};
const FILTERS = [
  ["all", "全部"],
  ["featured", "精选"],
];

const state = {
  overview: null,
  group: "",
  q: "",
  sort: "learned",
  filter: "all",
  items: [],
  total: 0,
  // Whether there may be more than what is shown.
  more: false,
  editing: 0,
  ticked: new Set(),
};
// Answers that arrive after the question changed are dropped.
let ticket = 0;

const currentGroup = () => state.overview?.groups.find((group) => group.group_id === state.group) || null;

// ---- overview ----

function renderHeader(group) {
  const { groups } = state.overview;
  $("group").innerHTML = groups.length
    ? groups
        .map(({ group_id, name }) => `<option value="${esc(group_id)}">${name ? `${esc(name)}（${esc(group_id)}）` : `群 ${esc(group_id)}`}</option>`)
        .join("")
    : `<option value="">还没有群</option>`;
  $("group").value = state.group;
  $("group").disabled = !groups.length;
  $("group-avatar").innerHTML = group ? groupAvatar(group.name || "群", group.group_id) : "";

  $("state").hidden = !group;
  if (group) {
    const [tone, text] = group.learning ? ["busy", "正在学"] : group.learning_enabled ? ["", "在听"] : ["off", "不在学习名单里"];
    $("state").className = `state ${tone}`;
    $("state").innerHTML = `<i></i><span>${text}</span>`;
  }
  $("learn").disabled = !group?.learning_enabled || group.learning;
  $("learn").classList.toggle("busy", Boolean(group?.learning));
  $("learn").title = group && !group.learning_enabled ? "这个群不在「学习的群」里" : "把攒下的新消息马上学一次";
}

function noticeHtml(group) {
  const { groups, embedding } = state.overview;
  const say = (text, extra = "") => `${icon("alert")}<div>${text}</div>${extra}`;
  if (!groups.length) return say("还没有要学习的群。先在插件配置的「学习的群」里填上群号。");
  if (!group.learning_enabled) return say("这个群已经不在「学习的群」里：不会再学，回复时也不会用到这里的说法。");
  if (group.rebuilding) return say(`正在补上缺的向量，已完成 ${esc(group.rebuilding)} 条…`);
  if (embedding.active && group.no_vector) {
    return say(
      `有 ${amount(group.no_vector)} 条还没有向量，暂时挑不到。下次学到新说法后会自动补上，也可以现在就补。`,
      `<button class="btn small" type="button" data-do="rebuild">现在补上</button>`,
    );
  }
  if (!embedding.active && embedding.available.length) {
    const ids = embedding.available.map((id) => `<code>${esc(id)}</code>`).join("、");
    return say(`能用的嵌入模型提供商 ID：${ids}，填进插件配置的「嵌入模型提供商 ID」，就能按意思合并和挑选。`);
  }
  return "";
}

function renderTiles(group) {
  const { batch_size, max_per_group } = state.overview.settings;
  const stats = group || { total: 0, featured: 0, new_7d: 0, unlearned: 0, uses: 0, used: 0, last_learn: 0 };
  const batch = Math.max(1, batch_size);
  const tile = (symbol, label, [value, small], unit, note, extra = "") =>
    `<section class="tile">${icon(symbol)}<h3>${label}</h3><strong>${value}<small>${small} ${unit}</small></strong><p>${note}</p>${extra}</section>`;
  const left = batch - stats.unlearned;
  const waiting = !group?.learning_enabled ? "不会再学" : group.learning ? "正在学" : left > 0 ? `再攒 ${left} 条就学` : "攒够了，马上学";
  const meter = `<div class="meter"><i style="width:${Math.min(100, (stats.unlearned / batch) * 100).toFixed(1)}%"></i></div>`;
  $("tiles").innerHTML = [
    tile("book", "学到的说法", split(stats.total), "条", `最多存 ${amount(max_per_group)} 条`),
    tile("chart", "近 7 天新学", split(stats.new_7d), "条", stats.last_learn ? `${ago(stats.last_learn)}学过一次` : "还没学过"),
    tile("reply", "带进回复", split(stats.uses), "次", stats.total ? `${amount(stats.used)} 条被带上过` : "还没有"),
    tile("star", "精选", split(stats.featured), "条", stats.featured ? "更容易被挑中" : "点星标就是精选"),
    tile("chat", "攒着没学的", split(stats.unlearned), "条", waiting, meter),
  ].join("");
}

function renderGrowth(group) {
  const days = group?.growth || [];
  const top = niceTop(Math.max(0, ...days.map((day) => day.added)));
  const columns = days
    .map(({ ts, added }, index) => {
      const date = new Date(ts * 1000);
      const label = (days.length - 1 - index) % 5 ? "" : `<span>${date.getMonth() + 1}/${date.getDate()}</span>`;
      const bar = added ? `<i class="s1" style="height:${((added / top) * 100).toFixed(2)}%"></i>` : "";
      return `<div class="bar" data-tip="新学 ${added} 条\n${dayName(ts)}"><b>${bar}</b>${label}</div>`;
    })
    .join("");
  $("growth").innerHTML = `<div class="card-head"><h2>每天新学多少</h2><span class="fine">只算现在还留着的</span></div>
    <div class="plot">
      <div class="scale" aria-hidden="true"><span>${top}</span><span>${top / 2}</span><span>0</span></div>
      <div class="bars" style="grid-template-columns:repeat(${days.length || 1},minmax(0,1fr))">${columns}</div>
    </div>`;
}

function renderHow() {
  const { embedding, settings } = state.overview;
  const model = embedding.active
    ? ["on", embedding.configured, "按意思合并、按意思挑选"]
    : embedding.configured
      ? ["bad", `${embedding.configured}（找不到）`, "先按文字相似度合并、随机挑选"]
      : ["", "没配", "按文字相似度合并、随机挑选"];
  const row = (label, value) => `<li><span>${label}</span><strong>${value}</strong></li>`;
  $("how").innerHTML = `<div class="card-head"><h2>怎么学，怎么用</h2></div>
    <ul class="how">
      <li class="model ${model[0]}"><span>嵌入模型</span><strong>${esc(model[1])}</strong><small>${model[2]}</small></li>
      ${row("每攒多少条学一次", `${settings.batch_size} 条`)}
      ${row("每次回复带几条", settings.pick_count ? `${settings.pick_count} 条` : "只学不用")}
      ${row("只用精选的", settings.featured_only ? "是" : "否")}
      ${row("私聊里也用", settings.use_in_private ? "是" : "否")}
    </ul>
    <p class="fine foot">在插件配置里改。</p>`;
}

function renderOverview() {
  const { groups } = state.overview;
  if (!groups.some((group) => group.group_id === state.group)) state.group = groups[0]?.group_id || "";
  const group = currentGroup();
  renderHeader(group);
  const notice = noticeHtml(group);
  $("notice").hidden = !notice;
  $("notice").innerHTML = notice;
  renderTiles(group);
  renderGrowth(group);
  renderHow();
  $("filter").innerHTML = segmented("filter", FILTERS, state.filter, "看哪些");
  $("clear").hidden = !group?.total;
}

// While something runs in the background, look again until it is done.
let pollTimer = null;
let wasBusy = false;
async function loadOverview() {
  state.overview = await bridge.apiGet("overview");
  renderOverview();
  clearTimeout(pollTimer);
  const busy = state.overview.groups.some((group) => group.learning || group.rebuilding);
  if (busy) pollTimer = setTimeout(() => loadOverview().catch(() => {}), 2500);
  else if (wasBusy) await loadList();
  wasBusy = busy;
}

// ---- list ----

function rowHtml(item) {
  const time = item[TIMES[state.sort][0]];
  if (state.editing === item.id) {
    const field = (name, label) =>
      `<label><span>${label}</span><input type="text" data-field="${name}" maxlength="40" value="${esc(item[name])}" /></label>`;
    return `<li class="row editing" data-id="${item.id}"><div class="edit">${field("situation", "当……时")}${field("style", "怎么说")}
      <button class="btn subtle small" type="button" data-do="cancel">取消</button><button class="btn primary small" type="button" data-do="save">保存</button></div></li>`;
  }
  const examples = item.examples.map((text) => `<li title="${esc(text)}">${highlight(text, state.q)}</li>`).join("");
  return `<li class="row${state.ticked.has(item.id) ? " ticked" : ""}" data-id="${item.id}">
    <input type="checkbox" aria-label="选中这一条" ${state.ticked.has(item.id) ? "checked" : ""} />
    <button class="star" type="button" data-do="star" aria-pressed="${Boolean(item.featured)}" title="${item.featured ? "取消精选" : "设为精选"}">${icon("star")}</button>
    <div class="say"><p>当${highlight(item.situation, state.q)}时</p><strong>${highlight(item.style, state.q)}</strong></div>
    <ul class="examples">${examples}</ul>
    <span class="number" data-label="学到">${item.count}</span>
    <span class="number${item.use_count ? "" : " none"}" data-label="带上">${item.use_count}</span>
    <span class="time" title="${time ? `${dayName(time)} ${clock(time)}，${fullTime(time)}` : "还没带上过"}">${time ? ago(time) : "—"}</span>
    <div class="ops"><button class="btn icon subtle small" type="button" data-do="edit" title="修改" aria-label="修改">${icon("edit")}</button>
      <button class="btn icon subtle small" type="button" data-do="delete" title="删除" aria-label="删除">${icon("trash")}</button></div>
  </li>`;
}

function emptyHtml() {
  if (!state.group) return empty("还没有要学习的群", "在插件配置的「学习的群」里填上群号，群里聊起来就会开始学。", "book");
  if (state.q) return empty(`没有找到「${state.q}」`, "换个词试试，情境、说法和例句都会搜。", "search");
  if (state.filter === "featured") return empty("还没有精选", "点每一条前面的星标就是精选，更容易被挑中。", "star");
  return empty("还没学到东西", `每攒够 ${state.overview.settings.batch_size} 条新消息会自动学一次，也可以点「立即学习」。`, "sparkle");
}

function renderTicked() {
  const count = state.ticked.size;
  $("selection").hidden = !count;
  $("selected").textContent = `选了 ${count} 条`;
  const all = $("check-all");
  all.checked = count > 0 && count === state.items.length;
  all.indeterminate = count > 0 && count < state.items.length;
}

const edges = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) void loadMore();
  },
  { rootMargin: "500px 0px" },
);

function renderList() {
  $("time-head").textContent = TIMES[state.sort][1];
  $("head").hidden = !state.items.length;
  $("rows").innerHTML = state.items.map(rowHtml).join("");
  $("found").textContent = state.q || state.filter !== "all" ? `找到 ${amount(state.total)} 条` : "";
  edges.disconnect();
  $("after").innerHTML = !state.items.length ? emptyHtml() : state.more ? `<div class="more">${spinner}</div>` : "";
  if (state.items.length && state.more) edges.observe($("after"));
  renderTicked();
}

const page = (offset) =>
  bridge.apiGet("list", { group: state.group, q: state.q, sort: state.sort, featured: state.filter === "featured" ? 1 : 0, offset });

async function loadList() {
  const mine = ++ticket;
  const { items, total } = state.group ? await page(0) : { items: [], total: 0 };
  if (mine !== ticket) return;
  Object.assign(state, { items, total, more: items.length < total, editing: 0 });
  state.ticked.clear();
  renderList();
}

async function loadMore() {
  const mine = ticket;
  edges.disconnect();
  try {
    const { items, total } = await page(state.items.length);
    if (mine !== ticket) return;
    // New ones learned meanwhile push others onto the next page.
    const known = new Set(state.items.map((item) => item.id));
    state.items.push(...items.filter((item) => !known.has(item.id)));
    state.total = total;
    state.more = items.length > 0 && state.items.length < total;
    renderList();
  } catch {
    $("after").innerHTML = `<div class="more"><button class="btn small" type="button" data-do="more">没加载出来，再试一次</button></div>`;
  }
}

const reload = () => attempt(null, loadList);

// Take rows out without losing the place in the list.
function dropRows(ids) {
  state.items = state.items.filter((item) => !ids.includes(item.id));
  state.total -= ids.length;
  for (const id of ids) state.ticked.delete(id);
  renderList();
  return loadOverview();
}

const itemOf = (element) => state.items.find((item) => item.id === Number(element.closest("[data-id]").dataset.id));
const redraw = (item) => {
  $("rows").querySelector(`[data-id="${item.id}"]`).outerHTML = rowHtml(item);
};
const LEARN_AGAIN = "删除后不能恢复。群里以后再出现同样的说法，还会重新学到。";

function startEdit(item) {
  const before = state.items.find((other) => other.id === state.editing);
  state.editing = item?.id || 0;
  if (before) redraw(before);
  if (!item) return;
  redraw(item);
  $("rows").querySelector(".editing input").select();
}

// ---- actions ----

const actions = {
  ...dialogActions,
  refresh: (button) => attempt(button, () => Promise.all([loadOverview(), loadList()])),
  more: () => void loadMore(),
  learn: async (button) => {
    await attempt(button, async () => {
      const result = await bridge.apiPost("learn", { group: state.group });
      toast(result.messages ? `读了 ${result.messages} 条消息，新学 ${result.added} 条，合并 ${result.merged} 条` : "没有攒着的消息");
    });
    await attempt(null, () => Promise.all([loadOverview(), loadList()]));
  },
  rebuild: (button) =>
    attempt(button, async () => {
      await bridge.apiPost("rebuild", { group: state.group });
      await loadOverview();
    }),
  filter: (button) => {
    state.filter = button.dataset.value;
    $("filter").innerHTML = segmented("filter", FILTERS, state.filter, "看哪些");
    return reload();
  },
  clear: async () => {
    const group = currentGroup();
    const kept = group.featured ? `（其中 ${group.featured} 条精选）` : "";
    const sure = await confirmDialog("清空这个群学到的说法？", `会删掉 ${group.total} 条${kept}，不能恢复。攒着没学的消息不受影响。`, "清空", "danger");
    if (!sure) return;
    await attempt(null, async () => {
      const { deleted } = await bridge.apiPost("clear", { group: group.group_id });
      toast(`清空了 ${deleted} 条`);
      await Promise.all([loadOverview(), loadList()]);
    });
  },
  untick: () => {
    state.ticked.clear();
    renderList();
  },
  "delete-ticked": async () => {
    const ids = [...state.ticked];
    if (!(await confirmDialog(`删除选中的 ${ids.length} 条？`, LEARN_AGAIN, "删除", "danger"))) return;
    await attempt(null, async () => {
      await bridge.apiPost("delete", { ids });
      toast(`删掉了 ${ids.length} 条`);
      await dropRows(ids);
    });
  },
  star: (button) => {
    const item = itemOf(button);
    return attempt(button, async () => {
      const featured = !item.featured;
      await bridge.apiPost("update", { id: item.id, featured });
      item.featured = Number(featured);
      redraw(item);
      await loadOverview();
    });
  },
  edit: (button) => startEdit(itemOf(button)),
  cancel: () => startEdit(null),
  save: (button) => {
    const row = button.closest(".row");
    const item = itemOf(button);
    const [situation, style] = ["situation", "style"].map((name) => row.querySelector(`[data-field="${name}"]`).value.trim());
    if (!situation || !style) return toast("情境和说法都不能空着", true);
    return attempt(button, async () => {
      if (situation !== item.situation || style !== item.style) {
        await bridge.apiPost("update", { id: item.id, situation, style });
        Object.assign(item, { situation, style });
        toast("已保存");
      }
      startEdit(null);
    });
  },
  delete: async (button) => {
    const item = itemOf(button);
    if (!(await confirmDialog(`删除「${item.style}」？`, LEARN_AGAIN, "删除", "danger"))) return;
    await attempt(null, async () => {
      await bridge.apiPost("delete", { ids: [item.id] });
      toast("已删除");
      await dropRows([item.id]);
    });
  },
};

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-do]");
  if (button && !button.disabled) void actions[button.dataset.do]?.(button);
});

$("group").addEventListener("change", (event) => {
  state.group = event.target.value;
  renderOverview();
  void reload();
});

let searchTimer = null;
$("search").addEventListener("input", (event) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.q = event.target.value.trim();
    void reload();
  }, 250);
});

$("sort").addEventListener("change", (event) => {
  state.sort = event.target.value;
  void reload();
});

$("check-all").addEventListener("change", (event) => {
  state.ticked = event.target.checked ? new Set(state.items.map((item) => item.id)) : new Set();
  renderList();
});

$("rows").addEventListener("change", (event) => {
  if (event.target.type !== "checkbox") return;
  const { id } = itemOf(event.target);
  if (event.target.checked) state.ticked.add(id);
  else state.ticked.delete(id);
  event.target.closest(".row").classList.toggle("ticked", event.target.checked);
  renderTicked();
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches?.(".edit input")) {
    if (event.key === "Enter" && !event.isComposing) $("rows").querySelector('[data-do="save"]').click();
    if (event.key === "Escape") startEdit(null);
  } else if (event.key === "/" && !event.target.closest("input, select, textarea, dialog")) {
    event.preventDefault();
    $("search").focus();
  }
});

await bridge.ready();
await attempt(null, async () => {
  await loadOverview();
  await loadList();
});

"use strict";

// This page only renders captured data and local arithmetic. It never fetches or runs a model.
const $ = (id) => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value; };
const on = (id, event, fn) => $(id).addEventListener(event, fn);
const format = (value, digits = 0) => value.toLocaleString("en-US", { maximumFractionDigits: digits });
const pinnedSource = "https://github.com/ggml-org/llama.cpp/blob/d0a75b311e636c2aee571ba7ef0b555a60370523/";

let pauseActivePlayer;

function createPlayer(host, name, render) {
  host.append($("flow-player").content.cloneNode(true));
  const controls = host.querySelector(".player");
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", `${name} playback`);
  const status = host.querySelector(".player-status");
  const button = (action) => controls.querySelector(`[data-action="${action}"]`);
  let index = 0;
  let length = 0;
  let timer;
  const last = () => index === length - 1;
  const pause = () => {
    window.clearInterval(timer);
    timer = undefined;
    if (pauseActivePlayer === pause) pauseActivePlayer = undefined;
    button("play").textContent = "Play";
  };
  const show = (animate = false, announce = true) => {
    const description = render(index, animate);
    host.querySelector(".player-count").textContent = `${index + 1} / ${length}`;
    status.textContent = announce ? `Step ${index + 1} of ${length}. ${description}` : "";
    button("back").setAttribute("aria-disabled", String(index === 0));
    button("step").setAttribute("aria-disabled", String(last()));
    if (last()) pause();
  };
  const seek = (target, animate = false) => {
    pause();
    index = target;
    show(animate);
  };
  button("play").addEventListener("click", () => {
    if (timer !== undefined) {
      pause();
      return;
    }
    pauseActivePlayer?.();
    if (last()) seek(0, true);
    pauseActivePlayer = pause;
    button("play").textContent = "Pause";
    timer = window.setInterval(() => {
      index += 1;
      show(true);
    }, 3000);
  });
  button("back").addEventListener("click", () => { if (index > 0) seek(index - 1); });
  button("step").addEventListener("click", () => { if (!last()) seek(index + 1, true); });
  button("reset").addEventListener("click", () => seek(0));
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  host.hidden = false;
  return {
    seek,
    load(size, announce = false) {
      pause();
      length = size;
      index = 0;
      show(false, announce);
    },
  };
}

function markStage(list, index, animate) {
  Array.from(list.children).forEach((node, i) => {
    node.classList.remove("arriving");
    if (i === index) {
      node.setAttribute("aria-current", "step");
      if (animate) node.classList.add("arriving");
    } else {
      node.removeAttribute("aria-current");
    }
  });
}

function setupStory(figure) {
  const list = figure.querySelector(".flow");
  const name = figure.querySelector("figcaption strong").textContent;
  const player = createPlayer(figure.querySelector(".story-controls"), name, (index, animate) => {
    markStage(list, index, animate);
    const node = list.children[index];
    return `${node.querySelector("strong").textContent}. ${node.querySelector("span").textContent}`;
  });
  player.load(list.children.length);
}

function softmax(scores) {
  const max = Math.max(...scores);
  const exp = scores.map((score) => Math.exp(score - max));
  const total = exp.reduce((sum, value) => sum + value, 0);
  return exp.map((value) => value / total);
}

function drawBars(id, rows) {
  const fragment = document.createDocumentFragment();
  rows.forEach(({ label, value, fraction }) => {
    const row = document.createElement("div");
    const line = document.createElement("div");
    line.className = "bar-label";
    for (const content of [label, value]) {
      const field = document.createElement("span");
      field.textContent = content;
      line.append(field);
    }
    const track = document.createElement("div");
    track.className = "bar-track";
    track.setAttribute("aria-hidden", "true");
    const bar = document.createElement("span");
    bar.style.width = `${fraction * 100}%`;
    track.append(bar);
    row.append(line, track);
    fragment.append(row);
  });
  $(id).replaceChildren(fragment);
}

function setupFile() {
  const tensors = {
    embedding: { offset: 0, size: 131072, axes: "64 × 512 × 4" },
    key: { offset: 278784, size: 8192, axes: "64 × 32 × 4" },
  };
  const update = () => {
    const { offset, size, axes } = tensors[$("tensor").value];
    text("file-offset", `Byte ${14176 + offset} = data base 14176 + relative offset ${offset}. Read ${format(size)} bytes (${axes}).`);
  };
  on("tensor", "change", update);
  update();
}

function setupPrompt() {
  const prompt = "<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n\nCutting Knowledge Date: December 2023\nToday Date: 26 Jul 2024\n\nBe brief.<|eot_id|><|start_header_id|>user<|end_header_id|>\n\nSay hello.<|eot_id|>";
  const bpe = () => text("bpe-output", $("space").checked ? '" Hello world" → [22691, 1917]' : '"Hello world" → [9906, 1917]');
  const template = () => text("template-output", (prompt + ($("cue").checked ? "<|start_header_id|>assistant<|end_header_id|>\n\n" : "")).replaceAll("\n", "\\n"));
  on("space", "change", bpe);
  on("cue", "change", template);
  bpe();
  template();
}

const tokenIds = [1, 403, 407, 261, 378, 432, 383, 286];
const logitRows = [
  [[432, "17.7986431"], [383, "14.2819881"], [322, "9.7105360"], [353, "9.5869713"], [323, "9.1354885"]],
  [[383, "18.6045189"], [322, "15.6936302"], [261, "14.1379900"], [353, "11.7434959"], [410, "10.8365860"]],
  [[286, "17.7567139"], [382, "12.9274673"], [397, "12.6565247"], [261, "9.5911093"], [381, "9.2477369"]],
];
const example = "examples/simple/simple.cpp";
const prefillCode = "src/llama-context.cpp#L2472-L2637";
const sampleCode = "src/llama-sampler.cpp#L1054-L1071";
const prepare = {
  title: "Prepare the prompt", phase: 0, count: 0, fresh: 0, output: "", row: null,
  description: "Tokenize to [1, 403, 407, 261, 378] including BOS. Assign positions 0–4 to sequence 0. Only position 4 requests logits; the cache is empty.",
  link: `${example}#L153-L183`,
};

function traceSteps(split) {
  const stages = [prepare];
  if (split) {
    stages.push(
      { title: "Prefill · chunk 1 of 3", phase: 1, count: 2, fresh: 2, output: "", row: null, description: "Evaluate positions 0–1. Write two K/V entries per layer. Neither position requested an output row.", link: prefillCode },
      { title: "Prefill · chunk 2 of 3", phase: 1, count: 4, fresh: 2, output: "", row: null, description: "Evaluate positions 2–3. Add two more K/V entries. Attention sees earlier allowed positions; still no output logits.", link: prefillCode },
    );
  }
  stages.push({
    title: split ? "Prefill · chunk 3 of 3" : "Prefill · all five input tokens",
    phase: 1, count: 5, fresh: split ? 1 : 5, output: "", row: 0,
    description: `${split ? "Evaluate position 4 and write its K/V." : "Evaluate positions 0–4 and write K/V for all five."} The single requested logits row predicts position 5. No continuation has been selected yet.`,
    link: prefillCode,
  });
  stages.push(
    { title: "Sample and emit the comma", phase: 2, count: 5, fresh: 0, output: ",", row: 0, description: "Greedy selects ID 432. The comma is visible but not yet evaluated. The newest evaluated position is still 4.", link: sampleCode },
    { title: "Decode · feed the comma back", phase: 3, count: 6, fresh: 1, output: ",", row: 1, description: "Evaluate ID 432 at position 5. Add the comma’s K/V and produce the logits for position 6.", link: `${example}#L185-L216` },
    { title: "Sample and emit ‘ there’", phase: 2, count: 6, fresh: 0, output: ", there", row: 1, description: "Greedy selects ID 383; position 6 is not yet in the cache.", link: sampleCode },
    { title: "Decode · feed ‘ there’ back", phase: 3, count: 7, fresh: 1, output: ", there", row: 2, description: "Evaluate ID 383 at position 6, write its K/V and produce logits for position 7.", link: `${example}#L185-L216` },
    { title: "Sample ‘ was’, then stop the probe", phase: 2, count: 7, fresh: 0, output: ", there was", row: 2, description: "Greedy selects ID 286. The probe ends before feeding it back, so position 7 stays empty.", link: `${example}#L185-L216` },
  );
  return stages;
}

function setupTrace() {
  let stages;
  const player = createPlayer($("trace-controls"), "TinyStories token trace", (index, animate) => {
    const stage = stages[index];
    $("scrub").value = String(index);
    markStage($("trace-flow"), stage.phase, animate);
    text("trace-title", stage.title);
    text("trace-description", stage.description);
    text("cache-count", `· ${stage.count ? `pos_max = ${stage.count - 1}` : "empty"}`);
    text("trace-output", stage.output || "(none)");
    text("logit-caption", stage.row === null ? "· none" : `· predicts position ${stage.count}`);
    $("trace-link").href = pinnedSource + stage.link;
    $("cache-cells").replaceChildren(...tokenIds.map((id, pos) => {
      const cell = document.createElement("li");
      const occupied = pos < stage.count;
      cell.textContent = occupied ? `${pos}: ID ${id}` : `${pos}: empty`;
      if (occupied) cell.classList.add("occupied");
      if (animate && occupied && pos >= stage.count - stage.fresh) cell.classList.add("fresh");
      return cell;
    }));
    $("trace-logits").replaceChildren(...(stage.row === null ? [] : logitRows[stage.row].map(([id, logit]) => {
      const item = document.createElement("li");
      item.textContent = `${id}: ${logit}`;
      return item;
    })));
    return `${stage.title}. ${stage.description}`;
  });
  const build = (announce = false) => {
    stages = traceSteps($("microbatch").value === "2");
    $("scrub").replaceChildren(...stages.map((stage, i) => new Option(`${i + 1}. ${stage.title}`, String(i))));
    player.load(stages.length, announce);
  };
  on("microbatch", "change", () => build(true));
  on("scrub", "change", () => player.seek(Number($("scrub").value)));
  build();
}

function setupSampler() {
  const logits = [2, 1, 0, -1];
  const labels = ["A", "B", "C", "D"];
  const update = () => {
    const temperature = Number($("temperature").value);
    const p = Number($("top-p").value);
    const draw = Number($("draw").value);
    const temperatureFirst = $("sampler-order").value === "temp-first";
    const scaled = logits.map((logit) => logit / temperature);
    const before = softmax(temperatureFirst ? scaled : logits);
    let keep = 0;
    let mass = 0;
    do { mass += before[keep++]; } while (keep < before.length && mass < p);
    const after = softmax(scaled.slice(0, keep));
    let index = 0;
    let cumulative = after[0];
    while (index < keep - 1 && draw >= cumulative) cumulative += after[++index];
    text("temp-value", temperature.toFixed(2));
    text("p-value", p.toFixed(2));
    text("draw-value", draw.toFixed(2));
    drawBars("sampler-bars", labels.map((label, i) => ({ label,
      value: `${(before[i] * 100).toFixed(2)}% before top-p → ${i < keep ? `${(after[i] * 100).toFixed(2)}% final` : "filtered"}`,
      fraction: after[i] ?? 0,
    })));
    text("sampler-result", `Retained: ${labels.slice(0, keep).join(", ")}. Draw ${draw.toFixed(2)} selects ${labels[index]}.`);
  };
  ["temperature", "top-p", "draw"].forEach((id) => on(id, "input", update));
  on("sampler-order", "change", update);
  update();
}

function setupAttention() {
  const values = [[0, 2], [2, 0], [4, 2]];
  const update = () => {
    const position = Number($("query-pos").value);
    const weights = softmax(values.map((_, i) => i <= position ? i / Math.sqrt(2) : -Infinity));
    const result = [0, 1].map((axis) => values.reduce((sum, value, i) => sum + value[axis] * weights[i], 0));
    drawBars("attention-bars", weights.map((fraction, i) => ({ label: `Key position ${i}`,
      value: i > position ? "masked (−∞) · 0%" : `score ${(i / Math.sqrt(2)).toFixed(6)} · ${(fraction * 100).toFixed(2)}%`, fraction,
    })));
    text("attention-result", `Value mixture [${result.map((value) => value.toFixed(6)).join(", ")}]`);
  };
  on("query-pos", "change", update);
  update();
}

function setupSse() {
  const frames = [
    ['{"choices":[{"finish_reason":null,"index":0,"delta":{"role":"assistant","content":null}}]}', "Role-only delta. The client has no new text to render yet."],
    [String.raw`{"choices":[{"finish_reason":null,"index":0,"delta":{"content":"\""}}]}`, "First nonempty content: one quotation mark. This is where client-observed TTFT ends."],
    ['{"choices":[{"finish_reason":null,"index":0,"delta":{"content":"H"}}]}', "Append the H, not a second full message. More content events follow but are omitted here."],
    ['{"choices":[{"finish_reason":"length","index":0,"delta":{}}]}', "The length limit ends generation. No additional content on this event."],
    ["[DONE]", "Terminal sentinel, not JSON. The SSE stream is done."],
  ];
  let index = 0;
  const render = () => {
    text("sse-event", `data: ${frames[index][0]}`);
    text("sse-info", `Excerpt ${index + 1}/${frames.length} · ${frames[index][1]}`);
    $("sse-back").setAttribute("aria-disabled", String(index === 0));
    $("sse-next").setAttribute("aria-disabled", String(index === frames.length - 1));
  };
  on("sse-next", "click", () => { if (index + 1 < frames.length) { index += 1; render(); } });
  on("sse-back", "click", () => { if (index > 0) { index -= 1; render(); } });
  render();
}

function setupMemory() {
  const ids = ["weight-mib", "fit-cells", "fit-layers", "fit-heads", "fit-dim", "fit-type", "fit-budget"];
  const update = () => {
    const fields = ids.map($);
    if (fields.some((field) => !field.validity.valid || field.value === "")) {
      text("memory-result", "Enter valid values in all fields (whole numbers for cells, layers, heads and dimension).");
      return;
    }
    const [weights, cells, layers, heads, dim, pair, budget] = fields.map((field) => Number(field.value));
    const kv = cells * layers * heads * dim * pair / 2 ** 20;
    const sum = weights + kv;
    const fit = sum >= budget ? "Meets or exceeds the budget before overhead." : `Leaves ${format(budget - sum, 4)} MiB for everything else; fit is not guaranteed.`;
    text("memory-result", `KV ${format(kv, 5)} MiB + weights ${format(weights, 4)} MiB = ${format(sum, 4)} MiB subtotal. ${fit}`);
  };
  const preset = (values) => {
    values.forEach((value, i) => { $(ids[i]).value = value; });
    update();
  };
  on("fit-tiny", "click", () => preset([1.1305, 256, 5, 4, 8, 4]));
  on("fit-qwen", "click", () => preset([468.6356, 4096, 24, 2, 64, 4]));
  ids.forEach((id) => on(id, id === "fit-type" ? "change" : "input", update));
  update();
}

function chartText(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}

function chartBar(values, max) {
  const svg = (tag) => document.createElementNS("http://www.w3.org/2000/svg", tag);
  const bar = svg("svg");
  bar.setAttribute("viewBox", "0 0 100 8");
  bar.setAttribute("preserveAspectRatio", "none");
  bar.setAttribute("aria-hidden", "true"); // The labels next to the bars carry the data.
  bar.setAttribute("class", "chart-bar");
  let start = 0;
  for (const { amount, type } of values) {
    const width = 100 * amount / max;
    const rect = svg("rect");
    rect.setAttribute("x", start);
    rect.setAttribute("width", width);
    rect.setAttribute("height", "8");
    rect.setAttribute("class", type);
    bar.append(rect);
    start += width;
  }
  return bar;
}

function drawChart(id, groups, max, unit) {
  const axis = chartText("div", "chart-axis", "");
  for (const mark of ["0", format(max / 2, 2), `${format(max, 2)} ${unit}`]) {
    axis.append(chartText("span", "", mark));
  }
  const rows = groups.map(({ title, bars }) => {
    const row = chartText("li", "chart-group", "");
    row.append(chartText("strong", "", title));
    for (const { label, values } of bars) {
      row.append(chartText("p", "chart-label", label), chartBar(values, max));
    }
    return row;
  });
  const list = chartText("ul", "chart-groups", "");
  list.setAttribute("role", "list");
  list.append(...rows);
  $(id).replaceChildren(axis, list);
}

// Read the visible fallback tables so the graphs and equivalent text share a source.
const tableRows = (id) => Array.from($(id).tBodies[0].rows, (row) => Array.from(row.cells, (cell) => cell.textContent));
const firstNumber = (value) => Number.parseFloat(value.replaceAll(",", ""));

function setupMemoryChart() {
  const variants = tableRows("quant-records");
  const mib = (bytes) => bytes / 2 ** 20;
  const update = () => {
    const kv = mib(Number($("chart-cells").value) * 640);
    drawChart("memory-bars", variants.map(([title, bytes]) => {
      const file = mib(firstNumber(bytes));
      return { title, bars: [{
        label: `${format(file, 3)} file + ${format(kv, 3)} KV ≈ ${format(file + kv, 3)} MiB`,
        values: [{ amount: file, type: "weights" }, { amount: kv, type: "kv" }],
      }] };
    }), 1.5, "MiB");
  };
  on("chart-cells", "change", update);
  update();
}

function setupBenchmark() {
  const runs = tableRows("bench-records");
  const update = () => {
    const metric = $("bench-metric").value;
    drawChart("bench-bars", runs.map(([title, pp, tg]) => {
      const prompt = { label: `pp128 · ${pp} tok/s`, values: [{ amount: firstNumber(pp), type: "weights" }] };
      const generation = { label: `tg64 · ${tg} tok/s`, values: [{ amount: firstNumber(tg), type: "kv" }] };
      return { title, bars: metric === "both" ? [prompt, generation] : [metric === "pp" ? prompt : generation] };
    }), 160000, "tok/s");
  };
  on("bench-metric", "change", update);
  update();
}

for (const [id, setup] of Object.entries({
  "file-walker": setupFile, "prompt-microscope": setupPrompt, "trace-panel": setupTrace,
  "sampler-panel": setupSampler, "attention-panel": setupAttention, "sse-panel": setupSse,
  "memory-panel": setupMemory, "memory-chart": setupMemoryChart, "bench-panel": setupBenchmark,
})) {
  setup();
  $(id).hidden = false;
}

document.querySelectorAll(".story").forEach(setupStory);

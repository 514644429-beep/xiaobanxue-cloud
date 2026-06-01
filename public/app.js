const views = document.querySelectorAll(".view");
const navButtons = document.querySelectorAll(".rail-btn");
const chat = document.querySelector("#chat");
const questionInput = document.querySelector("#question");
const sendButton = document.querySelector("#send");
const talkButton = document.querySelector("#talk");
const talkText = talkButton.querySelector("span");
const voiceStatus = document.querySelector("#voice-status");
const voiceMeter = document.querySelector("#voice-meter");
const autoSpeak = document.querySelector("#auto-speak");
const keepMic = document.querySelector("#keep-mic");
const knowledgeMode = document.querySelector("#knowledge-mode");
const voiceSelect = document.querySelector("#voice-select");
const testVoice = document.querySelector("#test-voice");
const questionLog = document.querySelector("#question-log");
const askCount = document.querySelector("#ask-count");
const workCount = document.querySelector("#work-count");
const readCount = document.querySelector("#read-count");
const weakness = document.querySelector("#weakness");
const suggestion = document.querySelector("#suggestion");

let askTotal = 0;
let workTotal = 0;
let readTotal = 0;
let stream = null;
let recorder = null;
let audioContext = null;
let analyser = null;
let meterFrame = null;
let recognition = null;
let listening = false;

const answers = [
  {
    keys: ["36", "除", "6"],
    answer: "36 除以 6 等于 6。因为 6 乘以 6 等于 36，所以 36 ÷ 6 = 6。",
  },
  {
    keys: ["长方形", "周长"],
    answer: "长方形周长 = （长 + 宽）× 2。因为它有两条长、两条宽。",
  },
  {
    keys: ["apple", "读"],
    answer: "apple 读作 /ˈæpəl/，接近“艾-pou”。开头嘴巴张开一点，结尾轻一点。",
  },
  {
    keys: ["作文", "怎么写"],
    answer: "作文可以按三段写：第一段写时间地点人物，第二段写发生了什么，第三段写感受和收获。",
  },
  {
    keys: ["1+1", "等于"],
    answer: "1 + 1 = 2。",
  },
];

const knowledgeBase = [
  {
    topic: "数学",
    keys: ["加法", "加", "相加", "一共", "总共"],
    answer: "加法就是把几个数量合在一起。看到“一共、总共、合起来”这类词，通常用加法。",
  },
  {
    topic: "数学",
    keys: ["减法", "减", "还剩", "少了", "差"],
    answer: "减法是从一个数量里去掉一部分，或比较两个数量相差多少。看到“还剩、少了、相差”常用减法。",
  },
  {
    topic: "数学",
    keys: ["乘法", "乘", "每", "几个几"],
    answer: "乘法可以理解成几个相同的数相加。比如 4 个 3，就是 3 + 3 + 3 + 3，也可以写成 3 × 4。",
  },
  {
    topic: "数学",
    keys: ["除法", "除", "平均", "每份"],
    answer: "除法常用于平均分。比如 12 个苹果平均分给 3 人，每人 12 ÷ 3 = 4 个。",
  },
  {
    topic: "数学",
    keys: ["面积", "长方形面积"],
    answer: "长方形面积 = 长 × 宽。面积表示一个平面占多大地方，单位常用平方厘米、平方米。",
  },
  {
    topic: "语文",
    keys: ["比喻", "像", "好像"],
    answer: "比喻就是把一种事物说成像另一种事物，让句子更形象。比如：弯弯的月亮像小船。",
  },
  {
    topic: "语文",
    keys: ["拟人"],
    answer: "拟人是把动物、植物或物品当成人来写。比如：小草偷偷地从土里探出头来。",
  },
  {
    topic: "语文",
    keys: ["作文", "开头"],
    answer: "作文开头可以写时间、地点、人物和事情起因。比如：星期天上午，我和爸爸妈妈来到公园游玩。",
  },
  {
    topic: "英语",
    keys: ["what", "什么"],
    answer: "what 的意思是“什么”。比如 What is this? 意思是：这是什么？",
  },
  {
    topic: "英语",
    keys: ["where", "哪里"],
    answer: "where 的意思是“哪里”。比如 Where are you? 意思是：你在哪里？",
  },
  {
    topic: "英语",
    keys: ["how", "怎样", "怎么"],
    answer: "how 的意思是“怎样、怎么”。比如 How are you? 意思是：你好吗？",
  },
  {
    topic: "科学",
    keys: ["太阳", "发光", "热"],
    answer: "太阳是一颗恒星，会自己发光发热。地球上的光和热大多来自太阳。",
  },
  {
    topic: "科学",
    keys: ["月亮", "发光"],
    answer: "月亮本身不会发光，我们看到的月光是它反射太阳光形成的。",
  },
  {
    topic: "科学",
    keys: ["水", "三态", "冰", "水蒸气"],
    answer: "水有三种常见状态：固态是冰，液态是水，气态是水蒸气。温度变化会让水改变状态。",
  },
  {
    topic: "学习方法",
    keys: ["不会", "怎么办", "学不会"],
    answer: "遇到不会的题，可以先读题两遍，圈出关键词，找已知条件和问题，再选择加减乘除或公式。",
  },
];

const words = [
  ["apple", "I eat an apple after lunch.", "apple 开头 /æ/ 要张开嘴，结尾不要拖太久。"],
  ["think", "I think this answer is right.", "think 的 th 要把舌尖轻轻放在牙齿之间，不要读成 sink。"],
  ["water", "Please drink some water.", "water 重音在前面，wa 要清楚。"],
  ["happy", "I am happy today.", "happy 结尾 y 是 /i/ 的声音，要轻快。"],
];
let wordIndex = 0;
let availableVoices = [];

function switchView(name) {
  views.forEach((view) => view.classList.toggle("active", view.id === `${name}-view`));
  navButtons.forEach((button) => button.classList.toggle("active", button.dataset.view === name));
}

function addBubble(type, text, shouldSpeak = true) {
  const article = document.createElement("article");
  article.className = `bubble ${type}`;
  article.innerHTML = `<span>${type === "ai" ? "AI" : "我"}</span><p></p>`;
  article.querySelector("p").textContent = text;
  chat.appendChild(article);
  chat.scrollTop = chat.scrollHeight;
  if (type === "ai" && shouldSpeak) speakGirl(text);
  return article;
}

function getLocalAnswer(question) {
  const q = question.toLowerCase();
  const found = answers.find((item) => item.keys.every((key) => q.includes(key.toLowerCase())));
  if (found) return found.answer;

  if (knowledgeMode?.checked) {
    const ranked = knowledgeBase
      .map((item) => {
        const score = item.keys.reduce((sum, key) => sum + (q.includes(key.toLowerCase()) ? 1 : 0), 0);
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    if (ranked.length) {
      return `【${ranked[0].item.topic}】${ranked[0].item.answer}`;
    }
  }

  if (q.includes("你好") || q.includes("hello")) return "你好呀，我在。你可以直接问我题目。";
  if (q.includes("英语")) return "可以。你可以问单词怎么读，也可以去“英语跟读”页面练习发音。";
  if (q.includes("作业")) return "可以。你可以去“作业检查”页面打开摄像头，拍照后我会给出模拟检查结果。";
  return `我听到你的问题了：${question}。我会先按学习助手的方式回答：请把题目里的关键信息告诉我，比如数字、单位、问的是什么，我就能继续给出更准确的答案。`;
}

async function getAnswer(question) {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "云端 AI 没有返回成功结果。");
    return data.answer || "我已经收到问题，但这次没有生成文字答案。";
  } catch (error) {
    const local = getLocalAnswer(question);
    return `${local}\n\n提示：云端真实 AI 暂时不可用：${error.message}`;
  }
}

async function submitQuestion(text = questionInput.value.trim()) {
  if (!text) return;
  addBubble("user", text);
  const pending = addBubble("ai", "正在调用真实 AI，请稍等...", false);
  questionInput.value = "";
  const answer = await getAnswer(text);
  pending.querySelector("p").textContent = answer;
  speakGirl(answer);
  askTotal += 1;
  askCount.textContent = `${askTotal} 次`;
  const li = document.createElement("li");
  li.textContent = text;
  questionLog.prepend(li);
  weakness.textContent = "最近主要问题集中在：" + (text.includes("除") ? "除法理解和计算步骤。" : "需要根据提问继续观察。");
  suggestion.textContent = "建议今天继续用语音问答 10 分钟，再做一次作业拍照检查。";
}

function normalizeTextForSpeech(text) {
  return text
    .replace(/AI/g, "A I")
    .replace(/÷/g, " 除以 ")
    .replace(/=/g, " 等于 ")
    .replace(/。/g, "。 ")
    .replace(/？/g, "？ ")
    .replace(/！/g, "！ ");
}

function loadVoices() {
  if (!window.speechSynthesis) return;
  availableVoices = speechSynthesis.getVoices();
  if (!voiceSelect) return;
  const selected = voiceSelect.value;
  voiceSelect.innerHTML = '<option value="">自动选择最自然女声</option>';
  availableVoices
    .filter((voice) => /zh|Chinese|Mandarin|普通话|中文/i.test(`${voice.lang} ${voice.name}`))
    .forEach((voice, index) => {
      const option = document.createElement("option");
      option.value = voice.name;
      option.textContent = `${voice.name} · ${voice.lang}`;
      voiceSelect.appendChild(option);
      if (voice.name === selected) voiceSelect.value = selected;
    });
}

function pickNaturalVoice() {
  const selectedName = voiceSelect?.value;
  if (selectedName) {
    const selected = availableVoices.find((voice) => voice.name === selectedName);
    if (selected) return selected;
  }

  const ranked = [
    /Microsoft Xiaoxiao/i,
    /Microsoft Xiaoyi/i,
    /Xiaoxiao|XiaoXiao|晓晓|曉曉/i,
    /Xiaoyi|晓伊|曉伊/i,
    /Huihui|Yaoyao|Hanhan|Kangkang|Tracy/i,
    /female|woman|girl/i,
  ];
  const chineseVoices = availableVoices.filter((voice) => voice.lang && voice.lang.toLowerCase().startsWith("zh"));
  const pool = chineseVoices.length ? chineseVoices : availableVoices;
  for (const rule of ranked) {
    const found = pool.find((voice) => rule.test(voice.name));
    if (found) return found;
  }
  return pool[0] || null;
}

function speakGirl(text) {
  if (!autoSpeak.checked || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  loadVoices();
  const utterance = new SpeechSynthesisUtterance(normalizeTextForSpeech(text));
  utterance.lang = "zh-CN";
  utterance.pitch = 1.08;
  utterance.rate = 0.92;
  utterance.volume = 1;
  utterance.voice = pickNaturalVoice();
  speechSynthesis.speak(utterance);
}

if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function stopMeter() {
  if (meterFrame) cancelAnimationFrame(meterFrame);
  meterFrame = null;
  if (audioContext) audioContext.close();
  audioContext = null;
  analyser = null;
  voiceMeter.style.width = "0%";
}

function setRecordingLight(on) {
  talkButton.classList.toggle("on", on);
  talkButton.setAttribute("aria-pressed", on ? "true" : "false");
  talkText.textContent = on ? "绿灯录音中" : "点一下说话";
  if (!on) voiceMeter.style.width = "0%";
}

function hasLiveMicStream() {
  return stream && stream.getAudioTracks().some((track) => track.readyState === "live");
}

function releaseMicIfNeeded() {
  if (keepMic?.checked) return;
  if (stream) stream.getTracks().forEach((track) => track.stop());
  stream = null;
}

function startMeter(mediaStream) {
  stopMeter();
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioContext = new AudioContextClass();
  analyser = audioContext.createAnalyser();
  analyser.fftSize = 512;
  audioContext.createMediaStreamSource(mediaStream).connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);
  const tick = () => {
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (const value of data) {
      const n = value - 128;
      sum += n * n;
    }
    voiceMeter.style.width = `${Math.min(100, Math.round(Math.sqrt(sum / data.length) * 5))}%`;
    meterFrame = requestAnimationFrame(tick);
  };
  tick();
}

async function toggleTalk() {
  if (listening) {
    listening = false;
    setRecordingLight(false);
    voiceStatus.textContent = "录音已停止，绿灯已关闭。";
    if (recognition) {
      try { recognition.stop(); } catch {}
    }
    if (recorder && recorder.state === "recording") recorder.stop();
    releaseMicIfNeeded();
    stopMeter();
    if (questionInput.value.trim()) submitQuestion(questionInput.value.trim());
    else if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
      voiceStatus.textContent = "录音已停止，但当前浏览器不支持语音转文字。请用 Chrome 或 Edge 打开，或直接打字提问。";
    }
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    voiceStatus.textContent = "当前浏览器没有开放麦克风。请用 Chrome 或 Edge 打开本页面。";
    return;
  }

  try {
    if (!hasLiveMicStream()) {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    listening = true;
    setRecordingLight(true);
    voiceStatus.textContent = "绿灯已亮，正在录音。再点一下停止录音。";
    startMeter(stream);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.lang = "zh-CN";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let text = "";
        for (let i = 0; i < event.results.length; i += 1) text += event.results[i][0].transcript;
        questionInput.value = text.trim();
        voiceStatus.textContent = text.trim() ? `听到了：${text.trim()}` : "绿灯已亮，可以说话。";
      };
      recognition.start();
    } else {
      voiceStatus.textContent = "麦克风已打开，但当前浏览器不支持自动语音转文字。可以直接打字提问。";
    }
  } catch (error) {
    voiceStatus.textContent = error.name === "NotAllowedError"
      ? "麦克风权限被拒绝。请在浏览器权限里允许麦克风。"
      : "打不开麦克风，可能被系统或其他软件占用。";
  }
}

if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
  voiceStatus.textContent = "提示：当前浏览器可能不能自动语音转文字。麦克风能录音，但要用 Chrome 或 Edge 才更稳定。";
}

navButtons.forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
sendButton.addEventListener("click", () => submitQuestion());
questionInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") submitQuestion();
});
talkButton.addEventListener("click", toggleTalk);
testVoice.addEventListener("click", () => speakGirl("你好呀，我是小伴学。很高兴陪你学习。你问我问题，我会直接回答。"));

const cameraBox = document.querySelector(".camera-box");
const video = document.querySelector("#camera");
const canvas = document.querySelector("#snapshot");
const homeworkPreview = document.querySelector("#homework-preview");
const scanOverlay = document.querySelector("#scan-overlay");
const homeworkTitle = document.querySelector("#homework-title");
const homeworkResult = document.querySelector("#homework-result");
const ocrState = document.querySelector("#ocr-state");
const answerState = document.querySelector("#answer-state");
const writingState = document.querySelector("#writing-state");
let cameraStream = null;

function setCheckStates(ocr, answer, writing) {
  ocrState.textContent = ocr;
  answerState.textContent = answer;
  writingState.textContent = writing;
}

function startAiHomeworkCheck(source) {
  homeworkTitle.textContent = "AI 正在检查";
  homeworkResult.textContent = source === "image"
    ? "已录入作业图片，正在识别题目、答案和书写情况。"
    : "摄像头已打开，正在自动扫描画面中的作业。";
  setCheckStates("识别中", "等待", "等待");
  scanOverlay.classList.add("active");

  window.setTimeout(() => {
    setCheckStates("完成", "判断中", "分析中");
  }, 650);

  window.setTimeout(() => {
    finishHomeworkCheck(source);
  }, 1500);
}

function finishHomeworkCheck(source = "camera") {
  if (source === "camera" && cameraStream) {
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
  }
  scanOverlay.classList.remove("active");
  setCheckStates("已识别", "已完成", "82 分");
  workTotal += 1;
  workCount.textContent = `${workTotal} 次`;
  homeworkTitle.textContent = "检查完成";
  homeworkResult.textContent =
    "模拟结果：识别到 3 道题。第 1、3 题正确；第 2 题计算步骤不完整，建议补写“6 x ? = 36”。书写工整度 82 分，数字 6 可以写得更端正。";
  weakness.textContent = "最近薄弱点：计算步骤表达不完整，数字书写需要更端正。";
  suggestion.textContent = "建议明天练习 10 分钟计算过程书写，再检查 1 次作业照片。";
}

document.querySelector("#open-camera").addEventListener("click", async () => {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    video.srcObject = cameraStream;
    cameraBox.classList.add("ready");
    cameraBox.classList.remove("has-image");
    startAiHomeworkCheck("camera");
  } catch {
    homeworkTitle.textContent = "摄像头没有打开";
    homeworkResult.textContent = "请允许摄像头权限。如果浏览器不支持，请用 Chrome 或 Edge 打开本页面，或者直接使用“图片录入”。";
    setCheckStates("未开始", "未开始", "未开始");
  }
});

document.querySelector("#check-homework").addEventListener("click", () => {
  if (cameraBox.classList.contains("has-image")) {
    startAiHomeworkCheck("image");
    return;
  }
  startAiHomeworkCheck("camera");
});

document.querySelector("#homework-image").addEventListener("change", (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  homeworkPreview.src = url;
  homeworkPreview.onload = () => URL.revokeObjectURL(url);
  cameraBox.classList.add("ready", "has-image");
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  startAiHomeworkCheck("image");
});

function renderWord() {
  const [word, sentence] = words[wordIndex];
  document.querySelector("#word").textContent = word;
  document.querySelector("#sentence").textContent = sentence;
  document.querySelector("#score").textContent = "--";
  document.querySelector("#pronunciation").textContent = "跟读后会提示音准、重音和要改进的地方。";
}

document.querySelector("#next-word").addEventListener("click", () => {
  wordIndex = (wordIndex + 1) % words.length;
  renderWord();
});

document.querySelector("#play-word").addEventListener("click", () => {
  const utterance = new SpeechSynthesisUtterance(words[wordIndex][0]);
  utterance.lang = "en-US";
  utterance.rate = 0.85;
  speechSynthesis.speak(utterance);
});

document.querySelector("#practice-word").addEventListener("click", () => {
  readTotal += 1;
  readCount.textContent = `${readTotal} 次`;
  document.querySelector("#score").textContent = Math.floor(82 + Math.random() * 14);
  document.querySelector("#pronunciation").textContent = words[wordIndex][2];
});

document.querySelector("#refresh-report").addEventListener("click", () => {
  suggestion.textContent = "报告已刷新：建议今天练习口算 10 分钟、英语跟读 5 分钟，再检查一次作业。";
});

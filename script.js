
// =====================================
// THE SECRET SCHOOL
// 게임 실행 및 교사 편집 기능
// =====================================

let questions = [];
let currentIndex = 0;
let selectedChoice = "";
let solvedCount = 0;
let hintUsed = 0;

// HTML에 표시할 텍스트 안전 처리
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// 문제 불러오기
function loadQuestions() {
  try {
    const saved = localStorage.getItem("secretSchoolQuestions");
    questions = saved ? JSON.parse(saved) : structuredClone(defaultQuestions);
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("문제 데이터 오류");
    }
  } catch (error) {
    questions = structuredClone(defaultQuestions);
  }

  document.getElementById("totalCount").textContent = questions.length;
}

// 화면 전환
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.add("hidden");
  });
  document.getElementById(id).classList.remove("hidden");
}

// 게임 시작
function startGame() {
  if (questions.length === 0) {
    alert("등록된 문제가 없습니다.");
    return;
  }

  currentIndex = 0;
  solvedCount = 0;
  hintUsed = 0;
  showScreen("gameScreen");
  showQuestion();
}

// 문제 표시
function showQuestion() {
  const q = questions[currentIndex];

  selectedChoice = "";

  document.getElementById("roomName").textContent =
    "ROOM " + String(currentIndex + 1).padStart(2, "0") +
    " · " + q.room;

  document.getElementById("progressText").textContent =
    (currentIndex + 1) + " / " + questions.length;

  document.getElementById("progressBar").style.width =
    (currentIndex / questions.length * 100) + "%";

  document.getElementById("roomIcon").textContent = q.icon;
  
const imageArea = document.getElementById("questionImageArea");
const questionImage = document.getElementById("questionImage");

if (q.image) {
  questionImage.src = q.image;
  imageArea.classList.remove("hidden");
} else {
  questionImage.removeAttribute("src");
  imageArea.classList.add("hidden");
}

  document.getElementById("questionTitle").textContent = q.title;
  document.getElementById("questionText").textContent = q.question;
  document.getElementById("feedback").textContent = "";
  document.getElementById("hintText").classList.add("hidden");
  document.getElementById("hintText").textContent = "";
  document.getElementById("answerInput").value = "";

  const choiceArea = document.getElementById("choiceArea");
  const answerArea = document.getElementById("answerArea");

  choiceArea.innerHTML = "";

  if (q.type === "choice") {
    answerArea.classList.add("hidden");

    q.choices.forEach(choice => {
      const button = document.createElement("button");
      button.className = "choice-btn";
      button.textContent = choice;

      button.onclick = () => {
        selectedChoice = choice;

        document.querySelectorAll(".choice-btn").forEach(btn => {
          btn.classList.remove("selected");
        });

        button.classList.add("selected");
      };

      choiceArea.appendChild(button);
    });

  } else {
    answerArea.classList.remove("hidden");
    document.getElementById("answerInput").type =
      q.type === "number" ? "number" : "text";
  }

  document.getElementById("submitBtn").textContent =
    currentIndex === questions.length - 1
      ? "최종 탈출하기"
      : "정답 확인";
}

// 정답 비교
function normalize(value) {
  return String(value).trim().replace(/\s+/g, "").toLowerCase();
}

// 정답 확인
function checkAnswer() {
  const q = questions[currentIndex];

  const userAnswer = q.type === "choice"
    ? selectedChoice
    : document.getElementById("answerInput").value;

  if (!String(userAnswer).trim()) {
    document.getElementById("feedback").textContent =
      "정답을 입력하거나 선택해 주세요!";
    return;
  }

  const correct = q.answer.some(answer =>
    normalize(answer) === normalize(userAnswer)
  );

  if (correct) {
    solvedCount++;

    document.getElementById("feedback").textContent =
      "🎉 정답입니다! 다음 장소로 이동합니다.";

    document.getElementById("submitBtn").disabled = true;

    setTimeout(() => {
      document.getElementById("submitBtn").disabled = false;
      currentIndex++;

      if (currentIndex < questions.length) {
        showQuestion();
      } else {
        showSuccess();
      }
    }, 1000);

  } else {
    document.getElementById("feedback").textContent =
      "❌ 정답이 아닙니다. 다시 도전하세요!";
  }
}

// 힌트 보기
function showHint() {
  const q = questions[currentIndex];
  const hint = document.getElementById("hintText");

  hint.textContent = "💡 힌트: " + q.hint;
  hint.classList.remove("hidden");
  hintUsed++;
}

// 탈출 성공
function showSuccess() {
  showScreen("successScreen");

  document.getElementById("progressBar").style.width = "100%";

  document.getElementById("finalScore").textContent =
    solvedCount + " / " + questions.length;
}

// 처음 화면
function goHome() {
  showScreen("startScreen");
  document.getElementById("totalCount").textContent = questions.length;
}

// =====================================
// 교사 편집 기능
// =====================================

// 교사 모드 열기
function openTeacher() {
  renderEditor();
  showScreen("teacherScreen");
}

// 문제 목록 표시
function renderEditor() {
  const list = document.getElementById("editorList");
  list.innerHTML = "";

  questions.forEach((q, index) => {
    const card = document.createElement("div");
    card.className = "editor-card";

    const choices = (q.choices || []).join("\n");
    questions.forEach((q, index) => {
    const card = document.createElement("div");
    card.className = "editor-card";

    // 문제에 저장된 사진 정보 불러오기
    card.dataset.image = q.image || "";

    const choices = (q.choices || []).join("\n");
    const answers = (q.answer || []).join(", ");

    card.innerHTML = `
      <h3>문제 ${index + 1}</h3>

      <label class="editor-label">문제 제목</label>
      <input class="editor-input" data-field="title"
        value="${escapeHTML(q.title)}">

      <label class="editor-label">장소 이름</label>
      <input class="editor-input" data-field="room"
        value="${escapeHTML(q.room)}">

      <label class="editor-label">아이콘 (이모지)</label>
      <input class="editor-input" data-field="icon"
        value="${escapeHTML(q.icon)}">

<label class="editor-label">문제 사진 업로드</label>
<input class="editor-input"
       type="file"
       accept="image/*"
       onchange="uploadQuestionImage(${index}, this)">
<img
  src="${escapeHTML(q.image || '')}"
  style="width:100%;max-height:180px;object-fit:contain;
         margin-top:10px;border-radius:10px;
         ${q.image ? '' : 'display:none;'}">

      <label class="editor-label">문제 유형</label>
      <select class="editor-select" data-field="type">
        <option value="choice" ${q.type === "choice" ? "selected" : ""}>객관식</option>
        <option value="text" ${q.type === "text" ? "selected" : ""}>주관식</option>
        <option value="number" ${q.type === "number" ? "selected" : ""}>숫자 입력</option>
      </select>

      <label class="editor-label">문제 내용</label>
      <textarea class="editor-textarea" data-field="question">${escapeHTML(q.question)}</textarea>

      <label class="editor-label">선택지 (객관식은 한 줄에 하나씩)</label>
      <textarea class="editor-textarea" data-field="choices">${escapeHTML(choices)}</textarea>

      <label class="editor-label">정답 (여러 개는 쉼표로 구분)</label>
      <input class="editor-input" data-field="answer"
        value="${escapeHTML(answers)}">

      <label class="editor-label">힌트</label>
      <textarea class="editor-textarea" data-field="hint">${escapeHTML(q.hint)}</textarea>

      <button class="delete-btn" onclick="deleteQuestion(${index})">
        🗑 문제 삭제
      </button>
    `;

    list.appendChild(card);
  });
}

// 편집 내용 읽기
function readEditor() {
  const cards = document.querySelectorAll(".editor-card");
  const updated = [];

  cards.forEach(card => {
    const get = field =>
      card.querySelector(`[data-field="${field}"]`).value.trim();

    updated.push({
      image: card.dataset.image || questions[updated.length]?.image || "",
      title: get("title"),
      room: get("room"),
      icon: get("icon") || "🔎",
      type: get("type"),
      question: get("question"),
      choices: get("choices")
        .split("\n")
        .map(x => x.trim())
        .filter(Boolean),
      answer: get("answer")
        .split(",")
        .map(x => x.trim())
        .filter(Boolean),
      hint: get("hint")
    });
  });

  return updated;
}

// 저장
function saveQuestions() {
  const updated = readEditor();

  if (updated.length === 0) {
    alert("문제를 한 개 이상 등록해 주세요.");
    return;
  }

  for (const q of updated) {
    if (!q.title || !q.room || !q.question || !q.hint || !q.answer.length) {
      alert("문제 제목, 장소, 내용, 정답, 힌트를 모두 입력해 주세요.");
      return;
    }

    if (q.type === "choice" && q.choices.length < 2) {
      alert("객관식 문제는 선택지를 2개 이상 입력해 주세요.");
      return;
    }
  }

  questions = updated;

  localStorage.setItem(
    "secretSchoolQuestions",
    JSON.stringify(questions)
  );

  document.getElementById("totalCount").textContent = questions.length;

  alert("💾 문제와 정답이 저장되었습니다!");
  renderEditor();
}

// 새 문제 추가
function addQuestion() {
  questions = readEditor();

  questions.push({
    title: "새로운 문제",
    room: "새로운 장소",
    icon: "🔍",
    type: "text",
    question: "문제를 입력하세요.",
    choices: [],
    answer: ["정답"],
    hint: "힌트를 입력하세요."
  });

  renderEditor();
}

// 문제 삭제
function deleteQuestion(index) {
  if (!confirm("이 문제를 삭제할까요?")) return;

  questions = readEditor();
  questions.splice(index, 1);

  if (questions.length === 0) {
    questions.push({
      title: "새로운 문제",
      room: "새로운 장소",
      icon: "🔍",
      type: "text",
      question: "문제를 입력하세요.",
      choices: [],
      answer: ["정답"],
      hint: "힌트를 입력하세요."
    });
  }

  renderEditor();
}

// 기본 문제로 초기화
function resetQuestions() {
  if (!confirm("저장된 문제를 모두 기본 문제로 바꿀까요?")) return;

  questions = structuredClone(defaultQuestions);

  localStorage.removeItem("secretSchoolQuestions");

  renderEditor();
  document.getElementById("totalCount").textContent = questions.length;

  alert("기본 문제로 초기화되었습니다.");
}

// =====================================
// 실행
// =====================================

loadQuestions();
showBestScorePlaceholder();

function showBestScorePlaceholder() {
  // 현재 버전에서는 별도 점수 저장 없이 탈출 결과를 표시합니다.
}


function uploadQuestionImage(index, input) {
  const file = input.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("이미지 파일만 업로드할 수 있습니다.");
    return;
  }

  // 이미지 크기 제한: 1MB
  if (file.size > 1024 * 1024) {
    alert("이미지는 1MB 이하로 업로드해 주세요.");
    input.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = function(event) {
    const cards = document.querySelectorAll(".editor-card");
    const card = cards[index];

    card.dataset.image = event.target.result;

    let preview = card.querySelector(".image-preview");

    if (!preview) {
      preview = document.createElement("img");
      preview.className = "image-preview";
      preview.style.width = "100%";
      preview.style.maxHeight = "180px";
      preview.style.objectFit = "contain";
      preview.style.marginTop = "10px";
      card.appendChild(preview);
    }

    preview.src = event.target.result;
  };

  reader.readAsDataURL(file);
}

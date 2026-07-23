const STORAGE_KEY = "youth_initiative_manager_state";

const defaultState = {
  initiative: {},
  teams: [],
  teamPointTasks: [],
  tasks: [],
  students: [],
  pointTasks: [],
  budget: {
    expenses: []
  },
  timeline: [],
  achievements: []
};

const navButtons = Array.from(document.querySelectorAll(".nav-link"));
const sections = Array.from(document.querySelectorAll(".page-section"));
const studentForm = document.getElementById("student-form");
const studentNameInput = document.getElementById("student-name");
const pointTaskForm = document.getElementById("point-task-form");
const pointTaskNameInput = document.getElementById("point-task-name");
const studentsTableHead = document.getElementById("students-table-head");
const studentsTableBody = document.getElementById("students-table-body");
const studentsEmptyState = document.getElementById("students-empty-state");
const teamForm = document.getElementById("team-form");
const teamNameInput = document.getElementById("team-name");
const teamPointTaskForm = document.getElementById("team-point-task-form");
const teamPointTaskTitleInput = document.getElementById("team-point-task-title");
const teamsTableHead = document.getElementById("teams-table-head");
const teamsTableBody = document.getElementById("teams-table-body");
const teamsEmptyState = document.getElementById("teams-empty-state");
const generalTaskForm = document.getElementById("general-task-form");
const generalTaskTitleInput = document.getElementById("general-task-title");
const generalTasksList = document.getElementById("general-tasks-list");
const generalTasksEmptyState = document.getElementById("general-tasks-empty-state");
const leaderboardHead = document.getElementById("leaderboard-head");
const leaderboardBody = document.getElementById("leaderboard-body");
const leaderboardEmptyState = document.getElementById("leaderboard-empty-state");
const leaderboardModeSelect = document.getElementById("leaderboard-mode");
const printLeaderboardButton = document.getElementById("print-leaderboard-btn");
const toastContainer = document.getElementById("toast-container");
const setupButton = document.getElementById("setup-initiative-btn");

let state = loadState();
let activeSection = "dashboard";
let leaderboardMode = "individuals";

function createDefaultState() {
  return JSON.parse(JSON.stringify(defaultState));
}

function makeId(prefix) {
  const uuid = globalThis.crypto && typeof globalThis.crypto.randomUUID === "function"
    ? globalThis.crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${uuid}`;
}

function normalizeName(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePoints(rawPoints) {
  if (!rawPoints || typeof rawPoints !== "object" || Array.isArray(rawPoints)) {
    return {};
  }

  const normalized = {};

  Object.entries(rawPoints).forEach(([taskId, value]) => {
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
      normalized[taskId] = value;
      return;
    }

    if (typeof value === "string") {
      const parsed = Number(value);
      if (Number.isFinite(parsed) && parsed >= 0) {
        normalized[taskId] = parsed;
      }
    }
  });

  return normalized;
}

function normalizeStudents(rawStudents) {
  if (!Array.isArray(rawStudents)) {
    return [];
  }

  return rawStudents.reduce((accumulator, student) => {
    if (!student || typeof student !== "object" || Array.isArray(student)) {
      return accumulator;
    }

    const name = normalizeName(student.name);
    if (!name) {
      return accumulator;
    }

    accumulator.push({
      id: typeof student.id === "string" && student.id.trim() ? student.id.trim() : makeId("student"),
      name,
      points: normalizePoints(student.points)
    });

    return accumulator;
  }, []);
}

function normalizePointTasks(rawTasks) {
  if (!Array.isArray(rawTasks)) {
    return [];
  }

  return rawTasks.reduce((accumulator, task) => {
    if (!task || typeof task !== "object" || Array.isArray(task)) {
      return accumulator;
    }

    const title = normalizeName(task.title);
    if (!title) {
      return accumulator;
    }

    accumulator.push({
      id: typeof task.id === "string" && task.id.trim() ? task.id.trim() : makeId("task"),
      title
    });

    return accumulator;
  }, []);
}

function normalizeTeams(rawTeams) {
  if (!Array.isArray(rawTeams)) {
    return [];
  }

  return rawTeams.reduce((accumulator, team) => {
    if (typeof team === "string") {
      const name = normalizeName(team);
      if (!name) {
        return accumulator;
      }

      accumulator.push({
        id: makeId("team"),
        name,
        points: {}
      });
      return accumulator;
    }

    if (!team || typeof team !== "object" || Array.isArray(team)) {
      return accumulator;
    }

    const name = normalizeName(team.name);
    if (!name) {
      return accumulator;
    }

    accumulator.push({
      id: typeof team.id === "string" && team.id.trim() ? team.id.trim() : makeId("team"),
      name,
      points: normalizePoints(team.points)
    });

    return accumulator;
  }, []);
}

function normalizeTeamPointTasks(rawTasks) {
  if (!Array.isArray(rawTasks)) {
    return [];
  }

  return rawTasks.reduce((accumulator, task) => {
    if (!task || typeof task !== "object" || Array.isArray(task)) {
      return accumulator;
    }

    const title = normalizeName(task.title);
    if (!title) {
      return accumulator;
    }

    accumulator.push({
      id: typeof task.id === "string" && task.id.trim() ? task.id.trim() : makeId("team-point-task"),
      title
    });

    return accumulator;
  }, []);
}

function normalizeGeneralTasks(rawTasks) {
  if (!Array.isArray(rawTasks)) {
    return [];
  }

  return rawTasks.reduce((accumulator, task) => {
    if (!task || typeof task !== "object" || Array.isArray(task)) {
      return accumulator;
    }

    const title = normalizeName(task.title);
    const completed = typeof task.completed === "boolean" ? task.completed : false;
    const id = typeof task.id === "string" && task.id.trim() ? task.id.trim() : makeId("general-task");

    if (!title) {
      return accumulator;
    }

    accumulator.push({
      id,
      title,
      completed
    });

    return accumulator;
  }, []);
}

function normalizeState(rawState) {
  const base = createDefaultState();

  if (!rawState || typeof rawState !== "object" || Array.isArray(rawState)) {
    return base;
  }

  if (rawState.initiative && typeof rawState.initiative === "object" && !Array.isArray(rawState.initiative)) {
    base.initiative = rawState.initiative;
  }

  base.teams = normalizeTeams(rawState.teams);
  base.teamPointTasks = normalizeTeamPointTasks(rawState.teamPointTasks);
  base.tasks = normalizeGeneralTasks(rawState.tasks);

  base.students = normalizeStudents(rawState.students);
  base.pointTasks = normalizePointTasks(rawState.pointTasks);

  if (rawState.budget && typeof rawState.budget === "object" && !Array.isArray(rawState.budget)) {
    base.budget = {
      expenses: Array.isArray(rawState.budget.expenses) ? rawState.budget.expenses : []
    };
  }

  if (Array.isArray(rawState.timeline)) {
    base.timeline = rawState.timeline;
  }

  if (Array.isArray(rawState.achievements)) {
    base.achievements = rawState.achievements;
  }

  return base;
}

function loadState() {
  try {
    const storedValue = localStorage.getItem(STORAGE_KEY);
    if (!storedValue) {
      return createDefaultState();
    }

    const parsed = JSON.parse(storedValue);
    const normalized = normalizeState(parsed);

    if (JSON.stringify(normalized) !== JSON.stringify(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    }

    return normalized;
  } catch (error) {
    console.warn("فشل تحميل البيانات من localStorage", error);
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("فشل حفظ البيانات إلى localStorage", error);
  }
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`.trim();
  toast.textContent = message;
  toastContainer.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 2600);
}

function getProgressPercent() {
  let progress = 0;

  if (state.students.length > 0) {
    progress += 40;
  }

  if (state.pointTasks.length > 0) {
    progress += 40;
  }

  if (Object.keys(state.initiative).length > 0) {
    progress += 20;
  }

  return Math.min(100, progress);
}

function calculateTotalForPoints(points, validTaskIds) {
  return Object.entries(points || {}).reduce((sum, [taskId, value]) => {
    if (!validTaskIds.has(taskId)) {
      return sum;
    }

    const numericValue = Number(value);
    if (!Number.isFinite(numericValue) || numericValue < 0) {
      return sum;
    }

    return sum + numericValue;
  }, 0);
}

function calculateStudentTotal(student) {
  const validTaskIds = new Set(state.pointTasks.map((task) => task.id));
  return calculateTotalForPoints(student.points, validTaskIds);
}

function calculateTeamTotal(team) {
  const validTaskIds = new Set(state.teamPointTasks.map((task) => task.id));
  return calculateTotalForPoints(team.points, validTaskIds);
}

function getIndividualLeaderboardRows() {
  const rows = state.students.map((student) => ({
    student,
    total: calculateStudentTotal(student)
  }));

  rows.sort((left, right) => {
    if (right.total !== left.total) {
      return right.total - left.total;
    }

    return left.student.name.localeCompare(right.student.name, "ar", { sensitivity: "base" });
  });

  let currentRank = 1;
  let previousTotal = null;

  return rows.map((row, index) => {
    if (index === 0) {
      previousTotal = row.total;
    } else if (row.total !== previousTotal) {
      currentRank = index + 1;
      previousTotal = row.total;
    }

    return {
      ...row,
      rank: currentRank
    };
  });
}

function getTeamLeaderboardRows() {
  const rows = state.teams.map((team) => ({
    team,
    total: calculateTeamTotal(team)
  }));

  rows.sort((left, right) => {
    if (right.total !== left.total) {
      return right.total - left.total;
    }

    return left.team.name.localeCompare(right.team.name, "ar", { sensitivity: "base" });
  });

  let currentRank = 1;
  let previousTotal = null;

  return rows.map((row, index) => {
    if (index === 0) {
      previousTotal = row.total;
    } else if (row.total !== previousTotal) {
      currentRank = index + 1;
      previousTotal = row.total;
    }

    return {
      ...row,
      rank: currentRank
    };
  });
}

function getGeneralTaskStats() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((task) => task.completed === true).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, percent };
}

function updateDashboard() {
  document.getElementById("summary-teams").textContent = String(state.teams.length);
  document.getElementById("summary-students").textContent = String(state.students.length);

  const taskStats = getGeneralTaskStats();
  document.getElementById("summary-tasks").textContent = String(taskStats.total);
  document.getElementById("summary-completed").textContent = String(taskStats.completed);

  const progressValue = taskStats.percent;
  document.getElementById("progress-bar").style.width = `${progressValue}%`;
  document.getElementById("progress-label").textContent = `${progressValue}%`;
}

function renderStudentsTable() {
  const hasStudents = state.students.length > 0;
  const hasTasks = state.pointTasks.length > 0;

  studentsEmptyState.innerHTML = "";
  studentsTableHead.innerHTML = "";
  studentsTableBody.innerHTML = "";

  if (!hasStudents || !hasTasks) {
    const title = !hasStudents ? "ابدأ بإضافة طالب واحد على الأقل" : "أضف مهمة نقاط أولًا";
    const description = !hasStudents
      ? "سوف يظهر هنا جدول الطلاب والنقاط عند إضافة أول طالب."
      : "سيظهر الجدول هنا بمجرد إضافة أول مهمة نقاط.";

    studentsEmptyState.innerHTML = `
      <h3>${title}</h3>
      <p>${description}</p>
    `;
    return;
  }

  const headerRow = document.createElement("tr");
  const nameHeader = document.createElement("th");
  nameHeader.textContent = "اسم الطالب";
  headerRow.appendChild(nameHeader);

  state.pointTasks.forEach((task) => {
    const taskHeader = document.createElement("th");
    taskHeader.textContent = task.title;
    headerRow.appendChild(taskHeader);
  });

  const totalHeader = document.createElement("th");
  totalHeader.textContent = "إجمالي النقاط";
  headerRow.appendChild(totalHeader);

  studentsTableHead.replaceChildren(headerRow);

  state.students.forEach((student) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = student.name;
    row.appendChild(nameCell);

    state.pointTasks.forEach((task) => {
      const pointCell = document.createElement("td");
      const input = document.createElement("input");
      input.type = "number";
      input.inputMode = "numeric";
      input.min = "0";
      input.step = "any";
      input.value = student.points?.[task.id] ?? "";
      input.dataset.studentId = student.id;
      input.dataset.taskId = task.id;
      input.addEventListener("change", handleStudentPointsChange);
      input.addEventListener("blur", handleStudentPointsChange);
      pointCell.appendChild(input);
      row.appendChild(pointCell);
    });

    const totalCell = document.createElement("td");
    totalCell.className = "total-cell";
    totalCell.textContent = calculateStudentTotal(student);
    row.appendChild(totalCell);

    studentsTableBody.appendChild(row);
  });
}

function renderTeamsTable() {
  const hasTeams = state.teams.length > 0;

  teamsEmptyState.innerHTML = "";
  teamsTableHead.innerHTML = "";
  teamsTableBody.innerHTML = "";

  if (!hasTeams) {
    teamsEmptyState.innerHTML = `
      <h3>ابدأ بإضافة فريق واحد على الأقل</h3>
      <p>سوف يظهر هنا جدول الفرق والنقاط عند إضافة أول فريق.</p>
    `;
    return;
  }

  const headerRow = document.createElement("tr");
  const nameHeader = document.createElement("th");
  nameHeader.textContent = "اسم الفريق";
  headerRow.appendChild(nameHeader);

  state.teamPointTasks.forEach((task) => {
    const taskHeader = document.createElement("th");
    taskHeader.textContent = task.title;
    headerRow.appendChild(taskHeader);
  });

  const totalHeader = document.createElement("th");
  totalHeader.textContent = "إجمالي النقاط";
  headerRow.appendChild(totalHeader);

  teamsTableHead.replaceChildren(headerRow);

  state.teams.forEach((team) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = team.name;
    row.appendChild(nameCell);

    state.teamPointTasks.forEach((task) => {
      const pointCell = document.createElement("td");
      const input = document.createElement("input");
      input.type = "number";
      input.inputMode = "numeric";
      input.min = "0";
      input.step = "any";
      input.value = team.points?.[task.id] ?? "";
      input.dataset.teamId = team.id;
      input.dataset.taskId = task.id;
      input.addEventListener("change", handleTeamPointsChange);
      input.addEventListener("blur", handleTeamPointsChange);
      pointCell.appendChild(input);
      row.appendChild(pointCell);
    });

    const totalCell = document.createElement("td");
    totalCell.className = "total-cell";
    totalCell.textContent = calculateTeamTotal(team);
    row.appendChild(totalCell);

    teamsTableBody.appendChild(row);
  });
}

function updateLeaderboardButtonState() {
  const hasEntries = leaderboardMode === "teams"
    ? state.teams.length > 0 && state.teamPointTasks.length > 0
    : state.students.length > 0 && state.pointTasks.length > 0;
  printLeaderboardButton.disabled = !hasEntries;
  printLeaderboardButton.setAttribute("aria-disabled", hasEntries ? "false" : "true");
}

function renderLeaderboard() {
  leaderboardHead.innerHTML = "";
  leaderboardBody.innerHTML = "";
  leaderboardEmptyState.innerHTML = "";
  leaderboardModeSelect.value = leaderboardMode;
  updateLeaderboardButtonState();

  if (leaderboardMode === "teams") {
    if (state.teams.length === 0) {
      leaderboardEmptyState.innerHTML = `
        <h3>لا توجد فرق بعد</h3>
        <p>أضف فرقًا لعرض لوحة الصدارة الخاصة بالفرق.</p>
      `;
      return;
    }

    if (state.teamPointTasks.length === 0) {
      leaderboardEmptyState.innerHTML = `
        <h3>لا توجد مهام نقاط للفرق بعد</h3>
        <p>أضف أول مهمة نقاط للفرق لعرض الترتيب.</p>
      `;
      return;
    }
  } else if (state.students.length === 0) {
    leaderboardEmptyState.innerHTML = `
      <h3>لا يوجد طلاب بعد</h3>
      <p>أضف طلابًا لعرض لوحة الصدارة.</p>
    `;
    return;
  } else if (state.pointTasks.length === 0) {
    leaderboardEmptyState.innerHTML = `
      <h3>لا توجد مهام نقاط بعد</h3>
      <p>أضف أول مهمة نقاط لعرض لوحة الصدارة.</p>
    `;
    return;
  }

  const rows = leaderboardMode === "teams" ? getTeamLeaderboardRows() : getIndividualLeaderboardRows();
  const headerLabels = leaderboardMode === "teams"
    ? ["المرتبة", "اسم الفريق", ...state.teamPointTasks.map((task) => task.title), "إجمالي النقاط"]
    : ["المرتبة", "اسم الطالب", ...state.pointTasks.map((task) => task.title), "إجمالي النقاط"];

  const headerRow = document.createElement("tr");
  headerLabels.forEach((label) => {
    const cell = document.createElement("th");
    cell.textContent = label;
    headerRow.appendChild(cell);
  });
  leaderboardHead.appendChild(headerRow);

  rows.forEach((row, index) => {
    const tr = document.createElement("tr");
    tr.className = index < 3 ? "leaderboard-row top-rank" : "leaderboard-row";

    const rankCell = document.createElement("td");
    rankCell.className = `leaderboard-rank rank-${Math.min(row.rank, 3)}`;
    rankCell.textContent = row.rank;
    tr.appendChild(rankCell);

    const nameCell = document.createElement("td");
    nameCell.textContent = leaderboardMode === "teams" ? row.team.name : row.student.name;
    tr.appendChild(nameCell);

    const taskItems = leaderboardMode === "teams" ? state.teamPointTasks : state.pointTasks;
    taskItems.forEach((task) => {
      const pointCell = document.createElement("td");
      pointCell.textContent = leaderboardMode === "teams"
        ? row.team.points?.[task.id] ?? 0
        : row.student.points?.[task.id] ?? 0;
      tr.appendChild(pointCell);
    });

    const totalCell = document.createElement("td");
    totalCell.className = "leaderboard-total";
    totalCell.textContent = row.total;
    tr.appendChild(totalCell);

    leaderboardBody.appendChild(tr);
  });
}

function handlePrintLeaderboard() {
  const hasEntries = leaderboardMode === "teams"
    ? state.teams.length > 0 && state.teamPointTasks.length > 0
    : state.students.length > 0 && state.pointTasks.length > 0;
  if (!hasEntries) {
    return;
  }

  const rows = leaderboardMode === "teams" ? getTeamLeaderboardRows() : getIndividualLeaderboardRows();
  const taskItems = leaderboardMode === "teams" ? state.teamPointTasks : state.pointTasks;
  const reportTitle = leaderboardMode === "teams" ? "تقرير لوحة صدارة الفرق" : "تقرير لوحة صدارة الأفراد";
  const entityLabel = leaderboardMode === "teams" ? "إجمالي الفرق" : "إجمالي الطلاب";
  const entityCount = leaderboardMode === "teams" ? state.teams.length : state.students.length;
  const taskLabel = leaderboardMode === "teams" ? "إجمالي مهام النقاط للفرق" : "إجمالي مهام النقاط";
  const taskCount = taskItems.length;
  const entityName = leaderboardMode === "teams" ? "اسم الفريق" : "اسم الطالب";

  const reportShell = document.createElement("div");
  reportShell.className = "leaderboard-print-shell";
  reportShell.innerHTML = `
    <div class="print-report-header">
      <h1>${reportTitle}</h1>
      <p>منصة لمساعدة مقدمي البرامج الشبابية</p>
      <p>مقدمة من مصعب الهاشمي، لا تنسوه من دعواتكم</p>
      <p>${new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })}</p>
      <p>${entityLabel}: ${entityCount}</p>
      <p>${taskLabel}: ${taskCount}</p>
    </div>
    <table class="leaderboard-print-table">
      <thead>
        <tr>
          <th>المرتبة</th>
          <th>${entityName}</th>
          ${taskItems.map((task) => `<th>${task.title}</th>`).join("")}
          <th>إجمالي النقاط</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((row) => `
          <tr>
            <td>${row.rank}</td>
            <td>${leaderboardMode === "teams" ? row.team.name : row.student.name}</td>
            ${taskItems.map((task) => `<td>${leaderboardMode === "teams" ? row.team.points?.[task.id] ?? 0 : row.student.points?.[task.id] ?? 0}</td>`).join("")}
            <td>${row.total}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;

  document.body.appendChild(reportShell);
  window.print();
  reportShell.remove();
}

function handleStudentPointsChange(event) {
  const input = event.target;
  const studentId = input.dataset.studentId;
  const taskId = input.dataset.taskId;
  const student = state.students.find((entry) => entry.id === studentId);

  if (!student) {
    return;
  }

  const rawValue = input.value.trim();

  if (rawValue === "") {
    student.points[taskId] = 0;
    saveState();
    render();
    return;
  }

  const parsedValue = Number(rawValue);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    student.points[taskId] = 0;
    saveState();
    render();
    showToast("الرجاء إدخال رقم صحيح غير سلبي.", "error");
    return;
  }

  student.points[taskId] = parsedValue;
  saveState();
  render();
}

function handleTeamPointsChange(event) {
  const input = event.target;
  const teamId = input.dataset.teamId;
  const taskId = input.dataset.taskId;
  const team = state.teams.find((entry) => entry.id === teamId);

  if (!team) {
    return;
  }

  const rawValue = input.value.trim();

  if (rawValue === "") {
    team.points[taskId] = 0;
    saveState();
    render();
    return;
  }

  const parsedValue = Number(rawValue);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    team.points[taskId] = 0;
    saveState();
    render();
    showToast("الرجاء إدخال رقم صحيح غير سلبي.", "error");
    return;
  }

  team.points[taskId] = parsedValue;
  saveState();
  render();
}

function renderGeneralTasks() {
  generalTasksList.innerHTML = "";
  generalTasksEmptyState.innerHTML = "";

  if (state.tasks.length === 0) {
    generalTasksEmptyState.innerHTML = `
      <h3>لا توجد مهام عامة بعد</h3>
      <p>أضف أول مهمة للمبادرة لبدء تتبعها.</p>
    `;
    return;
  }

  const list = document.createElement("div");
  list.className = "task-list";

  state.tasks.forEach((task) => {
    const item = document.createElement("div");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const label = document.createElement("label");
    label.className = "task-label";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = Boolean(task.completed);
    checkbox.dataset.taskId = task.id;
    checkbox.addEventListener("change", handleTaskCompletionToggle);

    const title = document.createElement("span");
    title.className = `task-title${task.completed ? " completed-title" : ""}`;
    title.textContent = task.title;

    label.appendChild(checkbox);
    label.appendChild(title);
    item.appendChild(label);
    list.appendChild(item);
  });

  generalTasksList.appendChild(list);
}

function handleTaskCompletionToggle(event) {
  const checkbox = event.target;
  const taskId = checkbox.dataset.taskId;
  const task = state.tasks.find((entry) => entry.id === taskId);

  if (!task) {
    return;
  }

  task.completed = checkbox.checked;
  saveState();
  updateDashboard();
  renderGeneralTasks();
}

function handleGeneralTaskSubmit(event) {
  event.preventDefault();
  const title = normalizeName(generalTaskTitleInput.value);

  if (!title) {
    showToast("يرجى إدخال عنوان المهمة قبل الإضافة.", "error");
    return;
  }

  const duplicateTitle = state.tasks.some((task) => task.title.toLowerCase() === title.toLowerCase());
  if (duplicateTitle) {
    showToast("اسم المهمة موجود مسبقًا، يرجى اختيار اسم آخر.", "error");
    return;
  }

  state.tasks.push({
    id: makeId("general-task"),
    title,
    completed: false
  });

  saveState();
  generalTaskTitleInput.value = "";
  render();
  showToast("تمت إضافة المهمة بنجاح.");
}

function handleStudentSubmit(event) {
  event.preventDefault();
  const name = normalizeName(studentNameInput.value);

  if (!name) {
    showToast("يرجى إدخال اسم الطالب قبل الإضافة.", "error");
    return;
  }

  const duplicateName = state.students.some((student) => student.name.toLowerCase() === name.toLowerCase());
  if (duplicateName) {
    showToast("اسم الطالب موجود مسبقًا، يرجى اختيار اسم آخر.", "error");
    return;
  }

  state.students.push({
    id: makeId("student"),
    name,
    points: {}
  });

  saveState();
  studentNameInput.value = "";
  render();
  showToast("تمت إضافة الطالب بنجاح.");
}

function handlePointTaskSubmit(event) {
  event.preventDefault();
  const title = normalizeName(pointTaskNameInput.value);

  if (!title) {
    showToast("يرجى إدخال اسم المهمة قبل الإضافة.", "error");
    return;
  }

  const duplicateTitle = state.pointTasks.some((task) => task.title.toLowerCase() === title.toLowerCase());
  if (duplicateTitle) {
    showToast("اسم المهمة موجود مسبقًا، يرجى اختيار اسم آخر.", "error");
    return;
  }

  state.pointTasks.push({
    id: makeId("task"),
    title
  });

  saveState();
  pointTaskNameInput.value = "";
  render();
  showToast("تمت إضافة مهمة النقاط بنجاح.");
}

function handleTeamSubmit(event) {
  event.preventDefault();
  const name = normalizeName(teamNameInput.value);

  if (!name) {
    showToast("يرجى إدخال اسم الفريق قبل الإضافة.", "error");
    return;
  }

  const duplicateName = state.teams.some((team) => team.name.toLowerCase() === name.toLowerCase());
  if (duplicateName) {
    showToast("اسم الفريق موجود مسبقًا، يرجى اختيار اسم آخر.", "error");
    return;
  }

  state.teams.push({
    id: makeId("team"),
    name,
    points: {}
  });

  saveState();
  teamNameInput.value = "";
  render();
  showToast("تمت إضافة الفريق بنجاح.");
}

function handleTeamPointTaskSubmit(event) {
  event.preventDefault();
  const title = normalizeName(teamPointTaskTitleInput.value);

  if (!title) {
    showToast("يرجى إدخال اسم المهمة قبل الإضافة.", "error");
    return;
  }

  const duplicateTitle = state.teamPointTasks.some((task) => task.title.toLowerCase() === title.toLowerCase());
  if (duplicateTitle) {
    showToast("اسم مهمة النقاط للفرق موجود مسبقًا، يرجى اختيار اسم آخر.", "error");
    return;
  }

  state.teamPointTasks.push({
    id: makeId("team-point-task"),
    title
  });

  saveState();
  teamPointTaskTitleInput.value = "";
  render();
  showToast("تمت إضافة مهمة النقاط للفرق بنجاح.");
}

function handleLeaderboardModeChange(event) {
  leaderboardMode = event.target.value === "teams" ? "teams" : "individuals";
  renderLeaderboard();
  updateLeaderboardButtonState();
}

function setActiveSection(sectionName) {
  activeSection = sectionName;

  navButtons.forEach((button) => {
    const isActive = button.dataset.section === sectionName;
    button.classList.toggle("active", isActive);
    if (isActive) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  sections.forEach((section) => {
    const shouldShow = section.dataset.section === sectionName;
    section.hidden = !shouldShow;
  });
}

function render() {
  updateDashboard();
  renderStudentsTable();
  renderTeamsTable();
  renderGeneralTasks();
  renderLeaderboard();
  setActiveSection(activeSection);
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveSection(button.dataset.section);
  });
});

generalTaskForm.addEventListener("submit", handleGeneralTaskSubmit);
studentForm.addEventListener("submit", handleStudentSubmit);
pointTaskForm.addEventListener("submit", handlePointTaskSubmit);
teamForm.addEventListener("submit", handleTeamSubmit);
teamPointTaskForm.addEventListener("submit", handleTeamPointTaskSubmit);
leaderboardModeSelect.addEventListener("change", handleLeaderboardModeChange);
printLeaderboardButton.addEventListener("click", handlePrintLeaderboard);
setupButton.addEventListener("click", () => {
  showToast("سيتم توسيع إعداد المبادرة في المراحل القادمة.", "info");
});

render();
saveState();

function cleanText(value) {
  if (typeof value === "string" && value.trim() !== "") {
    return value.trim();
  }
  if (typeof value === "number") {
    return String(value);
  }
  return "Unknown";
}

function cleanNumber(value) {
  const number = Number(value);
  if (value === null || value === "" || Number.isNaN(number)) {
    return null;
  }
  return number;
}

class Course {
  constructor(data) {
    this._id = cleanText(data.id);
    this._title = cleanText(data.title);
    this._department = cleanText(data.department);
    this._instructor = cleanText(data.instructor);
    this._credits = cleanNumber(data.credits);
    this._level = cleanNumber(data.level);
    this._semester = cleanText(data.semester);
    this._description = cleanText(data.description);
  }

  get id() { return this._id; }
  get title() { return this._title; }
  get department() { return this._department; }
  get instructor() { return this._instructor; }
  get credits() { return this._credits; }
  get level() { return this._level; }
  get semester() { return this._semester; }
  get description() { return this._description; }

  getSummary() {
    return `${this._id}: ${this._title}`;
  }

  getDetailsText() {
    return `${this._id}: ${this._title}
Department: ${this._department}
Instructor: ${this._instructor}
Credits: ${this._credits ?? "Unknown"}
Level: ${this._level ?? "Unknown"}
Semester: ${this._semester}

${this._description}`;
  }

getSemesterValue() {
const seasonOrder = { Winter: 0, Spring: 1, Summer: 2, Fall: 3 };
const parts = this._semester.split(" ");

    if (parts.length !== 2) {
      return Infinity;
    }

    const season = parts[0];
    const yearText = parts[1];
    const year = Number(yearText);

    const validSeason = seasonOrder.hasOwnProperty(season);
    const validYear = yearText.length === 4 && Number.isInteger(year);

    if (!validSeason || !validYear) {
      return Infinity;
    }

    return year * 10 + seasonOrder[season];
  }
}

const fileInput = document.getElementById("fileInput");
const errorMessage = document.getElementById("errorMessage");
const courseList = document.getElementById("courseList");
const courseDetails = document.getElementById("courseDetails");
const departmentFilter = document.getElementById("departmentFilter");
const instructorFilter = document.getElementById("instructorFilter");
const creditsFilter = document.getElementById("creditsFilter");
const levelFilter = document.getElementById("levelFilter");
const sortSelect = document.getElementById("sortSelect");

let allCourses = [];

function renderCourseList(courses) {
  courseList.innerHTML = "";
  if (courses.length === 0) {
    courseList.textContent = "No courses match these filters.";
    return;
  }
  courses.forEach(course => {
    const item = document.createElement("li");
    item.textContent = course.getSummary();
    item.addEventListener("click", () => showDetails(course, item));
    courseList.appendChild(item);
  });
}

function showDetails(course, clickedItem) {
  courseDetails.textContent = course.getDetailsText();
  courseList.querySelectorAll("li").forEach(item => item.classList.remove("selected"));
  clickedItem.classList.add("selected");
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) {
    return;
  }
  const reader = new FileReader();
  reader.onload = () => loadCourses(reader.result);
  reader.onerror = () => showError("Could not read the file.");
  reader.readAsText(file);
}

function loadCourses(text) {
  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) {
      throw new Error("The file must contain a list of courses.");
    }
    allCourses = parsed
      .filter(item => typeof item === "object" && item !== null)
      .map(item => new Course(item));
    if (allCourses.length === 0) {
      throw new Error("No valid courses found in the file.");
    }
    clearError();
    populateAllFilters();
    updateDisplay();
  } catch (error) {
    allCourses = [];
    courseList.innerHTML = "";
    courseDetails.textContent = "Click a course to see details.";
    showError(`Error loading file: ${error.message}`);
  }
}

function showError(message) {
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.textContent = "";
}

function getUniqueValues(fieldName) {
  const values = allCourses
    .map(course => course[fieldName])
    .filter(value => value !== null && value !== "Unknown");
  return [...new Set(values)];
}

function populateSelect(selectElement, values) {
  selectElement.innerHTML = '<option value="">All</option>';
  values.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    selectElement.appendChild(option);
  });
}

function populateAllFilters() {
  populateSelect(departmentFilter, getUniqueValues("department").sort());
  populateSelect(instructorFilter, getUniqueValues("instructor").sort());
  populateSelect(creditsFilter, getUniqueValues("credits").sort((a, b) => a - b));
  populateSelect(levelFilter, getUniqueValues("level").sort((a, b) => a - b));
}

function applyFilters(courses) {
  const department = departmentFilter.value;
  const instructor = instructorFilter.value;
  const credits = creditsFilter.value;
  const level = levelFilter.value;

  return courses.filter(course => {
    if (department !== "" && course.department !== department) {
      return false;
    }
    if (instructor !== "" && course.instructor !== instructor) {
      return false;
    }
    if (credits !== "" && course.credits !== Number(credits)) {
      return false;
    }
    if (level !== "" && course.level !== Number(level)) {
      return false;
    }
    return true;
  });
}

function updateDisplay() {
  const visibleCourses = applyFilters(allCourses);
  applySort(visibleCourses);
  renderCourseList(visibleCourses);
}

function applySort(courses) {
  const sortBy = sortSelect.value;
  if (sortBy === "title") {
    courses.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === "id") {
    courses.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  } else if (sortBy === "semester") {
    courses.sort(compareSemesters);
  }
}

function compareSemesters(a, b) {
  const valueA = a.getSemesterValue();
  const valueB = b.getSemesterValue();
  if (valueA === valueB) {
    return 0;
  }
  return valueA - valueB;
}

fileInput.addEventListener("change", handleFileUpload);
departmentFilter.addEventListener("change", updateDisplay);
instructorFilter.addEventListener("change", updateDisplay);
creditsFilter.addEventListener("change", updateDisplay);
levelFilter.addEventListener("change", updateDisplay);
sortSelect.addEventListener("change", updateDisplay);
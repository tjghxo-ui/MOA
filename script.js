// Supabase 프로젝트 연결
const SUPABASE_URL = "https://pfwkowzmiugsumbkghze.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_1QpdQwl0j8e0ntbf0kSy2Q_1z-IJWcu";

// Supabase 클라이언트 생성
const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

// 강의 목록 및 선택 상태
let courses = [];
let currentUser = null;

// 1. 메뉴 요소 가져오기
const menus = document.querySelectorAll(".navigation a");

// 2. 화면 요소 가져오기
const views = document.querySelectorAll(".view");

// 3. 메뉴를 클릭했을 때 실행할 기능
menus.forEach(function(menu) {

    menu.addEventListener("click", function(event) {

        // 링크의 기본 이동 동작 막기
        event.preventDefault();

        // 클릭한 메뉴의 화면 이름 확인
        const target = menu.dataset.view;

        // 모든 메뉴에서 active 제거
        menus.forEach(function(item) {
            item.classList.remove("active");
        });

        // 클릭한 메뉴에 active 추가
        menu.classList.add("active");

        // 모든 화면 숨기기
        views.forEach(function(view) {
            view.classList.remove("active");
        });

        // 선택한 화면 보여주기
        document.getElementById(target + "View").classList.add("active");

    });

});
// ==================================
// 4단계: 실제 달력 기능
// ==================================

// 현재 표시할 연도와 월
let currentDate = new Date();

// 선택한 날짜
let selectedDate = null;


// HTML 요소 가져오기
const currentMonthElement = document.getElementById("currentMonth");
const calendarDatesElement = document.getElementById("calendarDates");
const selectedDateElement = document.getElementById("selectedDate");

const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");


// 달력 그리기 함수
function renderCalendar() {

    // 현재 연도와 월 가져오기
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // 화면에 연도와 월 표시
    currentMonthElement.textContent =
        year + "년 " + (month + 1) + "월";

    // 해당 월의 첫 번째 요일
    const firstDay = new Date(year, month, 1).getDay();

    // 해당 월의 마지막 날짜
    const lastDate = new Date(year, month + 1, 0).getDate();

    // 기존 날짜 지우기
    calendarDatesElement.innerHTML = "";

    // 첫 날짜가 시작하기 전까지 빈칸 만들기
    for (let i = 0; i < firstDay; i++) {

        const emptyCell = document.createElement("div");

        calendarDatesElement.appendChild(emptyCell);

    }

    // 1일부터 마지막 날짜까지 반복
    for (let day = 1; day <= lastDate; day++) {

        // 날짜 버튼 만들기
        const dateButton = document.createElement("button");

        dateButton.textContent = day;

        dateButton.classList.add("calendar-date");

        dateButton.type = "button";
        // 현재 날짜를 YYYY-MM-DD 형식으로 만들기
        const dateString =
            year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");


        // 해당 날짜에 메모가 있는지 확인
        const hasMemo = memos.some(function(memo) {

            return memo.date === dateString;

        });


        // 메모가 있다면 표시 추가
        if (hasMemo) {

            dateButton.classList.add("has-memo");

        }


        // 이미 선택된 날짜인지 확인
        if (
            selectedDate &&
            selectedDate.getFullYear() === year &&
            selectedDate.getMonth() === month &&
            selectedDate.getDate() === day
        ) {
            dateButton.classList.add("selected");
        }

        // 날짜 버튼을 클릭했을 때
dateButton.addEventListener("click", function() {

    selectedDate = new Date(year, month, day);

    selectedDateElement.textContent =
        year + "년 " + (month + 1) + "월 " + day + "일";

    renderCalendar();

    // 선택한 날짜의 메모 표시
    renderCalendarMemos();

});

        // 날짜 버튼을 달력에 추가
        calendarDatesElement.appendChild(dateButton);

    }

}


// 이전 달 버튼
prevMonthButton.addEventListener("click", function() {

    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);

    selectedDate = null;

    selectedDateElement.textContent = "날짜를 선택해주세요.";

    renderCalendar();
    renderCalendarMemos();

});


// 다음 달 버튼
nextMonthButton.addEventListener("click", function() {

    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);

    selectedDate = null;

    selectedDateElement.textContent = "날짜를 선택해주세요.";

    renderCalendar();
    renderCalendarMemos();

});


// 처음 화면을 열었을 때 달력 표시
// ==================================
// 5단계: 과목 관리 기능
// ==================================

// HTML 요소 가져오기
const subjectList = document.getElementById("subjectList");
const selectedSubjectTitle = document.getElementById("selectedSubjectTitle");
const subjectMemoList = document.getElementById("subjectMemoList");

// 현재 선택된 과목 상태
let selectedSubject = null;

// Supabase에서 불러올 과목 목록
let subjects = [];

// 선택한 과목의 메모 목록 화면에 표시하기
function renderSubjectMemos() {
    subjectMemoList.innerHTML = "";

    // 선택된 과목이 없는 경우
    if (!selectedSubject) {
        selectedSubjectTitle.textContent = "과목별 메모";
        const message = document.createElement("p");
        message.textContent = "과목 카드를 클릭하면 해당 과목의 메모가 표시됩니다.";
        subjectMemoList.appendChild(message);
        return;
    }

    const subject = subjects.find(
    item => item.id === selectedSubject
);

selectedSubjectTitle.textContent =
    (subject ? subject.name : "과목별") + " 메모";

// 선택한 과목과 일치하는 메모 필터링
const filteredMemos = memos.filter(function(memo) {
    return memo.subject_id === selectedSubject;
});
    if (filteredMemos.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "이 과목에 작성된 메모가 없습니다.";
        subjectMemoList.appendChild(emptyMessage);
        return;
    }

    filteredMemos.forEach(function(memo) {
        const card = document.createElement("div");
        card.classList.add("memo-card");

        const category = document.createElement("span");
        category.textContent = memo.category;
        category.classList.add("memo-category");

        const title = document.createElement("h3");
        title.textContent = memo.title;

        const info = document.createElement("p");
        info.textContent = memo.date + " | " + memo.subject;
        info.classList.add("memo-info");

        const content = document.createElement("p");
        content.textContent = memo.content;
        content.classList.add("memo-content");

        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(info);
        card.appendChild(content);

        subjectMemoList.appendChild(card);
    });
}


function renderSubjects() {
    subjectList.innerHTML = "";

    if (subjects.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.textContent =
            "내 강의에서 강의를 개설하거나 참여해 주세요.";

        subjectList.appendChild(emptyMessage);
        return;
    }

    subjects.forEach(function(subject) {
        const card = document.createElement("div");
        card.classList.add("subject-card");
        card.style.cursor = "pointer";

        if (selectedSubject === subject.id) {
            card.style.outline = "2px solid #4a6cf7";
        }

        const title = document.createElement("h3");
        title.textContent = subject.name;

        card.addEventListener("click", function() {
            selectedSubject = subject.id;
            renderSubjects();
            renderSubjectMemos();
        });

        card.appendChild(title);
        subjectList.appendChild(card);
    });
}


// 처음 화면을 열었을 때 과목 목록 표시
renderSubjects();

// ==================================
// 6단계: 메모 작성 기능
// ==================================

// HTML 요소 가져오기
const memoTitle = document.getElementById("memoTitle");
const memoDate = document.getElementById("memoDate");
const memoSubject = document.getElementById("memoSubject");
const memoCategory = document.getElementById("memoCategory");
const memoContent = document.getElementById("memoContent");

const addMemoButton = document.getElementById("addMemoButton");
const memoList = document.getElementById("memoList");


// 과목 선택창에 등록된 과목 표시하기
function renderSubjectOptions() {
    memoSubject.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "과목을 선택하세요.";

    memoSubject.appendChild(defaultOption);

    subjects.forEach(function(subject) {
        const option = document.createElement("option");

        option.value = subject.id;
        option.textContent = subject.name;

        memoSubject.appendChild(option);
    });
}

// 오늘 날짜를 기본 날짜로 설정하기
const today = new Date();

const todayString =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

memoDate.value = todayString;


// Supabase에서 불러올 메모 목록
let memos = [];

// 메모 목록을 화면에 표시하기
function renderMemos() {
    memoList.innerHTML = "";

    if (memos.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "아직 작성된 메모가 없습니다.";
        memoList.appendChild(emptyMessage);
        return;
    }

    memos.forEach(function(memo) {
        const card = document.createElement("div");
        card.classList.add("memo-card");

        // 메모 종류
        const category = document.createElement("span");
        category.textContent = memo.category;
        category.classList.add("memo-category");

        // 제목
        const title = document.createElement("h3");
        title.textContent = memo.title;

        // 날짜와 과목
        const info = document.createElement("p");
        info.textContent = memo.date + " | " + memo.subject;
        info.classList.add("memo-info");

        // 내용
        const content = document.createElement("p");
        content.textContent = memo.content;
        content.classList.add("memo-content");

        // 작성자 구분
        const author = document.createElement("p");
        author.classList.add("memo-info");
        author.textContent = memo.user_id === currentUser?.id
            ? "내가 작성한 메모"
            : "다른 학생이 작성한 메모";

        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(info);
        card.appendChild(content);
        card.appendChild(author);

        // 본인이 작성한 메모에만 수정·삭제 버튼 표시
        if (memo.user_id === currentUser?.id) {
            const buttonArea = document.createElement("div");
            buttonArea.style.display = "flex";
            buttonArea.style.gap = "8px";
            buttonArea.style.marginTop = "15px";

            // 수정 버튼
            const editButton = document.createElement("button");
            editButton.textContent = "수정";
            editButton.classList.add("delete-subject");

            editButton.addEventListener("click", function() {

                // 중복 수정창 방지
                if (card.querySelector(".memo-edit-form")) return;

                const editForm = document.createElement("div");
                editForm.classList.add("memo-edit-form");

                // 제목 입력창
                const titleLabel = document.createElement("label");
                titleLabel.textContent = "제목";

                const titleInput = document.createElement("input");
                titleInput.type = "text";
                titleInput.value = memo.title;

                // 내용 입력창
                const contentLabel = document.createElement("label");
                contentLabel.textContent = "내용";

                const contentInput = document.createElement("textarea");
                contentInput.value = memo.content;
                contentInput.rows = 6;

                // 수정 완료 버튼
                const saveButton = document.createElement("button");
                saveButton.textContent = "수정 완료";
                saveButton.classList.add("memo-save-button");

                saveButton.addEventListener("click", async function() {

                    const newTitle = titleInput.value.trim();
                    const newContent = contentInput.value.trim();

                    if (!newTitle || !newContent) {
                        alert("제목과 내용을 모두 입력해 주세요.");
                        return;
                    }

                    if (!currentUser || memo.user_id !== currentUser.id) {
                        alert("수정 권한이 없습니다.");
                        return;
                    }

                    saveButton.disabled = true;

                    const { error } = await supabaseClient
                        .from("memos")
                        .update({
                            title: newTitle,
                            content: newContent
                        })
                        .eq("id", memo.id)
                        .eq("user_id", currentUser.id)
                        .select("id")
                        .single();

                    if (error) {
                        alert("메모 수정 실패: " + error.message);
                        saveButton.disabled = false;
                        return;
                    }

                    await loadCourseData();
                });

                // 취소 버튼
                const cancelButton = document.createElement("button");
                cancelButton.textContent = "취소";
                cancelButton.classList.add("memo-cancel-button");

                cancelButton.addEventListener("click", function() {
                    editForm.remove();
                    editButton.disabled = false;
                });

                // 버튼 영역
                const editButtonArea = document.createElement("div");
                editButtonArea.classList.add("memo-edit-buttons");

                editButtonArea.appendChild(saveButton);
                editButtonArea.appendChild(cancelButton);

                // 수정 화면 구성
                editForm.appendChild(titleLabel);
                editForm.appendChild(titleInput);
                editForm.appendChild(contentLabel);
                editForm.appendChild(contentInput);
                editForm.appendChild(editButtonArea);

                card.appendChild(editForm);

                editButton.disabled = true;
                titleInput.focus();
            });

            // 삭제 버튼
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "삭제";
            deleteButton.classList.add("delete-subject");

            deleteButton.addEventListener("click", async function() {
                if (!confirm("이 메모를 삭제할까요?")) return;

                const { data, error } = await supabaseClient
                    .from("memos")
                    .delete()
                    .eq("id", memo.id)
                    .eq("user_id", currentUser.id)
                    .select("id")
                    .single();

                if (error) {
                    alert("메모 삭제 실패: " + error.message);
                    return;
                }

                await loadCourseData();
            });

            buttonArea.appendChild(editButton);
            buttonArea.appendChild(deleteButton);
            card.appendChild(buttonArea);
        }

        memoList.appendChild(card);
    });
}

// 메모 등록하기
async function addMemo() {
    if (!currentUser) {
        alert("먼저 로그인해 주세요.");
        return;
    }

    const title = memoTitle.value.trim();
    const date = memoDate.value;
    const subjectId = memoSubject.value;
    const category = memoCategory.value;
    const content = memoContent.value.trim();

    if (!title || !date || !subjectId || !content) {
        alert("모든 항목을 입력해 주세요.");
        return;
    }

    // 선택한 과목 정보 찾기
    const subject = subjects.find(
        item => String(item.id) === subjectId
    );

    if (!subject) {
        alert("과목을 다시 선택해 주세요.");
        return;
    }

    // Supabase에 메모 저장
    const { error } = await supabaseClient
        .from("memos")
        .insert({
            title: title,
            date: date,
            subject: subject.name,
            subject_id: subject.id,
            category: category,
            content: content,
            user_id: currentUser.id
        });

    if (error) {
        alert("메모 등록 실패: " + error.message);
        return;
    }

    // 입력창 초기화
    memoTitle.value = "";
    memoContent.value = "";
    memoDate.value = todayString;
    memoSubject.value = "";
    memoCategory.value = "수업 내용";

    // 데이터 다시 불러오기
    await loadCourseData();
}

// 메모 등록 버튼 클릭
addMemoButton.addEventListener("click", addMemo);


// 과목 선택창 표시
renderSubjectOptions();
// 메모 작성 메뉴를 누를 때마다 과목 목록 갱신
menus.forEach(function(menu) {

    menu.addEventListener("click", function() {

        if (menu.dataset.view === "write") {

            renderSubjectOptions();

        }

    });

});



// 처음 화면을 열었을 때 메모 목록 표시
renderMemos();
// 선택한 날짜의 메모 표시하기
function renderCalendarMemos() {

    // 메모 표시 영역 가져오기
    const calendarMemoList =
        document.getElementById("calendarMemoList");

    // 기존 내용 비우기
    calendarMemoList.innerHTML = "";


    // 선택한 날짜가 없는 경우
    if (selectedDate === null) {

        const message = document.createElement("p");

        message.textContent = "달력에서 날짜를 선택해 주세요.";
        message.classList.add("no-calendar-memo");

        calendarMemoList.appendChild(message);

        return;
    }


    // 선택한 날짜를 YYYY-MM-DD 형식으로 변환
    const selectedDateString =
        selectedDate.getFullYear() + "-" +
        String(selectedDate.getMonth() + 1).padStart(2, "0") + "-" +
        String(selectedDate.getDate()).padStart(2, "0");


    // 선택한 날짜와 일치하는 메모만 찾기
    const filteredMemos = memos.filter(function(memo) {

        return memo.date === selectedDateString;

    });


    // 해당 날짜에 메모가 없는 경우
    if (filteredMemos.length === 0) {

        const message = document.createElement("p");

        message.textContent = "이 날짜에는 작성된 메모가 없습니다.";
        message.classList.add("no-calendar-memo");

        calendarMemoList.appendChild(message);

        return;
    }


    // 해당 날짜의 메모 표시
    filteredMemos.forEach(function(memo) {

        const card = document.createElement("div");

        card.classList.add("calendar-memo-card");


        const category = document.createElement("span");

        category.textContent = memo.category;
        category.classList.add("memo-category");


        const title = document.createElement("h4");

        title.textContent = memo.title;


        const subject = document.createElement("p");

        subject.textContent = "과목: " + memo.subject;


        const content = document.createElement("p");

        content.textContent = memo.content;


        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(subject);
        card.appendChild(content);

        calendarMemoList.appendChild(card);

    });

}
renderCalendar();
renderCalendarMemos();

    // 회원가입 기능
async function signUp() {
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const message = document.getElementById("authMessage");

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password
    });

    if (error) {
        message.textContent = error.message;
        return;
    }

    if (data.session) {
        message.textContent = "회원가입 및 로그인 성공!";
        await checkLoginStatus();
    } else {
        message.textContent = "회원가입이 완료되었습니다. 로그인해 주세요.";
    }
}

// 회원가입 버튼 연결
document.getElementById("signUpButton").addEventListener("click", signUp);

// 로그인 기능
async function login() {
    const email = document.getElementById("authEmail").value;
    const password = document.getElementById("authPassword").value;

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    const message = document.getElementById("authMessage");

    if (error) {
        message.textContent = error.message;
    } else {
    message.textContent = "로그인 성공!";
    console.log("로그인한 사용자:", data.user);

    await checkLoginStatus();
    }
}

// 로그인 버튼 연결
document.getElementById("loginButton").addEventListener("click", login);

// 로그아웃 기능
async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    const message = document.getElementById("authMessage");

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent = "로그아웃되었습니다.";
        checkLoginStatus();
    }
}

// 로그아웃 버튼 연결
document.getElementById("logoutButton").addEventListener("click", logout);

// 로그인 상태에 따른 화면 관리
async function checkLoginStatus() {
    const { data, error } = await supabaseClient.auth.getUser();

    const authSection = document.getElementById("authSection");
    const mainContent = document.getElementById("mainContent");
    const logoutButton = document.getElementById("logoutButton");

    if (error || !data.user) {
        currentUser = null;
        courses = [];

        renderCourses();
        await loadCourseData();

        courseMessage.textContent = "";
        inviteCodeInput.value = "";
        courseNameInput.value = "";
        memoTitle.value = "";
        memoContent.value = "";

        authSection.style.display = "block";
        mainContent.style.display = "none";
        logoutButton.style.display = "none";

        return;
    }

    if (currentUser?.id !== data.user.id) {
        courses = [];

        courseMessage.textContent = "";
        memoTitle.value = "";
        memoContent.value = "";

        renderCourses();
        await loadCourseData();
    }

    currentUser = data.user;

    authSection.style.display = "none";
    mainContent.style.display = "block";
    logoutButton.style.display = "inline-block";

    await loadCourses();
}

// 최근 메모 목록 표시하기 (최신순 최대 3개)
function renderRecentMemos() {
    const recentMemoList = document.getElementById("recentMemoList");
    if (!recentMemoList) return;

    recentMemoList.innerHTML = "";

    // 작성된 메모가 없는 경우
    if (memos.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "아직 작성된 최근 메모가 없습니다.";
        recentMemoList.appendChild(emptyMessage);
        return;
    }

    // 가장 최근에 등록한 순서대로 최대 3개 가져오기
    const recentMemos = memos.slice(-3).reverse();

    recentMemos.forEach(function(memo) {
        const card = document.createElement("div");
        card.classList.add("memo-card");

        const category = document.createElement("span");
        category.textContent = memo.category;
        category.classList.add("category");

        const title = document.createElement("h3");
        title.textContent = memo.title;

        const content = document.createElement("p");
        content.textContent = memo.content;

        const date = document.createElement("small");
        date.textContent = memo.date.replaceAll("-", ".") + " · " + memo.subject;

        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(date);

        recentMemoList.appendChild(card);
    });
}

// 초기 화면 렌더링 및 로그인 상태 확인
renderSubjectMemos();
renderRecentMemos();


// ==================================
// 강의 관리 기능
// ==================================


// HTML 요소 가져오기
const courseNameInput = document.getElementById("courseNameInput");
const inviteCodeInput = document.getElementById("inviteCodeInput");
const courseList = document.getElementById("courseList");
const courseMessage = document.getElementById("courseMessage");

// 등록된 강의 불러오기
async function loadCourses() {
    if (!currentUser) return;

    const userId = currentUser.id;

    const { data, error } = await supabaseClient
        .from("courses")
        .select("id, name, invite_code, created_by")
        .order("created_at", { ascending: true });

    if (currentUser?.id !== userId) return;

    if (error) {
        courseMessage.textContent = error.message;
        return;
    }

    courses = data || [];


    renderCourses();
    await loadCourseData();
}

// 강의 목록 화면에 표시하기
function renderCourses() {
    courseList.innerHTML = "";

    if (courses.length === 0) {
        const message = document.createElement("p");
        message.textContent = "아직 등록된 강의가 없습니다.";
        courseList.appendChild(message);
        return;
    }

    courses.forEach(function(course) {
        const card = document.createElement("div");
        card.classList.add("course-card");

        const title = document.createElement("h3");
        title.textContent = course.name;

        const code = document.createElement("p");
        code.textContent = "초대 코드: " + course.invite_code;

        const status = document.createElement("p");
        status.textContent = "참여 중";
        status.style.color = "#9277d5";

        // 강의 탈퇴 버튼
        const leaveButton = document.createElement("button");
        leaveButton.textContent = "강의 탈퇴";
        leaveButton.classList.add("leave-course-button");

        leaveButton.addEventListener("click", async function() {
            leaveButton.disabled = true;

            try {
                await leaveCourse(course);
            } finally {
                leaveButton.disabled = false;
            }
        });

        card.appendChild(title);
        card.appendChild(code);
        card.appendChild(status);
        card.appendChild(leaveButton);

        courseList.appendChild(card);
    });
}

// 강의 탈퇴 기능
async function leaveCourse(course) {
    if (!currentUser) {
        alert("로그인이 필요합니다.");
        return;
    }

    const confirmed = confirm(
        course.name + " 강의에서 탈퇴하시겠습니까?\n" +
        "기존에 작성한 메모는 삭제되지 않습니다."
    );

    if (!confirmed) return;

    const userId = currentUser.id;

    const { data, error } = await supabaseClient.rpc(
        "leave_course",
        { target_course_id: course.id }
    );

    if (error) {
        alert("강의 탈퇴 실패: " + error.message);
        return;
    }

    if (currentUser?.id !== userId) return;

    // 탈퇴한 강의 즉시 목록에서 제거
    courses = courses.filter(
        item => item.id !== course.id
    );

    renderCourses();
    await loadCourseData();

    courseMessage.textContent = data
        ? "강의에서 탈퇴하였습니다."
        : "이미 탈퇴한 강의입니다.";

    await loadCourses();
}

// 새로운 강의 개설
async function createCourse() {
    if (!currentUser) {
        courseMessage.textContent = "로그인이 필요합니다.";
        return;
    }

    const name = courseNameInput.value.trim();

    if (!name) {
        courseMessage.textContent = "강의 이름을 입력해 주세요.";
        return;
    }

    const { error } = await supabaseClient
        .from("courses")
        .insert({
            name: name,
            created_by: currentUser.id
        });
        
    if (error) {
        courseMessage.textContent = error.message;
        return;
    }

    courseNameInput.value = "";
    courseMessage.textContent = "강의가 개설되었습니다!";

    await loadCourses();
}

// 초대 코드로 강의 참여
async function joinCourse() {
    if (!currentUser) {
        courseMessage.textContent = "로그인이 필요합니다.";
        return;
    }

    const code = inviteCodeInput.value.trim().toUpperCase();

    if (!/^[0-9A-F]{8}$/.test(code)) {
        courseMessage.textContent = "올바른 8자리 초대 코드를 입력해 주세요.";
        return;
    }

    const { data, error } = await supabaseClient.rpc(
        "join_course",
        { code: code }
    );

    if (error) {
        courseMessage.textContent = error.message;
        return;
    }

    inviteCodeInput.value = "";
    courseMessage.textContent = "강의 참여가 완료되었습니다!";

    await loadCourses();
}

// 강의 관리 버튼 연결
document.getElementById("createCourseButton")
    .addEventListener("click", createCourse);

document.getElementById("joinCourseButton")
    .addEventListener("click", joinCourse);
    // ==================================
// 강의별 과목 및 메모 불러오기
// ==================================

let loadRequestId = 0;

async function loadCourseData() {
    const requestId = ++loadRequestId;
    const userId = currentUser?.id;

    subjects = [];
    memos = [];
    selectedSubject = null;

    refreshAllViews();

    if (!userId || courses.length === 0) {
        return;
    }

    // 참여 중인 모든 강의의 ID 가져오기
    const courseIds = courses.map(course => course.id);

    // 모든 참여 강의의 과목 불러오기
    const { data: subjectData, error: subjectError } =
        await supabaseClient
            .from("subjects")
            .select("*")
            .in("course_id", courseIds)
            .order("created_at", { ascending: true });

    if (
        requestId !== loadRequestId ||
        currentUser?.id !== userId
    ) return;

    if (subjectError) {
        alert("과목 조회 실패: " + subjectError.message);
        return;
    }

    subjects = subjectData || [];

    const subjectIds = subjects.map(subject => subject.id);

    if (subjectIds.length === 0) {
        refreshAllViews();
        return;
    }

    // 모든 참여 강의의 메모 불러오기
    const { data: memoData, error: memoError } =
        await supabaseClient
            .from("memos")
            .select("*")
            .in("subject_id", subjectIds)
            .order("created_at", { ascending: true });

    if (
        requestId !== loadRequestId ||
        currentUser?.id !== userId
    ) return;

    if (memoError) {
        alert("메모 조회 실패: " + memoError.message);
        refreshAllViews();
        return;
    }

    memos = memoData || [];

    refreshAllViews();
}

// 모든 화면 한꺼번에 갱신
function refreshAllViews() {
    renderSubjects();
    renderSubjectOptions();
    renderMemos();
    renderCalendar();
    renderCalendarMemos();
    renderSubjectMemos();
    renderRecentMemos();
}
    // 페이지 접속 시 로그인 상태 확인
checkLoginStatus();